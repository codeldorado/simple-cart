using ShopApi.Models;

namespace ShopApi.Repositories;

public interface ICartRepository
{
    Task<IEnumerable<CartItem>> GetUserCartItemsAsync(int userId);
    Task<CartItem?> GetCartItemAsync(int userId, int productId);
    Task<CartItem> AddCartItemAsync(CartItem cartItem);
    Task<CartItem> UpdateCartItemAsync(CartItem cartItem);
    Task<bool> RemoveCartItemAsync(int userId, int productId);
    Task<bool> ClearUserCartAsync(int userId);
    Task<int> GetCartItemCountAsync(int userId);
    Task<decimal> GetCartTotalAsync(int userId);
}
