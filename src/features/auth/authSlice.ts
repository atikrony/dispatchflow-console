import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Role } from '../../config/accounts';

export interface SessionUser {
  uid: string;
  email: string;
  role: Role;
}

interface AuthState {
  /** 'checking' until Firebase has reported whether a session was restored. */
  session: 'checking' | 'signedOut' | 'signedIn';
  user: SessionUser | null;
}

const initialState: AuthState = { session: 'checking', user: null };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionStarted(state, action: PayloadAction<SessionUser>) {
      state.session = 'signedIn';
      state.user = action.payload;
    },
    sessionEnded(state) {
      state.session = 'signedOut';
      state.user = null;
    },
  },
  selectors: {
    selectSession: (state) => state.session,
    selectUser: (state) => state.user,
  },
});

export const { sessionStarted, sessionEnded } = authSlice.actions;
export const { selectSession, selectUser } = authSlice.selectors;
export default authSlice.reducer;
