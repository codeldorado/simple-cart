import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Alert,
  Skeleton,
  Container,
  Grid,
  Card,
  CardContent,
  Snackbar,
  Tabs,
  Tab,
  Chip,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  NotificationsNone as EmptyNotificationsIcon,
  Refresh as RefreshIcon,
  MarkEmailRead as MarkAllReadIcon,
} from '@mui/icons-material';
import { useNotificationStore } from '../stores/notificationStore';
import { useAuthStore } from '../stores/authStore';
import NotificationCard from '../components/NotificationCard';
import NotificationStatusCard from '../components/NotificationStatusCard';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`notification-tabpanel-${index}`}
      aria-labelledby={`notification-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const NotificationsPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const {
    notifications,
    status,
    isLoading,
    error,
    loadNotifications,
    loadNotificationStatus,
    markAllAsRead,
    triggerWelcomeNotification,
    setError,
    getUnreadCount,
    getUnreadNotifications,
  } = useNotificationStore();

  const [tabValue, setTabValue] = useState(0);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      loadNotifications();
      loadNotificationStatus();
    }
  }, [isAuthenticated, loadNotifications, loadNotificationStatus]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleRefresh = async () => {
    try {
      await loadNotifications();
      await loadNotificationStatus();
      setSnackbarMessage('Notifications refreshed');
      setSnackbarOpen(true);
    } catch (error) {
      console.error('Error refreshing notifications:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      setSnackbarMessage('All notifications marked as read');
      setSnackbarOpen(true);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleTriggerWelcome = async () => {
    try {
      await triggerWelcomeNotification();
      setSnackbarMessage('Welcome notification triggered');
      setSnackbarOpen(true);
    } catch (error) {
      console.error('Error triggering welcome notification:', error);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const handleCloseError = () => {
    setError(null);
  };

  if (!isAuthenticated) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ py: 4 }}>
          <Paper elevation={1} sx={{ p: 4, textAlign: 'center' }}>
            <NotificationsIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Please log in to view your notifications
            </Typography>
            <Typography variant="body1" color="text.secondary">
              You need to be logged in to access your notifications.
            </Typography>
          </Paper>
        </Box>
      </Container>
    );
  }

  const unreadNotifications = getUnreadNotifications();
  const unreadCount = getUnreadCount();

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Notifications
            {unreadCount > 0 && (
              <Chip
                label={`${unreadCount} unread`}
                color="primary"
                size="small"
                sx={{ ml: 2 }}
              />
            )}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={isLoading}
            >
              Refresh
            </Button>
            {unreadCount > 0 && (
              <Button
                variant="outlined"
                startIcon={<MarkAllReadIcon />}
                onClick={handleMarkAllAsRead}
                disabled={isLoading}
              >
                Mark All Read
              </Button>
            )}
            <Button
              variant="contained"
              onClick={handleTriggerWelcome}
              disabled={isLoading}
            >
              Test Welcome
            </Button>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" onClose={handleCloseError} sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Notification Status */}
          <Grid size={{ xs: 12, md: 4 }}>
            <NotificationStatusCard
              status={status}
              isLoading={isLoading}
              onRefresh={handleRefresh}
            />
          </Grid>

          {/* Notifications List */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  <Tabs value={tabValue} onChange={handleTabChange}>
                    <Tab label={`All (${notifications.length})`} />
                    <Tab label={`Unread (${unreadCount})`} />
                  </Tabs>
                </Box>

                <TabPanel value={tabValue} index={0}>
                  {isLoading && notifications.length === 0 ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {[1, 2, 3].map((index) => (
                        <Card key={index} variant="outlined">
                          <CardContent>
                            <Box sx={{ display: 'flex', gap: 2 }}>
                              <Skeleton variant="circular" width={40} height={40} />
                              <Box sx={{ flex: 1 }}>
                                <Skeleton variant="text" width="60%" height={24} />
                                <Skeleton variant="text" width="40%" height={20} />
                                <Skeleton variant="text" width="30%" height={16} />
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  ) : notifications.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <EmptyNotificationsIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        No notifications yet
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        You'll see notifications here when you have them.
                      </Typography>
                    </Box>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {notifications.map((notification) => (
                        <NotificationCard key={notification.id} notification={notification} />
                      ))}
                    </Box>
                  )}
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                  {unreadNotifications.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <MarkAllReadIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        All caught up!
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        You have no unread notifications.
                      </Typography>
                    </Box>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {unreadNotifications.map((notification) => (
                        <NotificationCard key={notification.id} notification={notification} />
                      ))}
                    </Box>
                  )}
                </TabPanel>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={3000}
          onClose={handleCloseSnackbar}
          message={snackbarMessage}
        />
      </Box>
    </Container>
  );
};

export default NotificationsPage;
