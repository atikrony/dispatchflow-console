import InfoOutlined from '@mui/icons-material/InfoOutlined';
import Alert from '@mui/material/Alert';

/** One line that says what the page is for, in the colours of the signed-in role. */
export function PageBanner({ children }: { children: string }) {
  return (
    <Alert
      role="note"
      icon={<InfoOutlined fontSize="inherit" />}
      sx={{
        alignItems: 'center',
        minHeight: 40,
        px: 1.75,
        py: 0.5,
        fontSize: '0.75rem',
        bgcolor: 'banner.fill',
        color: 'banner.text',
        border: '1px solid',
        borderColor: 'banner.edge',
        '& .MuiAlert-icon': { color: 'banner.icon', fontSize: 17, py: 0, mr: 1.25 },
        '& .MuiAlert-message': { py: 0 },
      }}
    >
      {children}
    </Alert>
  );
}
