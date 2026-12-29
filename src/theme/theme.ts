import { createTheme } from '@mui/material/styles';
import type { Role } from '../config/accounts';

/** One hue at the strengths the app uses it: card background, chip background, edge and text. */
interface Tint {
  surface: string;
  fill: string;
  edge: string;
  text: string;
}

type Tints = Record<'blue' | 'green' | 'amber' | 'red', Tint>;

/** The notice at the top of each role's page. */
interface Banner {
  fill: string;
  edge: string;
  text: string;
  icon: string;
}

declare module '@mui/material/styles' {
  interface Palette {
    /** App bar and stop numbers. The same in light and dark mode. */
    brand: { main: string };
    banner: Banner;
    tint: Tints;
  }
  interface PaletteOptions {
    brand?: { main: string };
    banner?: Banner;
    tint?: Tints;
  }
}

const LIGHT_TINTS: Tints = {
  blue: { surface: '#E3F2FD', fill: '#DBEAFE', edge: '#1976D2', text: '#1D4ED8' },
  green: { surface: '#F0FBF3', fill: '#D5F5DE', edge: '#4DB47C', text: '#12713A' },
  amber: { surface: '#FFF6DC', fill: '#FFF3C4', edge: '#E5B94E', text: '#8A5A00' },
  red: { surface: '#FEF3F2', fill: '#FDE7E6', edge: '#E57368', text: '#C62828' },
};

const DARK_TINTS: Tints = {
  blue: { surface: '#14283B', fill: '#1B3A57', edge: '#64B5F6', text: '#9CCBFA' },
  green: { surface: '#15281D', fill: '#1C4029', edge: '#4DB47C', text: '#86DBA5' },
  amber: { surface: '#2C2413', fill: '#473814', edge: '#C99A33', text: '#F6CF7A' },
  red: { surface: '#301A19', fill: '#4C2322', edge: '#D9695F', text: '#F6A8A0' },
};

interface RoleLook {
  font: string;
  brand: string;
  primary: { light: string; dark: string };
  banner: { light: Banner; dark: Banner };
  radius: number;
  headingWeight: number;
  tracking: string;
  success: string;
  error: string;
}

function buildTheme(look: RoleLook) {
  const brand = { main: look.brand };

  return createTheme({
    cssVariables: { colorSchemeSelector: 'data-color-scheme' },
    colorSchemes: {
      light: {
        palette: {
          brand,
          banner: look.banner.light,
          tint: LIGHT_TINTS,
          primary: { main: look.primary.light },
          success: { main: look.success, contrastText: '#FFFFFF' },
          error: { main: look.error },
          background: { default: '#FAFAFA', paper: '#FFFFFF' },
          divider: '#E4E7EA',
          // Grey chips take their fill from this colour.
          action: { selected: '#E3E3E3' },
        },
      },
      dark: {
        palette: {
          brand,
          banner: look.banner.dark,
          tint: DARK_TINTS,
          primary: { main: look.primary.dark },
          success: { main: '#2E9E5B', contrastText: '#FFFFFF' },
          error: { main: '#F28B82' },
          background: { default: '#121416', paper: '#1C1F22' },
          divider: '#34393E',
        },
      },
    },
    shape: { borderRadius: look.radius },
    typography: {
      fontFamily: look.font,
      h1: { fontSize: '1.0625rem', fontWeight: look.headingWeight, lineHeight: 1.35 },
      h2: { fontSize: '1.0625rem', fontWeight: look.headingWeight, lineHeight: 1.4 },
      h3: { fontSize: '1.0625rem', fontWeight: look.headingWeight, lineHeight: 1.4 },
      subtitle2: { fontSize: '0.8625rem', fontWeight: look.headingWeight, lineHeight: 1.45 },
      body1: { fontSize: '0.875rem', lineHeight: 1.5 },
      body2: { fontSize: '0.75rem', lineHeight: 1.5 },
      caption: { fontSize: '0.75rem', lineHeight: 1.4 },
      button: {
        fontSize: '0.75rem',
        fontWeight: 500,
        letterSpacing: look.tracking,
        lineHeight: 1.5,
        textTransform: 'none',
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { minHeight: '100dvh', letterSpacing: look.tracking },
          '#root': { minHeight: '100dvh' },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animationDuration: '0.01ms !important',
              transitionDuration: '0.01ms !important',
              scrollBehavior: 'auto !important',
            },
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0 } },
      },
      MuiButtonBase: {
        styleOverrides: {
          root: {
            '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: 2 },
          },
        },
      },
      MuiChip: {
        styleOverrides: { sizeSmall: { height: 23, fontSize: '0.6875rem' } },
      },
      MuiPaper: {
        // Dark mode normally lightens raised surfaces, which would no longer match pinned cells.
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiInputBase: {
        styleOverrides: {
          input: {
            '&::placeholder': { opacity: 0.65 },
            // Below 16px, iOS zooms the page in when a field gets focus.
            '&:is(input, textarea)': { '@media (pointer: coarse)': { fontSize: '1rem' } },
          },
        },
      },
      MuiTooltip: {
        defaultProps: { arrow: true, enterTouchDelay: 200 },
        styleOverrides: { tooltip: { fontSize: '0.75rem', lineHeight: 1.45 } },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: ({ theme }) => {
            const { action } = (theme.vars ?? theme).palette;
            return {
              fontSize: '0.75rem',
              // The highlighted row is the focus mark in a menu, so it needs no outline.
              '&.MuiMenuItem-root.Mui-focusVisible': { outline: 'none' },
              '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: action.hover },
              '&.Mui-selected.Mui-focusVisible': { backgroundColor: action.focus },
            };
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: ({ theme }) => ({
            fontSize: '0.75rem',
            borderBottomColor: (theme.vars ?? theme).palette.divider,
          }),
          head: { fontWeight: look.headingWeight },
        },
      },
      MuiDialogTitle: {
        styleOverrides: { root: { fontSize: '0.875rem', fontWeight: look.headingWeight } },
      },
    },
  });
}

const dispatchTheme = buildTheme({
  font: '"Roboto", "Helvetica Neue", Arial, sans-serif',
  brand: '#1976D2',
  primary: { light: '#1976D2', dark: '#90CAF9' },
  banner: {
    light: { fill: '#FFF3E0', edge: '#FFF3E0', text: '#5F4100', icon: '#B7791F' },
    dark: { fill: '#2E2513', edge: '#2E2513', text: '#F3D9A4', icon: '#E3B04B' },
  },
  radius: 4,
  headingWeight: 500,
  tracking: '0',
  success: '#2E7D32',
  error: '#D32F2F',
});

const driverTheme = buildTheme({
  font: '"Inter", "Segoe UI", Arial, sans-serif',
  brand: '#0F766E',
  primary: { light: '#0F766E', dark: '#5EC9BE' },
  banner: {
    light: { fill: '#F0F5FE', edge: '#BFD6EE', text: '#1E4A8C', icon: '#1E63B5' },
    dark: { fill: '#16243A', edge: '#2B4A70', text: '#B5D2F8', icon: '#7FB2F0' },
  },
  radius: 8,
  headingWeight: 600,
  tracking: '-0.011em',
  success: '#16A34A',
  error: '#DC2626',
});

export const themeForRole = (role: Role | undefined) =>
  role === 'user' ? driverTheme : dispatchTheme;
