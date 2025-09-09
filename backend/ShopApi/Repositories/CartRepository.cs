using Microsoft.EntityFrameworkCore;
using ShopApi.Data;
using ShopApi.Models;

namespace ShopApi.Repositories;

public class CartRepository : ICartRepository
{
    private readonly ApplicationDbContext _context;

    public CartRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<CartItem>> GetUserCartItemsAsync(int userId)
    {
        return await _context.CartItems
            .Include(ci => ci.Product)
            .Where(ci => ci.UserId == userId && ci.Product.IsActive)
            .OrderBy(ci => ci.CreatedAt)
            .ToListAsync();
    }

    public async Task<CartItem?> GetCartItemAsync(int userId, int productId)
    {
        return await _context.CartItems
            .Include(ci => ci.Product)
            .FirstOrDefaultAsync(ci => ci.UserId == userId && ci.ProductId == productId);
    }

    public async Task<CartItem> AddCartItemAsync(CartItem cartItem)
    {
        cartItem.CreatedAt = DateTime.UtcNow;
        _context.CartItems.Add(cartItem);
        await _context.SaveChangesAsync();
        
        // Reload with product information
        return await _context.CartItems
            .Include(ci => ci.Product)
            .FirstAsync(ci => ci.Id == cartItem.Id);
    }

    public async Task<CartItem> UpdateCartItemAsync(CartItem cartItem)
    {
        cartItem.UpdatedAt = DateTime.UtcNow;
        _context.CartItems.Update(cartItem);
        await _context.SaveChangesAsync();
        
        // Reload with product information
        return await _context.CartItems
            .Include(ci => ci.Product)
            .FirstAsync(ci => ci.Id == cartItem.Id);
    }

    public async Task<bool> RemoveCartItemAsync(int userId, int productId)
    {
        var cartItem = await _context.CartItems
            .FirstOrDefaultAsync(ci => ci.UserId == userId && ci.ProductId == productId);
        
        if (cartItem == null) return false;

        _context.CartItems.Remove(cartItem);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ClearUserCartAsync(int userId)
    {
        var cartItems = await _context.CartItems
            .Where(ci => ci.UserId == userId)
            .ToListAsync();

        if (!cartItems.Any()) return false;

        _context.CartItems.RemoveRange(cartItems);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<int> GetCartItemCountAsync(int userId)
    {
        return await _context.CartItems
            .Where(ci => ci.UserId == userId && ci.Product.IsActive)
            .SumAsync(ci => ci.Quantity);
    }

    public async Task<decimal> GetCartTotalAsync(int userId)
    {
        return await _context.CartItems
            .Include(ci => ci.Product)
            .Where(ci => ci.UserId == userId && ci.Product.IsActive)
            .SumAsync(ci => ci.Quantity * ci.Product.Price);
    }
}
