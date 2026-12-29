import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import { clearRecords } from './recordStorage';

export function RouteError() {
  const handleReset = () => {
    clearRecords();
    window.location.reload();
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Alert severity="error">
        <AlertTitle>This page stopped working</AlertTitle>
        Your shipments are saved. Reload to continue where you left off. If the page stops again,
        reset the demo data to start from a fresh copy.
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mt: 2 }}>
          <Button color="inherit" variant="outlined" onClick={() => window.location.reload()}>
            Reload
          </Button>
          <Button color="inherit" onClick={handleReset}>
            Reset demo data
          </Button>
        </Stack>
      </Alert>
    </Container>
  );
}
