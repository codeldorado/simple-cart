using ShopApi.Models;

namespace ShopApi.Repositories;

public interface INotificationRepository
{
    Task<IEnumerable<Notification>> GetUserNotificationsAsync(int userId, bool unreadOnly = false);
    Task<Notification?> GetByIdAsync(int id);
    Task<Notification> CreateAsync(Notification notification);
    Task<Notification> UpdateAsync(Notification notification);
    Task<bool> DeleteAsync(int id);
    Task<bool> MarkAsReadAsync(int notificationId, int userId);
    Task<bool> MarkAllAsReadAsync(int userId);
    Task<int> GetUnreadCountAsync(int userId);
    Task<IEnumerable<Notification>> GetPendingNotificationsAsync();
    Task<bool> MarkAsSentAsync(int notificationId);
}
