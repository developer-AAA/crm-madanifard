import React, { useState } from 'react';
import { TextField, Button, Box, Typography } from '@mui/material';
import { db } from '../db';

const AddCustomerForm = ({ onCustomerAdded, onCancel }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const id = await db.customers.add({ name, phone, address });
      console.log(`Customer ${name} added with id ${id}`);
      onCustomerAdded();
      setName('');
      setPhone('');
      setAddress('');
    } catch (error) {
      console.error('Error adding customer:', error);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        افزودن مشتری جدید
      </Typography>
      <TextField
        label="نام مشتری"
        value={name}
        onChange={(e) => setName(e.target.value)}
        fullWidth
        margin="normal"
        required
      />
      <TextField
        label="شماره تماس"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        fullWidth
        margin="normal"
      />
      <TextField
        label="آدرس"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        fullWidth
        margin="normal"
      />
      <Button type="submit" variant="contained" color="primary" sx={{ mt: 2, mr: 1 }}>
        افزودن مشتری
      </Button>
      <Button type="button" variant="outlined" onClick={onCancel} sx={{ mt: 2 }}>
        بازگشت
      </Button>
    </Box>
  );
};

export default AddCustomerForm;
