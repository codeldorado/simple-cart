using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopApi.DTOs;
using ShopApi.Services;
using System.Security.Claims;

namespace ShopApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;
    private readonly ILogger<CartController> _logger;

    public CartController(ICartService cartService, ILogger<CartController> logger)
    {
        _cartService = cartService;
        _logger = logger;
    }

    /// <summary>
    /// Get current user's cart items
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponseDto<IEnumerable<CartItemDto>>>> GetCart()
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<IEnumerable<CartItemDto>>.ErrorResult("Invalid token"));
        }

        var result = await _cartService.GetUserCartAsync(userId.Value);
        return Ok(result);
    }

    /// <summary>
    /// Add item to cart
    /// </summary>
    [HttpPost("items")]
    public async Task<ActionResult<ApiResponseDto<CartItemDto>>> AddToCart([FromBody] AddToCartDto addToCartDto)
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<CartItemDto>.ErrorResult("Invalid token"));
        }

        if (!ModelState.IsValid)
        {
            var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
            return BadRequest(ApiResponseDto<CartItemDto>.ErrorResult("Invalid input", errors));
        }

        var result = await _cartService.AddToCartAsync(userId.Value, addToCartDto);
        
        if (!result.Success)
        {
            return BadRequest(result);
        }

        return CreatedAtAction(nameof(GetCart), result);
    }

    /// <summary>
    /// Update cart item quantity
    /// </summary>
    [HttpPut("items/{productId}")]
    public async Task<ActionResult<ApiResponseDto<CartItemDto>>> UpdateCartItem(int productId, [FromBody] UpdateCartItemDto updateCartItemDto)
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<CartItemDto>.ErrorResult("Invalid token"));
        }

        if (productId <= 0)
        {
            return BadRequest(ApiResponseDto<CartItemDto>.ErrorResult("Invalid product ID"));
        }

        if (!ModelState.IsValid)
        {
            var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
            return BadRequest(ApiResponseDto<CartItemDto>.ErrorResult("Invalid input", errors));
        }

        var result = await _cartService.UpdateCartItemAsync(userId.Value, productId, updateCartItemDto);
        
        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Remove item from cart
    /// </summary>
    [HttpDelete("items/{productId}")]
    public async Task<ActionResult<ApiResponseDto<bool>>> RemoveFromCart(int productId)
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<bool>.ErrorResult("Invalid token"));
        }

        if (productId <= 0)
        {
            return BadRequest(ApiResponseDto<bool>.ErrorResult("Invalid product ID"));
        }

        var result = await _cartService.RemoveFromCartAsync(userId.Value, productId);
        
        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Clear all items from cart
    /// </summary>
    [HttpDelete]
    public async Task<ActionResult<ApiResponseDto<bool>>> ClearCart()
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<bool>.ErrorResult("Invalid token"));
        }

        var result = await _cartService.ClearCartAsync(userId.Value);
        
        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Get cart summary with totals
    /// </summary>
    [HttpGet("summary")]
    public async Task<ActionResult<ApiResponseDto<CartSummaryDto>>> GetCartSummary()
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<CartSummaryDto>.ErrorResult("Invalid token"));
        }

        var result = await _cartService.GetCartSummaryAsync(userId.Value);
        return Ok(result);
    }

    private int? GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out int userId) ? userId : null;
    }
}
