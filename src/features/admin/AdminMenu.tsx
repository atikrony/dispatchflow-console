import MenuIcon from '@mui/icons-material/Menu';
import RestartAlt from '@mui/icons-material/RestartAlt';
import SwapHoriz from '@mui/icons-material/SwapHoriz';
import TableRows from '@mui/icons-material/TableRows';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useState } from 'react';
import { ResetDataDialog } from './ResetDataDialog';
import { BOARD_HEADING_ID, TABLE_HEADING_ID } from './sections';

/** The dispatch manager's main menu: jump to a section or start the demo over. */
export default function AdminMenu() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [isResetOpen, setIsResetOpen] = useState(false);

  const goTo = (headingId: string) => {
    setAnchor(null);
    document.getElementById(headingId)?.scrollIntoView();
  };

  return (
    <>
      <IconButton
        color="inherit"
        aria-label="Main menu"
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ ml: -1 }}
      >
        <MenuIcon fontSize="small" />
      </IconButton>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => goTo(BOARD_HEADING_ID)}>
          <ListItemIcon>
            <SwapHoriz fontSize="small" />
          </ListItemIcon>
          Dispatch board
        </MenuItem>
        <MenuItem onClick={() => goTo(TABLE_HEADING_ID)}>
          <ListItemIcon>
            <TableRows fontSize="small" />
          </ListItemIcon>
          Master shipment table
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            setIsResetOpen(true);
          }}
        >
          <ListItemIcon>
            <RestartAlt fontSize="small" />
          </ListItemIcon>
          Reset demo data
        </MenuItem>
      </Menu>
      <ResetDataDialog open={isResetOpen} onClose={() => setIsResetOpen(false)} />
    </>
  );
}
