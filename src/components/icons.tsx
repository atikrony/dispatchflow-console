import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon';

/** Thin outline icons for the driver's page, which Material Icons only has in heavier shapes. */
const outline = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function RoutePinsIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M18 1.5a4 4 0 0 0-4 4c0 2.8 4 6.7 4 6.7s4-3.9 4-6.7a4 4 0 0 0-4-4zm0 5.4a1.45 1.45 0 1 1 0-2.9 1.45 1.45 0 0 1 0 2.9zM5.5 11.2a4 4 0 0 0-4 4c0 2.8 4 6.7 4 6.7s4-3.9 4-6.7a4 4 0 0 0-4-4zm0 5.4a1.45 1.45 0 1 1 0-2.9 1.45 1.45 0 0 1 0 2.9z" />
      <path
        {...outline}
        strokeWidth={2.2}
        d="M14.5 10.6h-1a2.6 2.6 0 0 0 0 5.2h5a2.6 2.6 0 0 1 0 5.2H9"
      />
    </SvgIcon>
  );
}

export function FastTruckIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path
        {...outline}
        d="M4 5h10.5v12H9.6M5.4 17H4.2v-3M14.5 8.5h3.4c.5 0 .9.2 1.2.6l2.2 3c.2.3.3.6.3.9v4h-1.4M14.5 12.8h7M1.5 8.2h5M2.5 11.2h3.6M14.5 17h1.1"
      />
      <circle {...outline} cx="7.5" cy="17.6" r="2" />
      <circle {...outline} cx="17.8" cy="17.6" r="2" />
    </SvgIcon>
  );
}

export function CircleCheckIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <circle {...outline} cx="12" cy="12" r="9.6" />
      <path {...outline} d="m8.4 12.3 2.5 2.4 4.8-5" />
    </SvgIcon>
  );
}

export function BanknotesIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <rect {...outline} x="1.8" y="5" width="16.6" height="11" rx="1.6" />
      <circle {...outline} cx="10.1" cy="10.5" r="2.5" />
      <path {...outline} d="M4.6 8h.01M15.6 13h.01M21.8 8.4v9.2a1.6 1.6 0 0 1-1.6 1.6H5.4" />
    </SvgIcon>
  );
}
