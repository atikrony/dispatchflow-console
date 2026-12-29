import Tooltip from '@mui/material/Tooltip';
import Typography, { type TypographyProps } from '@mui/material/Typography';
import { useRef, useState } from 'react';

interface TruncatedTextProps extends Omit<TypographyProps, 'children' | 'noWrap' | 'ref'> {
  children: string;
}

/** One line of text that ends in an ellipsis. The tooltip only opens when text is actually cut off. */
export function TruncatedText({ children, ...typographyProps }: TruncatedTextProps) {
  const textRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  const openWhenCutOff = () => {
    const element = textRef.current;
    setOpen(element !== null && element.scrollWidth > element.clientWidth);
  };

  return (
    <Tooltip
      title={children}
      describeChild
      open={open}
      onOpen={openWhenCutOff}
      onClose={() => setOpen(false)}
      placement="bottom-start"
    >
      <Typography variant="inherit" {...typographyProps} ref={textRef} noWrap>
        {children}
      </Typography>
    </Tooltip>
  );
}
