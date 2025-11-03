import React, { useState, useEffect } from 'react';
import { format, parse, isValid } from 'date-fns-jalali';
import { Button, TextField, InputAdornment } from '@mui/material';
import DateRangeIcon from '@mui/icons-material/DateRange';

const JalaliDatePicker = ({ label, value, onChange }) => {
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    if (value) {
      setInputValue(format(value, 'yyyy/MM/dd HH:mm'));
    } else {
      setInputValue('');
    }
  }, [value]);

  const handleInputChange = (event) => {
    const text = event.target.value;
    setInputValue(text);
    // Try parsing with time first, then without if it fails
    let parsedDate = parse(text, 'yyyy/MM/dd HH:mm', new Date());
    if (!isValid(parsedDate)) {
      parsedDate = parse(text, 'yyyy/MM/dd', new Date());
    }

    if (isValid(parsedDate)) {
      onChange(parsedDate);
    } else {
      onChange(null);
    }
  };

  const handleSetCurrentDate = () => {
    const currentDate = new Date();
    setInputValue(format(currentDate, 'yyyy/MM/dd HH:mm'));
    onChange(currentDate);
  };

  return (
    <TextField
      label={label}
      value={inputValue}
      onChange={handleInputChange}
      fullWidth
      margin="normal"
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <Button onClick={handleSetCurrentDate} startIcon={<DateRangeIcon />}>
              امروز
            </Button>
          </InputAdornment>
        ),
      }}
    />
  );
};

export default JalaliDatePicker;
