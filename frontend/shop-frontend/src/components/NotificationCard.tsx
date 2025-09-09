import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Tooltip,
  Avatar,
} from '@mui/material';
import {
  Notifications as NotificationIcon,
  Login as LoginIcon,
  ShoppingCart as OrderIcon,
  Info as InfoIcon,
  MarkEmailRead as MarkReadIcon,
} from '@mui/icons-material';
import { useNotificationStore } from '../stores/notificationStore';
import type { Notification, NotificationType, NotificationStatusEnum } from '../types';

interface NotificationCardProps {
  notification: Notification;
}

const NotificationCard: React.FC<NotificationCardProps> = ({ notification }) => {
  const { markAsRead } = useNotificationStore();

  const handleMarkAsRead = async () => {
    if (!notification.readAt) {
      await markAsRead(notification.id);
    }
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 1: // LoginWelcome
        return <LoginIcon />;
      case 2: // OrderUpdate
        return <OrderIcon />;
      case 3: // ProductAlert
        return <InfoIcon />;
      default:
        return <NotificationIcon />;
    }
  };

  const getNotificationTypeLabel = (type: NotificationType) => {
    switch (type) {
      case 1:
        return 'Welcome';
      case 2:
        return 'Order';
      case 3:
        return 'Product';
      default:
        return 'General';
    }
  };

  const getStatusLabel = (status: NotificationStatusEnum) => {
    switch (status) {
      case 0:
        return 'Pending';
      case 1:
        return 'Sent';
      case 2:
        return 'Failed';
      case 3:
        return 'Read';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = (status: NotificationStatusEnum) => {
    switch (status) {
      case 0:
        return 'warning';
      case 1:
        return 'success';
      case 2:
        return 'error';
      case 3:
        return 'default';
      default:
        return 'default';
    }
  };

  const isUnread = !notification.readAt;
  const typeLabel = getNotificationTypeLabel(notification.type);
  const statusLabel = getStatusLabel(notification.status);
  const statusColor = getStatusColor(notification.status);

  return (
    <Card 
      variant={isUnread ? 'elevation' : 'outlined'}
      sx={{ 
        mb: 1,
        backgroundColor: isUnread ? 'action.hover' : 'background.paper',
        border: isUnread ? '1px solid' : undefined,
        borderColor: isUnread ? 'primary.light' : undefined,
      }}
    >
      <CardContent sx={{ pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          {/* Notification Icon */}
          <Avatar
            sx={{
              bgcolor: isUnread ? 'primary.main' : 'grey.300',
              color: isUnread ? 'primary.contrastText' : 'text.secondary',
              width: 40,
              height: 40,
            }}
          >
            {getNotificationIcon(notification.type)}
          </Avatar>

          {/* Notification Content */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
              <Box sx={{ flex: 1 }}>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    fontWeight: isUnread ? 'bold' : 'normal',
                    mb: 0.5,
                  }}
                >
                  {notification.message}
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                  <Chip
                    label={typeLabel}
                    size="small"
                    variant="outlined"
                    color="primary"
                  />
                  <Chip
                    label={statusLabel}
                    size="small"
                    color={statusColor as 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'}
                    variant="filled"
                  />
                  {isUnread && (
                    <Chip
                      label="New"
                      size="small"
                      color="secondary"
                      variant="filled"
                    />
                  )}
                </Box>
              </Box>

              {/* Mark as Read Button */}
              {isUnread && (
                <Tooltip title="Mark as read">
                  <IconButton
                    size="small"
                    onClick={handleMarkAsRead}
                    sx={{ ml: 1 }}
                  >
                    <MarkReadIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Box>

            {/* Timestamps */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
              <Typography variant="caption" color="text.secondary">
                Created: {new Date(notification.createdAt).toLocaleString()}
              </Typography>
              
              {notification.sentAt && (
                <Typography variant="caption" color="text.secondary">
                  Sent: {new Date(notification.sentAt).toLocaleString()}
                </Typography>
              )}
              
              {notification.readAt && (
                <Typography variant="caption" color="success.main">
                  Read: {new Date(notification.readAt).toLocaleString()}
                </Typography>
              )}
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default NotificationCard;
