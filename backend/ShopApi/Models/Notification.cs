using System.ComponentModel.DataAnnotations;

namespace ShopApi.Models;

public enum NotificationStatus
{
    Pending,
    Sent,
    Failed,
    Read
}

public enum NotificationType
{
    LoginWelcome,
    OrderConfirmation,
    SystemAlert,
    General
}

public class Notification
{
    public int Id { get; set; }

    [Required]
    public int UserId { get; set; }

    [Required]
    [StringLength(500)]
    public string Message { get; set; } = string.Empty;

    [Required]
    public NotificationType Type { get; set; } = NotificationType.General;

    [Required]
    public NotificationStatus Status { get; set; } = NotificationStatus.Pending;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? SentAt { get; set; }
    public DateTime? ReadAt { get; set; }

    // Navigation properties
    public virtual User User { get; set; } = null!;
}
