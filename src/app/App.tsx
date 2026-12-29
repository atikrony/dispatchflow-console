import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { RouterProvider } from 'react-router/dom';
import { NotifyProvider } from '../components/notifications/NotifyProvider';
import { selectUser } from '../features/auth/authSlice';
import { themeForRole } from '../theme/theme';
import { useAppSelector } from './hooks';
import { router } from './router';

export function App() {
  const role = useAppSelector((state) => selectUser(state)?.role);
  return (
    <ThemeProvider theme={themeForRole(role)} defaultMode="light">
      <CssBaseline enableColorScheme />
      <NotifyProvider>
        <RouterProvider router={router} />
      </NotifyProvider>
    </ThemeProvider>
  );
}
