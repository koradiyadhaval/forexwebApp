import React from 'react';
import {
  Checkbox,
  FormControlLabel,
  // FormGroup,
  FormControl,
  // FormLabel,
  FormHelperText,
  Box,
  Typography,
  // useTheme,
 type SxProps,
  type Theme,
} from '@mui/material';

export interface CustomCheckboxProps {
  /** Label text */
  label?: string;
  /** Checked state */
  checked?: boolean;
  /** Default checked state */
  defaultChecked?: boolean;
  /** Change handler */
  onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
  /** Checkbox name */
  name?: string;
  /** Checkbox value */
  value?: string | number;
  /** Disabled state */
  disabled?: boolean;
  /** Required state */
  required?: boolean;
  /** Color variant */
  color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' | 'default';
  /** Size variant */
  size?: 'small' | 'medium' | 'large';
  /** Custom variant style */
  variant?: 'default' | 'rounded' | 'square' | 'pill' | 'custom';
  /** Icon for checked state */
  checkedIcon?: React.ReactNode;
  /** Icon for unchecked state */
  icon?: React.ReactNode;
  /** Indeterminate state */
  indeterminate?: boolean;
  /** Indeterminate icon */
  indeterminateIcon?: React.ReactNode;
  /** Helper text */
  helperText?: string;
  /** Error state */
  error?: boolean;
  /** Label placement */
  labelPlacement?: 'end' | 'start' | 'top' | 'bottom';
  /** Custom styles */
  sx?: SxProps<Theme>;
  /** Additional props */
  [key: string]: any;
}

const CustomCheckbox: React.FC<CustomCheckboxProps> = ({
  label,
  checked,
  defaultChecked,
  onChange,
  name,
  value,
  disabled = false,
  required = false,
  color = 'primary',
  size = 'medium',
  variant = 'default',
  checkedIcon,
  icon,
  indeterminate = false,
  indeterminateIcon,
  helperText,
  error = false,
  labelPlacement = 'end',
  sx,
  ...props
}) => {
  // const theme = useTheme();

  // Size mappings
  const sizeMap = {
    small: { fontSize: 20, padding: '4px' },
    medium: { fontSize: 24, padding: '8px' },
    large: { fontSize: 32, padding: '12px' },
  };

  // Variant styles
  const variantStyles = {
    default: {
      '& .MuiSvgIcon-root': {
        borderRadius: '4px',
      },
    },
    rounded: {
      '& .MuiSvgIcon-root': {
        borderRadius: '50%',
      },
    },
    square: {
      '& .MuiSvgIcon-root': {
        borderRadius: '0px',
      },
    },
    pill: {
      '& .MuiSvgIcon-root': {
        borderRadius: '20px',
      },
    },
    custom: {
      '& .MuiSvgIcon-root': {
        borderRadius: '8px',
        transition: 'all 0.3s ease',
      },
    },
  };

  return (
    <FormControl
      required={required}
      error={error}
      disabled={disabled}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        ...sx,
      }}
    >
      <FormControlLabel
        control={
          <Checkbox
            checked={checked}
            defaultChecked={defaultChecked}
            onChange={onChange}
            name={name}
            value={value}
            color={color}
            disabled={disabled}
            required={required}
            indeterminate={indeterminate}
            checkedIcon={checkedIcon}
            icon={icon}
            indeterminateIcon={indeterminateIcon}
            sx={{
              '& .MuiSvgIcon-root': {
                fontSize: sizeMap[size]?.fontSize || 24,
                transition: 'all 0.2s ease',
                ...(variant !== 'default' && variantStyles[variant]),
              },
              '&:hover': {
                backgroundColor: 'rgba(25, 118, 210, 0.04)',
              },
              ...(size === 'large' && {
                '& .MuiTouchRipple-root': {
                  borderRadius: '50%',
                },
              }),
              ...(disabled && {
                opacity: 0.6,
              }),
            }}
            {...props}
          />
        }
        label={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography
              variant="body2"
              sx={{
                fontSize: size === 'small' ? '0.875rem' : '1rem',
                fontWeight: error ? 500 : 400,
                color: error ? 'error.main' : 'text.primary',
              }}
            >
              {label}
            </Typography>
            {required && !disabled && (
              <Typography
                component="span"
                sx={{
                  color: error ? 'error.main' : 'error.main',
                  fontSize: '1.2rem',
                  ml: 0.5,
                }}
              >
                *
              </Typography>
            )}
          </Box>
        }
        labelPlacement={labelPlacement}
        disabled={disabled}
        sx={{
          margin: 0,
          '& .MuiFormControlLabel-label': {
            fontSize: size === 'small' ? '0.875rem' : '1rem',
          },
        }}
      />
      
      {helperText && (
        <FormHelperText
          sx={{
            ml: size === 'large' ? 3 : 2,
            mt: 0.5,
            color: error ? 'error.main' : 'text.secondary',
          }}
        >
          {helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
};

export default CustomCheckbox;