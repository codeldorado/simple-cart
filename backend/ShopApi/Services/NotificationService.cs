using AutoMapper;
using ShopApi.DTOs;
using ShopApi.Models;
using ShopApi.Repositories;

namespace ShopApi.Services;

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;
    private readonly IMapper _mapper;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(
        INotificationRepository notificationRepository,
        IUserRepository userRepository,
        IMapper mapper,
        ILogger<NotificationService> logger)
    {
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
        _mapper = mapper;
        _logger = logger;
    }

    public async Task<ApiResponseDto<IEnumerable<NotificationDto>>> GetUserNotificationsAsync(int userId, bool unreadOnly = false)
    {
        try
        {
            var notifications = await _notificationRepository.GetUserNotificationsAsync(userId, unreadOnly);
            var notificationDtos = _mapper.Map<IEnumerable<NotificationDto>>(notifications);
            
            return ApiResponseDto<IEnumerable<NotificationDto>>.SuccessResult(notificationDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting user notifications: {UserId}", userId);
            return ApiResponseDto<IEnumerable<NotificationDto>>.ErrorResult("An error occurred while retrieving notifications");
        }
    }

    public async Task<ApiResponseDto<NotificationDto>> GetNotificationByIdAsync(int id, int userId)
    {
        try
        {
            var notification = await _notificationRepository.GetByIdAsync(id);
            if (notification == null || notification.UserId != userId)
            {
                return ApiResponseDto<NotificationDto>.ErrorResult("Notification not found");
            }

            var notificationDto = _mapper.Map<NotificationDto>(notification);
            return ApiResponseDto<NotificationDto>.SuccessResult(notificationDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting notification by ID: {NotificationId}", id);
            return ApiResponseDto<NotificationDto>.ErrorResult("An error occurred while retrieving the notification");
        }
    }

    public async Task<ApiResponseDto<NotificationDto>> CreateNotificationAsync(int userId, CreateNotificationDto createNotificationDto)
    {
        try
        {
            // Verify user exists
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
            {
                return ApiResponseDto<NotificationDto>.ErrorResult("User not found");
            }

            var notification = _mapper.Map<Notification>(createNotificationDto);
            notification.UserId = userId;
            
            var createdNotification = await _notificationRepository.CreateAsync(notification);
            var notificationDto = _mapper.Map<NotificationDto>(createdNotification);
            
            _logger.LogInformation("Notification created: UserId={UserId}, Type={Type}", userId, createNotificationDto.Type);
            return ApiResponseDto<NotificationDto>.SuccessResult(notificationDto, "Notification created successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating notification: UserId={UserId}", userId);
            return ApiResponseDto<NotificationDto>.ErrorResult("An error occurred while creating the notification");
        }
    }

    public async Task<ApiResponseDto<bool>> MarkAsReadAsync(int notificationId, int userId)
    {
        try
        {
            var success = await _notificationRepository.MarkAsReadAsync(notificationId, userId);
            if (!success)
            {
                return ApiResponseDto<bool>.ErrorResult("Notification not found or already read");
            }

            _logger.LogInformation("Notification marked as read: NotificationId={NotificationId}, UserId={UserId}", notificationId, userId);
            return ApiResponseDto<bool>.SuccessResult(true, "Notification marked as read");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error marking notification as read: NotificationId={NotificationId}, UserId={UserId}", notificationId, userId);
            return ApiResponseDto<bool>.ErrorResult("An error occurred while marking notification as read");
        }
    }

    public async Task<ApiResponseDto<bool>> MarkAllAsReadAsync(int userId)
    {
        try
        {
            var success = await _notificationRepository.MarkAllAsReadAsync(userId);
            if (!success)
            {
                return ApiResponseDto<bool>.ErrorResult("No unread notifications found");
            }

            _logger.LogInformation("All notifications marked as read: UserId={UserId}", userId);
            return ApiResponseDto<bool>.SuccessResult(true, "All notifications marked as read");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error marking all notifications as read: UserId={UserId}", userId);
            return ApiResponseDto<bool>.ErrorResult("An error occurred while marking notifications as read");
        }
    }

    public async Task<ApiResponseDto<NotificationStatusDto>> GetNotificationStatusAsync(int userId)
    {
        try
        {
            var allNotifications = await _notificationRepository.GetUserNotificationsAsync(userId);
            var unreadCount = await _notificationRepository.GetUnreadCountAsync(userId);
            var pendingNotifications = allNotifications.Where(n => n.Status == NotificationStatus.Pending);
            var latestNotification = allNotifications.FirstOrDefault();

            var status = new NotificationStatusDto
            {
                TotalNotifications = allNotifications.Count(),
                UnreadNotifications = unreadCount,
                PendingNotifications = pendingNotifications.Count(),
                LatestNotification = latestNotification != null ? _mapper.Map<NotificationDto>(latestNotification) : null
            };

            return ApiResponseDto<NotificationStatusDto>.SuccessResult(status);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting notification status: UserId={UserId}", userId);
            return ApiResponseDto<NotificationStatusDto>.ErrorResult("An error occurred while retrieving notification status");
        }
    }

    public async Task<ApiResponseDto<bool>> TriggerLoginWelcomeNotificationAsync(int userId)
    {
        try
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
            {
                return ApiResponseDto<bool>.ErrorResult("User not found");
            }

            // Check if user already has a login welcome notification today
            var today = DateTime.UtcNow.Date;
            var existingNotifications = await _notificationRepository.GetUserNotificationsAsync(userId);
            var hasRecentWelcome = existingNotifications.Any(n => 
                n.Type == NotificationType.LoginWelcome && 
                n.CreatedAt.Date == today);

            if (hasRecentWelcome)
            {
                _logger.LogInformation("Login welcome notification already exists for today: UserId={UserId}", userId);
                return ApiResponseDto<bool>.SuccessResult(true, "Welcome notification already sent today");
            }

            var welcomeMessage = $"Welcome back, {user.FirstName ?? user.Username}! We're glad to see you again.";
            
            var notification = new Notification
            {
                UserId = userId,
                Message = welcomeMessage,
                Type = NotificationType.LoginWelcome,
                Status = NotificationStatus.Pending,
                CreatedAt = DateTime.UtcNow
            };

            await _notificationRepository.CreateAsync(notification);
            
            _logger.LogInformation("Login welcome notification created: UserId={UserId}", userId);
            return ApiResponseDto<bool>.SuccessResult(true, "Welcome notification created");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error triggering login welcome notification: UserId={UserId}", userId);
            return ApiResponseDto<bool>.ErrorResult("An error occurred while creating welcome notification");
        }
    }

    public async Task ProcessPendingNotificationsAsync()
    {
        try
        {
            var pendingNotifications = await _notificationRepository.GetPendingNotificationsAsync();
            
            foreach (var notification in pendingNotifications)
            {
                try
                {
                    // Simulate notification processing (e.g., sending email, push notification, etc.)
                    await SimulateNotificationDeliveryAsync(notification);
                    
                    // Mark as sent
                    await _notificationRepository.MarkAsSentAsync(notification.Id);
                    
                    _logger.LogInformation("Notification processed: NotificationId={NotificationId}, UserId={UserId}", 
                        notification.Id, notification.UserId);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing notification: NotificationId={NotificationId}", notification.Id);
                    // Could mark as failed here if needed
                }
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing pending notifications");
        }
    }

    private async Task SimulateNotificationDeliveryAsync(Notification notification)
    {
        // Simulate async notification delivery (email, push, SMS, etc.)
        await Task.Delay(100); // Simulate processing time
        
        _logger.LogInformation("Simulated notification delivery: {Type} to {Username}", 
            notification.Type, notification.User?.Username ?? "Unknown");
    }
}
