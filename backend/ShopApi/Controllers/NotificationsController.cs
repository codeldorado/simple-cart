using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopApi.DTOs;
using ShopApi.Services;
using System.Security.Claims;

namespace ShopApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _notificationService;
    private readonly ILogger<NotificationsController> _logger;

    public NotificationsController(INotificationService notificationService, ILogger<NotificationsController> logger)
    {
        _notificationService = notificationService;
        _logger = logger;
    }

    /// <summary>
    /// Get current user's notifications
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponseDto<IEnumerable<NotificationDto>>>> GetNotifications([FromQuery] bool unreadOnly = false)
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<IEnumerable<NotificationDto>>.ErrorResult("Invalid token"));
        }

        var result = await _notificationService.GetUserNotificationsAsync(userId.Value, unreadOnly);
        return Ok(result);
    }

    /// <summary>
    /// Get notification by ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponseDto<NotificationDto>>> GetNotification(int id)
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<NotificationDto>.ErrorResult("Invalid token"));
        }

        if (id <= 0)
        {
            return BadRequest(ApiResponseDto<NotificationDto>.ErrorResult("Invalid notification ID"));
        }

        var result = await _notificationService.GetNotificationByIdAsync(id, userId.Value);
        
        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Create a new notification
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponseDto<NotificationDto>>> CreateNotification([FromBody] CreateNotificationDto createNotificationDto)
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<NotificationDto>.ErrorResult("Invalid token"));
        }

        if (!ModelState.IsValid)
        {
            var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
            return BadRequest(ApiResponseDto<NotificationDto>.ErrorResult("Invalid input", errors));
        }

        var result = await _notificationService.CreateNotificationAsync(userId.Value, createNotificationDto);
        
        if (!result.Success)
        {
            return BadRequest(result);
        }

        return CreatedAtAction(nameof(GetNotification), new { id = result.Data!.Id }, result);
    }

    /// <summary>
    /// Mark notification as read
    /// </summary>
    [HttpPut("{id}/read")]
    public async Task<ActionResult<ApiResponseDto<bool>>> MarkAsRead(int id)
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<bool>.ErrorResult("Invalid token"));
        }

        if (id <= 0)
        {
            return BadRequest(ApiResponseDto<bool>.ErrorResult("Invalid notification ID"));
        }

        var result = await _notificationService.MarkAsReadAsync(id, userId.Value);
        
        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Mark all notifications as read
    /// </summary>
    [HttpPut("read-all")]
    public async Task<ActionResult<ApiResponseDto<bool>>> MarkAllAsRead()
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<bool>.ErrorResult("Invalid token"));
        }

        var result = await _notificationService.MarkAllAsReadAsync(userId.Value);
        
        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Get notification status and statistics
    /// </summary>
    [HttpGet("status")]
    public async Task<ActionResult<ApiResponseDto<NotificationStatusDto>>> GetNotificationStatus()
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<NotificationStatusDto>.ErrorResult("Invalid token"));
        }

        var result = await _notificationService.GetNotificationStatusAsync(userId.Value);
        return Ok(result);
    }

    /// <summary>
    /// Trigger a login welcome notification (for testing purposes)
    /// </summary>
    [HttpPost("welcome")]
    public async Task<ActionResult<ApiResponseDto<bool>>> TriggerWelcomeNotification()
    {
        var userId = GetCurrentUserId();
        if (userId == null)
        {
            return Unauthorized(ApiResponseDto<bool>.ErrorResult("Invalid token"));
        }

        var result = await _notificationService.TriggerLoginWelcomeNotificationAsync(userId.Value);
        return Ok(result);
    }

    private int? GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out int userId) ? userId : null;
    }
}
