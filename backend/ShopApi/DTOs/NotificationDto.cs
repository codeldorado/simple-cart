using ShopApi.Models;

namespace ShopApi.DTOs;

public class NotificationDto
{
    public int Id { get; set; }
    public string Message { get; set; } = string.Empty;
    public NotificationType Type { get; set; }
    public NotificationStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? SentAt { get; set; }
    public DateTime? ReadAt { get; set; }
}

public class CreateNotificationDto
{
    public string Message { get; set; } = string.Empty;
    public NotificationType Type { get; set; } = NotificationType.General;
}

public class NotificationStatusDto
{
    public int TotalNotifications { get; set; }
    public int UnreadNotifications { get; set; }
    public int PendingNotifications { get; set; }
    public NotificationDto? LatestNotification { get; set; }
}
