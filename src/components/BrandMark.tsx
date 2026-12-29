import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon';

/** A route leaving its yellow marker and turning towards the next stop. */
export function BrandMark(props: SvgIconProps) {
  return (
    <SvgIcon viewBox="0 0 32 32" aria-hidden sx={{ fontSize: 32 }} {...props}>
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path d="M10 23V14a4 4 0 0 1 4-4h7" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="10" cy="23" r="3.25" fill="#FFC91F" />
      <path d="M19 5.5 25.5 10 19 14.5z" />
    </SvgIcon>
  );
}
