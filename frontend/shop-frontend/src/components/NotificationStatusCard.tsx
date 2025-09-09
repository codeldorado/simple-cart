import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Divider,
  Skeleton,
  LinearProgress,
  Chip,
  Avatar,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as PendingIcon,
  CheckCircle as ReadIcon,
  Email as UnreadIcon,
} from '@mui/icons-material';
import type { NotificationStatusInfo } from '../types';

interface NotificationStatusCardProps {
  status: NotificationStatusInfo | null;
  isLoading: boolean;
  onRefresh: () => void;
}

const NotificationStatusCard: React.FC<NotificationStatusCardProps> = ({
  status,
  isLoading,
  onRefresh,
}) => {
  if (isLoading && !status) {
    return (
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <NotificationsIcon color="primary" />
            <Typography variant="h6">
              Notification Status
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Skeleton variant="text" width="70%" height={24} />
            <Skeleton variant="text" width="60%" height={24} />
            <Skeleton variant="text" width="80%" height={24} />
            <Skeleton variant="rectangular" width="100%" height={48} sx={{ mt: 1 }} />
          </Box>
        </CardContent>
      </Card>
    );
  }

  const readPercentage = status?.totalNotifications 
    ? ((status.totalNotifications - status.unreadNotifications) / status.totalNotifications) * 100 
    : 0;

  return (
    <Card sx={{ position: 'sticky', top: 20 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <NotificationsIcon color="primary" />
            <Typography variant="h6">
              Status Overview
            </Typography>
          </Box>
          <Button
            size="small"
            startIcon={<RefreshIcon />}
            onClick={onRefresh}
            disabled={isLoading}
          >
            Refresh
          </Button>
        </Box>

        {status ? (
          <>
            {/* Summary Stats */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TrendingUpIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    Total Notifications
                  </Typography>
                </Box>
                <Typography variant="h6" color="primary">
                  {status.totalNotifications}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <UnreadIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    Unread
                  </Typography>
                </Box>
                <Chip
                  label={status.unreadNotifications}
                  size="small"
                  color={status.unreadNotifications > 0 ? 'warning' : 'success'}
                  variant="filled"
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PendingIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    Pending
                  </Typography>
                </Box>
                <Chip
                  label={status.pendingNotifications}
                  size="small"
                  color={status.pendingNotifications > 0 ? 'info' : 'default'}
                  variant="outlined"
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ReadIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    Read
                  </Typography>
                </Box>
                <Typography variant="body1" color="success.main">
                  {status.totalNotifications - status.unreadNotifications}
                </Typography>
              </Box>
            </Box>

            {/* Read Progress */}
            {status.totalNotifications > 0 && (
              <>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Read Progress
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {Math.round(readPercentage)}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={readPercentage}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: 'grey.200',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 4,
                        backgroundColor: readPercentage === 100 ? 'success.main' : 'primary.main',
                      },
                    }}
                  />
                </Box>
              </>
            )}

            {/* Latest Notification */}
            {status.latestNotification && (
              <>
                <Divider sx={{ my: 2 }} />
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Latest Notification
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    <Avatar
                      sx={{
                        bgcolor: status.latestNotification.readAt ? 'grey.300' : 'primary.main',
                        width: 32,
                        height: 32,
                      }}
                    >
                      <NotificationsIcon fontSize="small" />
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        {status.latestNotification.message}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(status.latestNotification.createdAt).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </>
            )}

            {/* Empty State */}
            {status.totalNotifications === 0 && (
              <Box sx={{ textAlign: 'center', py: 2 }}>
                <NotificationsIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  No notifications yet
                </Typography>
              </Box>
            )}
          </>
        ) : (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Unable to load notification status
            </Typography>
            <Button
              size="small"
              onClick={onRefresh}
              sx={{ mt: 1 }}
            >
              Try Again
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default NotificationStatusCard;
