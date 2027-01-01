import React from 'react';
import { Paper, type PaperProps,  } from '@mui/material';

interface CustomPaperProps extends Omit<PaperProps, 'variant'> {
  variant?: 'default' | 'elevated' | 'outlined' | 'filled' | 'gradient' | 'glass';
  padding?: 'none' | 'small' | 'medium' | 'large' | 'xlarge';
  shadowIntensity?: 'none' | 'light' | 'medium' | 'heavy';
  clickable?: boolean;
  hoverable?: boolean;
  draggable?: boolean;
  title?: string;
  showCloseButton?: boolean;
  onClose?: () => void;
  rounded?: boolean;
}

export const AppPaper: React.FC<CustomPaperProps> = ({
  children,
  variant = 'default',
  padding = 'medium',
  shadowIntensity = 'light',
  elevation,
  clickable = false,
  hoverable = false,
  draggable = false,
  title,
  showCloseButton = false,
  onClose,
  rounded = true,
  sx,
  ...props
}) => {
  // ... implementation (same as above)
  
  return (
    <Paper
      elevation={elevation || { light: 1, medium: 4, heavy: 8, none: 0 }[shadowIntensity]}
      sx={{
        // ... styles
        ...sx,
      }}
      {...props}
    >
      {/* ... */}
    </Paper>
  );
};

// export default CustomPaper;