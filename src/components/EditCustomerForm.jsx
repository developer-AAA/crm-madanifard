import React, { useState, useEffect } from 'react';
import { TextField, Button, Box, Typography } from '@mui/material';
import { db } from '../db';

const EditCustomerForm = ({ customer, onCustomerUpdated, onCancelEdit }) => {
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone);
  const [address, setAddress] = useState(customer.address);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await db.customers.update(customer.id, { name, phone, address });
      console.log(`Customer ${name} updated with id ${customer.id}`);
      onCustomerUpdated();
    } catch (error) {
      console.error('Error updating customer:', error);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        ویرایش مشتری: {customer.name}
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
        ذخیره تغییرات
      </Button>
      <Button type="button" variant="outlined" onClick={onCancelEdit} sx={{ mt: 2 }}>
        لغو
      </Button>
    </Box>
  );
};

export default EditCustomerForm;
