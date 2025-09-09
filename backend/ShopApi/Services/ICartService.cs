using ShopApi.DTOs;

namespace ShopApi.Services;

public interface ICartService
{
    Task<ApiResponseDto<IEnumerable<CartItemDto>>> GetUserCartAsync(int userId);
    Task<ApiResponseDto<CartItemDto>> AddToCartAsync(int userId, AddToCartDto addToCartDto);
    Task<ApiResponseDto<CartItemDto>> UpdateCartItemAsync(int userId, int productId, UpdateCartItemDto updateCartItemDto);
    Task<ApiResponseDto<bool>> RemoveFromCartAsync(int userId, int productId);
    Task<ApiResponseDto<bool>> ClearCartAsync(int userId);
    Task<ApiResponseDto<CartSummaryDto>> GetCartSummaryAsync(int userId);
}
