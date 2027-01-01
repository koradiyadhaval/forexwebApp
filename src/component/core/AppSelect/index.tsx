import React, { useId } from 'react';
import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  type SelectProps,
} from '@mui/material';

export interface Option {
  value: string | number;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  color?: string;
  description?: string;
}

interface CustomSelectProps extends Omit<SelectProps, 'variant'> {
  label: string;
  options: Option[];
  variant?: 'outlined' | 'filled' | 'standard';
  customVariant?: 'default' | 'rounded' | 'filled' | 'bordered' | 'minimal';
  helperText?: string;
  chipColor?: 'primary' | 'secondary' | 'default' | 'error' | 'info' | 'success' | 'warning';
  withSearch?: boolean;
  searchPlaceholder?: string;
  multiple?: boolean;
  maxHeight?: number;
}
  

export const AppSelect: React.FC<CustomSelectProps> = (props) => {
  const labelId = useId();
  const {
    label,
    options,
    helperText,
    fullWidth,
    size,
    error,
    disabled,
    sx,
    ...rest
  } = props;

  return (
    <FormControl disabled={disabled} error={error} fullWidth={fullWidth} size={size} sx={sx}>
      <InputLabel id={labelId}>{label}</InputLabel>
      <Select {...(rest as SelectProps)} label={label} labelId={labelId}>
        {options.map((option) => (
          <MenuItem disabled={option.disabled} key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
};

// export default CustomSelect;
