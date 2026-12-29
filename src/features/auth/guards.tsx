import { Navigate, Outlet } from 'react-router';
import { useAppSelector } from '../../app/hooks';
import { FullPageLoader } from '../../components/FullPageLoader';
import { HOME_BY_ROLE, type Role } from '../../config/accounts';
import { selectSession, selectUser } from './authSlice';

const REFUSAL: Record<Role, string> = {
  user: 'Only dispatch managers can open /admin. This is your route.',
  admin: 'Only drivers can open /workspace. This is your dispatch console.',
};

/** Holds every route back until Firebase has said whether a session was restored. */
export function SessionGate() {
  const session = useAppSelector(selectSession);
  return session === 'checking' ? <FullPageLoader label="Checking your session" /> : <Outlet />;
}

/** Lets one role through. Others go to their own page, visitors to /login. */
export function RequireRole({ role }: { role: Role }) {
  const user = useAppSelector(selectUser);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return (
      <Navigate to={HOME_BY_ROLE[user.role]} replace state={{ notice: REFUSAL[user.role] }} />
    );
  }
  return <Outlet />;
}

/** Sends signed-in users past the login page. */
export function RequireVisitor() {
  const user = useAppSelector(selectUser);
  return user ? <Navigate to={HOME_BY_ROLE[user.role]} replace /> : <Outlet />;
}

/** "/" and unknown URLs. */
export function RedirectHome() {
  const user = useAppSelector(selectUser);
  return <Navigate to={user ? HOME_BY_ROLE[user.role] : '/login'} replace />;
}
