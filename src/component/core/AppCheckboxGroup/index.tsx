import React, { useState } from 'react';
import {
  // Checkbox,
  FormControl,
  // FormControlLabel,
  FormGroup,
  FormLabel,
  FormHelperText,
  // Box,
  Typography,
} from '@mui/material';
import CustomCheckbox from '../CustomCheckbox';

export interface CheckboxOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  /** Options for checkboxes */
  options: CheckboxOption[];
  /** Selected values */
  value?: (string | number)[];
  /** Default selected values */
  defaultValue?: (string | number)[];
  /** Change handler */
  onChange?: (event: React.ChangeEvent<HTMLInputElement>, value: (string | number)[]) => void;
  /** Group label */
  label?: string;
  /** Direction of checkboxes */
  row?: boolean;
  /** Color variant */
  color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' | 'default';
  /** Size variant */
  size?: 'small' | 'medium' | 'large';
  /** Disabled state */
  disabled?: boolean;
  /** Error state */
  error?: boolean;
  /** Helper text */
  helperText?: string;
  /** Required state */
  required?: boolean;
}

const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
  options,
  value: controlledValue,
  defaultValue = [],
  onChange,
  label,
  row = false,
  color = 'primary',
  size = 'medium',
  disabled = false,
  error = false,
  helperText,
  required = false,
}) => {
  const [internalValue, setInternalValue] = useState<(string | number)[]>(defaultValue);
  
  // Use controlled or uncontrolled
  const selectedValues = controlledValue !== undefined ? controlledValue : internalValue;

  const handleChange = (optionValue: string | number) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { checked } = event.target;
    let newValue: (string | number)[];

    if (checked) {
      newValue = [...selectedValues, optionValue];
    } else {
      newValue = selectedValues.filter(v => v !== optionValue);
    }

    if (controlledValue === undefined) {
      setInternalValue(newValue);
    }

    if (onChange) {
      onChange(event, newValue);
    }
  };

  const isSelected = (optionValue: string | number) => {
    return selectedValues.includes(optionValue);
  };

  return (
    <FormControl
      component="fieldset"
      error={error}
      disabled={disabled}
      required={required}
      sx={{ width: '100%' }}
    >
      {label && (
        <FormLabel
          component="legend"
          sx={{
            mb: 1,
            fontWeight: 500,
            color: error ? 'error.main' : 'text.primary',
          }}
        >
          {label}
          {required && <span style={{ color: '#d32f2f', marginLeft: 4 }}>*</span>}
        </FormLabel>
      )}

      <FormGroup row={row}>
        {options.map((option) => (
          <CustomCheckbox
            key={option.value}
            label={option.label}
            value={option.value}
            checked={isSelected(option.value)}
            onChange={handleChange(option.value)}
            disabled={disabled || option.disabled}
            color={color}
            size={size}
            sx={{
              mr: row ? 2 : 0,
              mb: row ? 0 : 1,
            }}
          />
        ))}
      </FormGroup>

      {helperText && (
        <FormHelperText sx={{ mt: 1 }}>
          {helperText}
        </FormHelperText>
      )}

      {selectedValues.length > 0 && (
        <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
          Selected: {selectedValues.length} of {options.length}
        </Typography>
      )}
    </FormControl>
  );
};

export default CheckboxGroup;