using ShopApi.DTOs;
using ShopApi.Models;

namespace ShopApi.Services;

public interface INotificationService
{
    Task<ApiResponseDto<IEnumerable<NotificationDto>>> GetUserNotificationsAsync(int userId, bool unreadOnly = false);
    Task<ApiResponseDto<NotificationDto>> GetNotificationByIdAsync(int id, int userId);
    Task<ApiResponseDto<NotificationDto>> CreateNotificationAsync(int userId, CreateNotificationDto createNotificationDto);
    Task<ApiResponseDto<bool>> MarkAsReadAsync(int notificationId, int userId);
    Task<ApiResponseDto<bool>> MarkAllAsReadAsync(int userId);
    Task<ApiResponseDto<NotificationStatusDto>> GetNotificationStatusAsync(int userId);
    Task<ApiResponseDto<bool>> TriggerLoginWelcomeNotificationAsync(int userId);
    Task ProcessPendingNotificationsAsync();
}
