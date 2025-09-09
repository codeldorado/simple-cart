using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopApi.DTOs;
using ShopApi.Services;
using System.Security.Claims;

namespace ShopApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly INotificationService _notificationService;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        IAuthService authService,
        INotificationService notificationService,
        ILogger<AuthController> logger)
    {
        _authService = authService;
        _notificationService = notificationService;
        _logger = logger;
    }

    /// <summary>
    /// Authenticate user and return JWT token
    /// </summary>
    [HttpPost("login")]
    public async Task<ActionResult<ApiResponseDto<LoginResponseDto>>> Login([FromBody] LoginRequestDto loginRequest)
    {
        if (!ModelState.IsValid)
        {
            var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
            return BadRequest(ApiResponseDto<LoginResponseDto>.ErrorResult("Invalid input", errors));
        }

        var result = await _authService.LoginAsync(loginRequest);
        
        if (!result.Success)
        {
            return BadRequest(result);
        }

        // Trigger welcome notification after successful login
        if (result.Data?.User != null)
        {
            _ = Task.Run(async () =>
            {
                try
                {
                    await _notificationService.TriggerLoginWelcomeNotificationAsync(result.Data.User.Id);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error triggering welcome notification for user {UserId}", result.Data.User.Id);
                }
            });
        }

        return Ok(result);
    }

    /// <summary>
    /// Register a new user
    /// </summary>
    [HttpPost("register")]
    public async Task<ActionResult<ApiResponseDto<UserDto>>> Register([FromBody] RegisterRequestDto registerRequest)
    {
        if (!ModelState.IsValid)
        {
            var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
            return BadRequest(ApiResponseDto<UserDto>.ErrorResult("Invalid input", errors));
        }

        var result = await _authService.RegisterAsync(registerRequest);
        
        if (!result.Success)
        {
            return BadRequest(result);
        }

        return CreatedAtAction(nameof(GetProfile), new { }, result);
    }

    /// <summary>
    /// Get current user profile
    /// </summary>
    [HttpGet("profile")]
    [Authorize]
    public async Task<ActionResult<ApiResponseDto<UserDto>>> GetProfile()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdClaim, out int userId))
        {
            return Unauthorized(ApiResponseDto<UserDto>.ErrorResult("Invalid token"));
        }

        var result = await _authService.GetUserByIdAsync(userId);
        
        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Validate JWT token
    /// </summary>
    [HttpPost("validate")]
    public ActionResult<ApiResponseDto<bool>> ValidateToken([FromBody] string token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return BadRequest(ApiResponseDto<bool>.ErrorResult("Token is required"));
        }

        var isValid = _authService.ValidateToken(token);
        var result = ApiResponseDto<bool>.SuccessResult(isValid, isValid ? "Token is valid" : "Token is invalid");
        
        return Ok(result);
    }
}
