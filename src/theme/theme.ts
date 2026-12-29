import { createTheme } from '@mui/material/styles';
import type { Role } from '../config/accounts';

/**
 * Colours come from road signs: motorway blue for dispatch, primary-route green for
 * drivers, and the yellow that route numbers are printed in.
 */
export const SIGN_BLUE = '#0A4C95';
export const SIGN_GREEN = '#006547';
const ROUTE_YELLOW = '#FFC91F';

interface SignPalette {
  panel: string;
  marker: string;
  onMarker: string;
}

declare module '@mui/material/styles' {
  interface Palette {
    sign: SignPalette;
  }
  interface PaletteOptions {
    sign?: SignPalette;
  }
}

const UI_FONT = '"Barlow", "Segoe UI", "Helvetica Neue", Arial, sans-serif';
const SIGN_FONT = '"Barlow Semi Condensed", "Barlow", "Segoe UI", Arial, sans-serif';

function buildTheme(panel: string, primary: { light: string; dark: string }) {
  const sign: SignPalette = { panel, marker: ROUTE_YELLOW, onMarker: '#1D1A05' };

  return createTheme({
    cssVariables: { colorSchemeSelector: 'data-color-scheme' },
    colorSchemes: {
      light: {
        palette: {
          sign,
          primary: { main: primary.light },
          success: { main: '#1B7340' },
          error: { main: '#B4261C' },
          warning: { main: '#8A5300' },
          info: { main: '#0B62A8' },
          background: { default: '#EDF0F2', paper: '#FFFFFF' },
          text: { primary: '#1C2529', secondary: '#4E5C63' },
          divider: '#D2D9DD',
        },
      },
      dark: {
        palette: {
          sign,
          primary: { main: primary.dark },
          success: { main: '#6CCB91' },
          error: { main: '#F2897F' },
          warning: { main: '#F0B45B' },
          info: { main: '#7FC0F5' },
          background: { default: '#12181B', paper: '#1B2327' },
          text: { primary: '#E8EDEF', secondary: '#A5B2B8' },
          divider: '#344046',
        },
      },
    },
    shape: { borderRadius: 6 },
    typography: {
      fontFamily: UI_FONT,
      h1: { fontFamily: SIGN_FONT, fontSize: '1.75rem', fontWeight: 600, lineHeight: 1.2 },
      h2: { fontFamily: SIGN_FONT, fontSize: '1.3125rem', fontWeight: 600, lineHeight: 1.25 },
      h3: { fontFamily: SIGN_FONT, fontSize: '1.0625rem', fontWeight: 600, lineHeight: 1.3 },
      subtitle2: { fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.4 },
      body1: { fontSize: '1rem', lineHeight: 1.5 },
      body2: { fontSize: '0.9063rem', lineHeight: 1.45 },
      caption: { fontSize: '0.8125rem', lineHeight: 1.4 },
      button: { fontWeight: 600, textTransform: 'none' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { minHeight: '100dvh', fontVariantNumeric: 'tabular-nums' },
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
        styleOverrides: { root: { borderRadius: 4, fontWeight: 600 } },
      },
      MuiTooltip: {
        defaultProps: { arrow: true, enterTouchDelay: 200 },
        styleOverrides: { tooltip: { fontSize: '0.8125rem', fontWeight: 500, lineHeight: 1.45 } },
      },
      MuiTableCell: {
        styleOverrides: {
          root: ({ theme }) => ({
            fontFamily: SIGN_FONT,
            fontSize: '0.9375rem',
            borderBottomColor: (theme.vars ?? theme).palette.divider,
          }),
          head: { fontWeight: 600 },
        },
      },
      MuiDialogTitle: {
        styleOverrides: { root: { fontFamily: SIGN_FONT, fontSize: '1.3125rem' } },
      },
    },
  });
}

const dispatchTheme = buildTheme(SIGN_BLUE, { light: SIGN_BLUE, dark: '#8ABBF2' });
const driverTheme = buildTheme(SIGN_GREEN, { light: SIGN_GREEN, dark: '#62CBA2' });

export const themeForRole = (role: Role | undefined) =>
  role === 'user' ? driverTheme : dispatchTheme;
