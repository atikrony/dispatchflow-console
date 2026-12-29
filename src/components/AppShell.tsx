import LocalShipping from '@mui/icons-material/LocalShipping';
import MenuIcon from '@mui/icons-material/Menu';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useAppSelector } from '../app/hooks';
import { signOut } from '../features/auth/authService';
import { selectUser } from '../features/auth/authSlice';
import { PAGE_GUTTER, WORKSPACE_WIDTH } from '../theme/layout';
import { AccountMenu } from './AccountMenu';
import { FullPageLoader } from './FullPageLoader';
import { RoutePinsIcon } from './icons';
import { useNotify } from './notifications/notifyContext';

// Loaded on demand, so a driver's browser never downloads dispatch code.
const AdminMenu = lazy(() => import('../features/admin/AdminMenu'));

/** Shows the message a route guard attached when it redirected here, then forgets it. */
function useRedirectNotice() {
  const location = useLocation();
  const navigate = useNavigate();
  const notify = useNotify();
  const notice = (location.state as { notice?: string } | null)?.notice;

  useEffect(() => {
    if (!notice) return;
    notify({ message: notice, severity: 'info' });
    void navigate(location.pathname, { replace: true, state: null });
  }, [notice, notify, navigate, location.pathname]);
}

export function AppShell() {
  const user = useAppSelector(selectUser);
  const notify = useNotify();
  const [isSigningOut, setIsSigningOut] = useState(false);
  useRedirectNotice();

  const isAdmin = user?.role === 'admin';

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
    } catch {
      setIsSigningOut(false);
      notify({ message: 'Logout failed. Try again.', severity: 'error' });
    }
  };

  const roleChip = (
    <Chip
      label={isAdmin ? 'Admin: Dispatch Manager' : 'Normal User: Delivery Driver'}
      size="small"
      sx={{
        display: { xs: 'none', sm: 'inline-flex' },
        bgcolor: '#E4E4E7',
        color: '#26282B',
        fontWeight: isAdmin ? 400 : 500,
        fontSize: isAdmin ? '0.75rem' : undefined,
      }}
    />
  );

  return (
    <>
      <Link
        href="#main"
        sx={{
          position: 'fixed',
          top: 8,
          left: 8,
          zIndex: 'tooltip',
          px: 2,
          py: 1,
          bgcolor: 'background.paper',
          transform: 'translateY(-200%)',
          '&:focus': { transform: 'none' },
        }}
      >
        Skip to content
      </Link>
      <AppBar
        position="sticky"
        elevation={isAdmin ? 4 : 0}
        enableColorOnDark
        sx={{ bgcolor: 'brand.main', backgroundImage: 'none', color: '#fff' }}
      >
        <Toolbar
          disableGutters
          variant="dense"
          sx={{
            gap: { xs: 0.5, sm: 1.25 },
            width: '100%',
            maxWidth: isAdmin ? undefined : WORKSPACE_WIDTH,
            '&.MuiToolbar-root': { minHeight: isAdmin ? 54 : 56 },
            mx: 'auto',
            px: PAGE_GUTTER,
          }}
        >
          {isAdmin && (
            <Suspense fallback={<MenuIcon sx={{ mr: 1 }} />}>
              <AdminMenu />
            </Suspense>
          )}
          {isAdmin ? (
            <LocalShipping sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 21, mr: -0.5 }} />
          ) : (
            <RoutePinsIcon sx={{ fontSize: 24, mr: { xs: 0.5, sm: 0 } }} />
          )}
          <Typography
            variant="h1"
            noWrap
            sx={{ minWidth: 0, fontSize: { xs: '0.9375rem', sm: '1.0625rem' } }}
          >
            {isAdmin ? 'DispatchFlow Console' : 'Driver Route Workspace'}
          </Typography>
          {isAdmin && roleChip}
          <Box sx={{ flexGrow: 1 }} />
          {!isAdmin && roleChip}
          {user && <AccountMenu email={user.email} />}
          <Button
            color="inherit"
            variant="outlined"
            loading={isSigningOut}
            onClick={() => void handleSignOut()}
            sx={{ height: 31, px: 1.5, borderColor: 'rgb(255 255 255 / 0.6)' }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Box component="main" id="main" tabIndex={-1} sx={{ outline: 'none' }}>
        <Suspense fallback={<FullPageLoader label="Loading page" />}>
          <Outlet />
        </Suspense>
      </Box>
    </>
  );
}
