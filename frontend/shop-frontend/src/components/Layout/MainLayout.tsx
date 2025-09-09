import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Badge,
  Box,
  Container,
  Menu,
  MenuItem,
  Avatar,
  Tooltip,
} from '@mui/material';
import {
  ShoppingCart,
  Notifications,
  AccountCircle,
  Store,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import { useNotificationStore } from '../../stores/notificationStore';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { summary } = useCartStore();
  const { status } = useNotificationStore();

  const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = () => {
    logout();
    handleCloseUserMenu();
    navigate('/');
  };

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const isActivePage = (path: string) => {
    return location.pathname === path;
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static" elevation={1}>
        <Toolbar>
          {/* Logo and Brand */}
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="home"
            onClick={() => handleNavigation('/')}
            sx={{ mr: 2 }}
          >
            <Store />
          </IconButton>
          <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, cursor: 'pointer' }}
            onClick={() => handleNavigation('/')}
          >
            Shop
          </Typography>

          {/* Navigation Buttons */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              color="inherit"
              onClick={() => handleNavigation('/products')}
              sx={{
                backgroundColor: isActivePage('/products') ? 'rgba(255,255,255,0.1)' : 'transparent',
              }}
            >
              Products
            </Button>

            {isAuthenticated ? (
              <>
                {/* Cart Button */}
                <Tooltip title="Shopping Cart">
                  <IconButton
                    size="large"
                    color="inherit"
                    onClick={() => handleNavigation('/cart')}
                  >
                    <Badge badgeContent={summary?.totalItems || 0} color="error">
                      <ShoppingCart />
                    </Badge>
                  </IconButton>
                </Tooltip>

                {/* Notifications Button */}
                <Tooltip title="Notifications">
                  <IconButton
                    size="large"
                    color="inherit"
                    onClick={() => handleNavigation('/notifications')}
                  >
                    <Badge badgeContent={status?.unreadNotifications || 0} color="error">
                      <Notifications />
                    </Badge>
                  </IconButton>
                </Tooltip>

                {/* User Menu */}
                <Tooltip title="Account">
                  <IconButton onClick={handleOpenUserMenu} sx={{ p: 0, ml: 1 }}>
                    <Avatar sx={{ bgcolor: 'secondary.main' }}>
                      {user?.firstName?.[0] || user?.username?.[0] || <AccountCircle />}
                    </Avatar>
                  </IconButton>
                </Tooltip>
                <Menu
                  sx={{ mt: '45px' }}
                  id="menu-appbar"
                  anchorEl={anchorElUser}
                  anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  keepMounted
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  open={Boolean(anchorElUser)}
                  onClose={handleCloseUserMenu}
                >
                  <MenuItem onClick={() => { handleNavigation('/profile'); handleCloseUserMenu(); }}>
                    <Typography textAlign="center">Profile</Typography>
                  </MenuItem>
                  <MenuItem onClick={() => { handleNavigation('/orders'); handleCloseUserMenu(); }}>
                    <Typography textAlign="center">Orders</Typography>
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>
                    <Typography textAlign="center">Logout</Typography>
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button
                  color="inherit"
                  onClick={() => handleNavigation('/login')}
                  sx={{
                    backgroundColor: isActivePage('/login') ? 'rgba(255,255,255,0.1)' : 'transparent',
                  }}
                >
                  Login
                </Button>
                <Button
                  color="inherit"
                  onClick={() => handleNavigation('/register')}
                  sx={{
                    backgroundColor: isActivePage('/register') ? 'rgba(255,255,255,0.1)' : 'transparent',
                  }}
                >
                  Register
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container component="main" maxWidth={false} sx={{ flexGrow: 1, py: 3, px: { xs: 2, sm: 3, md: 4 } }}>
        {children}
      </Container>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          py: 2,
          px: 2,
          mt: 'auto',
          backgroundColor: (theme) =>
            theme.palette.mode === 'light'
              ? theme.palette.grey[200]
              : theme.palette.grey[800],
        }}
      >
        <Container maxWidth={false} sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
          <Typography variant="body2" color="text.secondary" align="center">
            © 2024 Shop Application. Built with React & Material-UI.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default MainLayout;
