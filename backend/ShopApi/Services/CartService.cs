using AutoMapper;
using ShopApi.DTOs;
using ShopApi.Models;
using ShopApi.Repositories;

namespace ShopApi.Services;

public class CartService : ICartService
{
    private readonly ICartRepository _cartRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;
    private readonly ILogger<CartService> _logger;

    public CartService(
        ICartRepository cartRepository,
        IProductRepository productRepository,
        IMapper mapper,
        ILogger<CartService> logger)
    {
        _cartRepository = cartRepository;
        _productRepository = productRepository;
        _mapper = mapper;
        _logger = logger;
    }

    public async Task<ApiResponseDto<IEnumerable<CartItemDto>>> GetUserCartAsync(int userId)
    {
        try
        {
            var cartItems = await _cartRepository.GetUserCartItemsAsync(userId);
            var cartItemDtos = _mapper.Map<IEnumerable<CartItemDto>>(cartItems);
            
            return ApiResponseDto<IEnumerable<CartItemDto>>.SuccessResult(cartItemDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting user cart: {UserId}", userId);
            return ApiResponseDto<IEnumerable<CartItemDto>>.ErrorResult("An error occurred while retrieving the cart");
        }
    }

    public async Task<ApiResponseDto<CartItemDto>> AddToCartAsync(int userId, AddToCartDto addToCartDto)
    {
        try
        {
            // Check if product exists and is active
            var product = await _productRepository.GetByIdAsync(addToCartDto.ProductId);
            if (product == null)
            {
                return ApiResponseDto<CartItemDto>.ErrorResult("Product not found");
            }

            // Check if product has sufficient stock
            if (product.StockQuantity < addToCartDto.Quantity)
            {
                return ApiResponseDto<CartItemDto>.ErrorResult($"Insufficient stock. Available: {product.StockQuantity}");
            }

            // Check if item already exists in cart
            var existingCartItem = await _cartRepository.GetCartItemAsync(userId, addToCartDto.ProductId);
            
            CartItem cartItem;
            if (existingCartItem != null)
            {
                // Update existing item quantity
                var newQuantity = existingCartItem.Quantity + addToCartDto.Quantity;
                
                // Check total quantity against stock
                if (product.StockQuantity < newQuantity)
                {
                    return ApiResponseDto<CartItemDto>.ErrorResult($"Insufficient stock. Available: {product.StockQuantity}, Current in cart: {existingCartItem.Quantity}");
                }

                existingCartItem.Quantity = newQuantity;
                cartItem = await _cartRepository.UpdateCartItemAsync(existingCartItem);
            }
            else
            {
                // Create new cart item
                var newCartItem = _mapper.Map<CartItem>(addToCartDto);
                newCartItem.UserId = userId;
                cartItem = await _cartRepository.AddCartItemAsync(newCartItem);
            }

            var cartItemDto = _mapper.Map<CartItemDto>(cartItem);
            
            _logger.LogInformation("Item added to cart: UserId={UserId}, ProductId={ProductId}, Quantity={Quantity}", 
                userId, addToCartDto.ProductId, addToCartDto.Quantity);
            
            return ApiResponseDto<CartItemDto>.SuccessResult(cartItemDto, "Item added to cart successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error adding item to cart: UserId={UserId}, ProductId={ProductId}", 
                userId, addToCartDto.ProductId);
            return ApiResponseDto<CartItemDto>.ErrorResult("An error occurred while adding item to cart");
        }
    }

    public async Task<ApiResponseDto<CartItemDto>> UpdateCartItemAsync(int userId, int productId, UpdateCartItemDto updateCartItemDto)
    {
        try
        {
            var cartItem = await _cartRepository.GetCartItemAsync(userId, productId);
            if (cartItem == null)
            {
                return ApiResponseDto<CartItemDto>.ErrorResult("Cart item not found");
            }

            // Check if product has sufficient stock
            if (cartItem.Product.StockQuantity < updateCartItemDto.Quantity)
            {
                return ApiResponseDto<CartItemDto>.ErrorResult($"Insufficient stock. Available: {cartItem.Product.StockQuantity}");
            }

            cartItem.Quantity = updateCartItemDto.Quantity;
            var updatedCartItem = await _cartRepository.UpdateCartItemAsync(cartItem);
            
            var cartItemDto = _mapper.Map<CartItemDto>(updatedCartItem);
            
            _logger.LogInformation("Cart item updated: UserId={UserId}, ProductId={ProductId}, NewQuantity={Quantity}", 
                userId, productId, updateCartItemDto.Quantity);
            
            return ApiResponseDto<CartItemDto>.SuccessResult(cartItemDto, "Cart item updated successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating cart item: UserId={UserId}, ProductId={ProductId}", userId, productId);
            return ApiResponseDto<CartItemDto>.ErrorResult("An error occurred while updating cart item");
        }
    }

    public async Task<ApiResponseDto<bool>> RemoveFromCartAsync(int userId, int productId)
    {
        try
        {
            var success = await _cartRepository.RemoveCartItemAsync(userId, productId);
            if (!success)
            {
                return ApiResponseDto<bool>.ErrorResult("Cart item not found");
            }

            _logger.LogInformation("Item removed from cart: UserId={UserId}, ProductId={ProductId}", userId, productId);
            return ApiResponseDto<bool>.SuccessResult(true, "Item removed from cart successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error removing item from cart: UserId={UserId}, ProductId={ProductId}", userId, productId);
            return ApiResponseDto<bool>.ErrorResult("An error occurred while removing item from cart");
        }
    }

    public async Task<ApiResponseDto<bool>> ClearCartAsync(int userId)
    {
        try
        {
            var success = await _cartRepository.ClearUserCartAsync(userId);
            if (!success)
            {
                return ApiResponseDto<bool>.ErrorResult("Cart is already empty");
            }

            _logger.LogInformation("Cart cleared: UserId={UserId}", userId);
            return ApiResponseDto<bool>.SuccessResult(true, "Cart cleared successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error clearing cart: UserId={UserId}", userId);
            return ApiResponseDto<bool>.ErrorResult("An error occurred while clearing cart");
        }
    }

    public async Task<ApiResponseDto<CartSummaryDto>> GetCartSummaryAsync(int userId)
    {
        try
        {
            var cartItems = await _cartRepository.GetUserCartItemsAsync(userId);
            var cartItemDtos = _mapper.Map<List<CartItemDto>>(cartItems);

            var summary = new CartSummaryDto
            {
                Items = cartItemDtos,
                LastUpdated = cartItems.Any() ? cartItems.Max(ci => ci.UpdatedAt ?? ci.CreatedAt) : DateTime.UtcNow
            };

            return ApiResponseDto<CartSummaryDto>.SuccessResult(summary);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting cart summary: UserId={UserId}", userId);
            return ApiResponseDto<CartSummaryDto>.ErrorResult("An error occurred while retrieving cart summary");
        }
    }
}
