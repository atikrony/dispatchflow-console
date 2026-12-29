import AccountCircleOutlined from '@mui/icons-material/AccountCircleOutlined';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useColorScheme } from '@mui/material/styles';
import { useState } from 'react';

/** The signed-in email. It opens a menu with the light and dark mode switch. */
export function AccountMenu({ email }: { email: string }) {
  const { colorScheme, setMode } = useColorScheme();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const isDark = colorScheme === 'dark';
  const ModeIcon = isDark ? LightModeOutlined : DarkModeOutlined;

  const switchMode = () => {
    setMode(isDark ? 'light' : 'dark');
    setAnchor(null);
  };

  return (
    <>
      <Button
        color="inherit"
        aria-label={`Account options for ${email}`}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ fontWeight: 400, minWidth: 0, px: 1 }}
      >
        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
          {email}
        </Box>
        <AccountCircleOutlined sx={{ display: { md: 'none' } }} />
      </Button>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        <MenuItem onClick={switchMode}>
          <ListItemIcon>
            <ModeIcon fontSize="small" />
          </ListItemIcon>
          {isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        </MenuItem>
      </Menu>
    </>
  );
}
