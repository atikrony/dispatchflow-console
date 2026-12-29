import LocalShipping from '@mui/icons-material/LocalShipping';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ADMIN_ACCOUNT, DRIVER_ACCOUNT } from '../../config/accounts';
import { isFirebaseConfigured } from '../../config/env';
import { signIn } from './authService';
import { validateCredentials, type CredentialErrors } from './validateCredentials';

const DEMO_ACCOUNTS = [
  { title: 'Admin: Dispatch Manager', account: ADMIN_ACCOUNT },
  { title: 'Normal User: Delivery Driver', account: DRIVER_ACCOUNT },
];

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // The fields are disabled while signing in, which drops focus. Put it back after a failure.
  useEffect(() => {
    if (signInError) passwordRef.current?.focus();
  }, [signInError]);

  const errors: CredentialErrors = showErrors ? validateCredentials(email, password) : {};

  const fillDemoCredentials = (account: { email: string; password: string }) => {
    setEmail(account.email);
    setPassword(account.password);
    setShowErrors(false);
    setSignInError(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    setSignInError(null);
    setShowErrors(true);

    const found = validateCredentials(email, password);
    if (found.email) return emailRef.current?.focus();
    if (found.password) return passwordRef.current?.focus();

    setIsSubmitting(true);
    try {
      // On success the session listener updates the store and the route guard redirects.
      await signIn(email, password);
    } catch (error) {
      setSignInError(error instanceof Error ? error.message : 'Sign-in failed. Try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      component="main"
      sx={{ display: 'grid', placeItems: 'center', minHeight: '100dvh', p: { xs: 2, sm: 3 } }}
    >
      <Paper elevation={2} sx={{ width: '100%', maxWidth: 440, overflow: 'hidden' }}>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: 'center', px: { xs: 2.5, sm: 4 }, py: 2, bgcolor: 'brand.main', color: '#fff' }}
        >
          <LocalShipping />
          <Typography variant="h1">DispatchFlow Console</Typography>
        </Stack>

        <Box sx={{ px: { xs: 2.5, sm: 4 }, py: 3.5 }}>
          <Stack component="form" noValidate spacing={2.5} onSubmit={(e) => void handleSubmit(e)}>
            <Typography variant="h2" sx={{ fontSize: '1.25rem' }}>
              Sign in
            </Typography>

            {!isFirebaseConfigured && (
              <Alert severity="warning">
                Firebase isn’t configured. Copy .env.example to .env, add your project keys and
                restart the dev server.
              </Alert>
            )}
            {signInError && <Alert severity="error">{signInError}</Alert>}

            <TextField
              label="Email"
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={Boolean(errors.email)}
              helperText={errors.email}
              disabled={isSubmitting}
              inputRef={emailRef}
              required
              fullWidth
            />
            <TextField
              label="Password"
              type={isPasswordVisible ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={Boolean(errors.password)}
              helperText={errors.password}
              disabled={isSubmitting}
              inputRef={passwordRef}
              required
              fullWidth
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                        onClick={() => setIsPasswordVisible((visible) => !visible)}
                        onMouseDown={(event) => event.preventDefault()}
                      >
                        {isPasswordVisible ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              loading={isSubmitting}
              disabled={!isFirebaseConfigured}
              fullWidth
            >
              Sign in
            </Button>
          </Stack>

          <Typography variant="subtitle2" component="h3" sx={{ mt: 3.5, mb: 1.25 }}>
            Fill Demo Credentials
          </Typography>
          <Grid container spacing={1.25}>
            {DEMO_ACCOUNTS.map(({ title, account }) => (
              <Grid key={account.email} size={{ xs: 12, sm: 6 }}>
                <Button
                  variant="outlined"
                  fullWidth
                  disabled={isSubmitting}
                  onClick={() => fillDemoCredentials(account)}
                  sx={{ display: 'block', px: 1.25, py: 1, textAlign: 'left' }}
                >
                  <Box component="span" sx={{ display: 'block', fontSize: '0.75rem' }}>
                    {title}
                  </Box>
                  <Typography
                    variant="caption"
                    component="span"
                    color="textSecondary"
                    noWrap
                    sx={{ display: 'block' }}
                  >
                    {account.email}
                  </Typography>
                </Button>
              </Grid>
            ))}
          </Grid>
          <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: 1.75 }}>
            Sessions are kept per tab. Open a second tab to run both roles side by side and watch
            changes sync.
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}
