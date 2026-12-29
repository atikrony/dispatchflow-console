import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import Logout from '@mui/icons-material/Logout';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import { useColorScheme } from '@mui/material/styles';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useAppSelector } from '../app/hooks';
import type { Role } from '../config/accounts';
import { signOut } from '../features/auth/authService';
import { selectUser } from '../features/auth/authSlice';
import { BrandMark } from './BrandMark';
import { FullPageLoader } from './FullPageLoader';
import { useNotify } from './notifications/notifyContext';

const ROLE_LABEL: Record<Role, string> = {
  admin: 'Dispatch manager',
  user: 'Delivery driver',
};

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
  const { colorScheme, setMode } = useColorScheme();
  const [isSigningOut, setIsSigningOut] = useState(false);
  useRedirectNotice();

  const isDark = colorScheme === 'dark';
  const schemeLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
    } catch {
      setIsSigningOut(false);
      notify({ message: 'Logout failed. Try again.', severity: 'error' });
    }
  };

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
        elevation={0}
        enableColorOnDark
        sx={{ bgcolor: 'sign.panel', backgroundImage: 'none', color: '#fff' }}
      >
        <Toolbar sx={{ gap: { xs: 0.5, sm: 2 }, minHeight: { xs: 56, sm: 60 } }}>
          <BrandMark />
          <Typography component="span" sx={{ typography: 'h2', color: 'inherit' }} noWrap>
            DispatchFlow
          </Typography>
          {user && (
            <Chip
              label={ROLE_LABEL[user.role]}
              size="small"
              sx={{
                display: { xs: 'none', sm: 'inline-flex' },
                bgcolor: 'sign.marker',
                color: 'sign.onMarker',
              }}
            />
          )}
          <Box sx={{ flexGrow: 1 }} />
          {user && (
            <Typography
              variant="body2"
              noWrap
              sx={{ display: { xs: 'none', md: 'block' }, color: 'inherit' }}
            >
              {user.email}
            </Typography>
          )}
          <Tooltip title={schemeLabel}>
            <IconButton
              color="inherit"
              aria-label={schemeLabel}
              onClick={() => setMode(isDark ? 'light' : 'dark')}
            >
              {isDark ? <LightModeOutlined /> : <DarkModeOutlined />}
            </IconButton>
          </Tooltip>
          <Button
            color="inherit"
            variant="outlined"
            startIcon={<Logout />}
            loading={isSigningOut}
            onClick={() => void handleSignOut()}
            sx={{
              borderColor: 'rgb(255 255 255 / 0.6)',
              '& .MuiButton-startIcon': { display: { xs: 'none', sm: 'inherit' } },
            }}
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
