import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import { AppShell } from '../components/AppShell';
import {
  RedirectHome,
  RequireRole,
  RequireVisitor,
  SessionGate,
} from '../features/auth/guards';
import { LoginPage } from '../features/auth/LoginPage';
import { RouteError } from './RouteError';

// Rendered inside RequireRole, so a page's code is only downloaded by the role allowed to see it.
const AdminPage = lazy(() => import('../features/admin/AdminPage'));
const WorkspacePage = lazy(() => import('../features/workspace/WorkspacePage'));

export const router = createBrowserRouter([
  {
    element: <SessionGate />,
    errorElement: <RouteError />,
    children: [
      {
        element: <RequireVisitor />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
      {
        element: <RequireRole role="user" />,
        children: [
          {
            element: <AppShell />,
            children: [{ path: '/workspace', element: <WorkspacePage /> }],
          },
        ],
      },
      {
        element: <RequireRole role="admin" />,
        children: [
          {
            element: <AppShell />,
            children: [{ path: '/admin', element: <AdminPage /> }],
          },
        ],
      },
      { path: '*', element: <RedirectHome /> },
    ],
  },
]);
