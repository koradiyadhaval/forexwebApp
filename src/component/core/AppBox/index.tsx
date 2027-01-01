import React,{ type SubmitEventHandler }  from 'react';
import { Box, type BoxProps, type SxProps,type Theme } from '@mui/material';
// import type { Theme } from '@mui/material/styles';
// import type { Theme } from '@emotion/react';

interface CustomBoxProps extends BoxProps {
  variant?: 'default' | 'elevated' | 'outlined' | 'filled' | 'danger';
  size?: 'small' | 'medium' | 'large';
  clickable?: boolean;
  hoverEffect?: boolean;
  customColor?: string;
  onSubmit?: SubmitEventHandler<Element> | undefined;
  noValidate?: boolean | undefined;
 
 
}

const AppBox: React.FC<CustomBoxProps> = ({
  children,
  variant = 'default',
  size = 'medium',
  clickable = false,
  hoverEffect = false,
  customColor,
  sx,
  ...props
}) => {
  const variantStyles: Record<string, SxProps<Theme>> = {
    default: {
      backgroundColor: '#fff',
      border: '1px solid #e0e0e0',
      borderRadius: 1,
    },
    elevated: {
      backgroundColor: '#fff',
      boxShadow: 3,
      borderRadius: 1,
    },
    outlined: {
      backgroundColor: 'transparent',
      border: '2px solid',
      borderColor: 'primary.main',
      borderRadius: 1,
    },
    filled: {
      backgroundColor: 'primary.main',
      color: 'primary.contrastText',
      borderRadius: 1,
    },
    danger: {
      backgroundColor: 'error.main',
      color: 'error.contrastText',
      borderRadius: 1,
    },
  };

  const sizeStyles: Record<string, SxProps<Theme>> = {
    small: { padding: 1, fontSize: '0.875rem' },
    medium: { padding: 2, fontSize: '1rem' },
    large: { padding: 3, fontSize: '1.125rem' },
  };

  const combinedSx = [
    variantStyles[variant],
    sizeStyles[size],
    clickable ? { cursor: 'pointer' } : undefined,
    hoverEffect
      ? {
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: 4,
          },
        }
      : undefined,
    customColor ? { backgroundColor: customColor } : undefined,
    sx,
  ].filter((item): item is SxProps<Theme> => Boolean(item)) as SxProps<Theme>;

  return (
    <Box
    onSubmit={props?.onSubmit}        
      sx={combinedSx}
      {...props}
    >
      {children}
    </Box>
  );
};

export default AppBox;