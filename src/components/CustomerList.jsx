import React, { useState } from 'react';
import { List, ListItem, ListItemText, Typography, Box, Button, TextField } from '@mui/material';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';

const CustomerList = ({ onSelectCustomer, onAddCustomerClick, onDeleteCustomer }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const customers = useLiveQuery(
    () => {
      let query = db.customers;
      if (searchTerm) {
        query = query.filter(customer =>
          customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          customer.phone.includes(searchTerm)
        );
      }
      return query.toArray();
    },
    [searchTerm]
  );

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        مشتریان
      </Typography>
      <Button variant="contained" color="primary" onClick={onAddCustomerClick} sx={{ mb: 2 }}>
        افزودن مشتری جدید
      </Button>
      <TextField
        label="جستجوی مشتری"
        variant="outlined"
        fullWidth
        margin="normal"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 2 }}
      />
      {customers && customers.length > 0 ? (
        <List>
          {customers.map((customer) => (
            <ListItem
              key={customer.id}
              secondaryAction={
                <Box>
                  <Button edge="end" aria-label="edit" onClick={() => onSelectCustomer(customer, true)} sx={{ mr: 1 }}>
                    ویرایش
                  </Button>
                  <Button edge="end" aria-label="delete" onClick={() => onDeleteCustomer(customer.id)} color="error">
                    حذف
                  </Button>
                </Box>
              }
            >
              <ListItemText primary={customer.name} secondary={customer.phone} onClick={() => onSelectCustomer(customer, false)} />
            </ListItem>
          ))}
        </List>
      ) : (
        <Typography>هنوز مشتری‌ای اضافه نشده است.</Typography>
      )}
    </Box>
  );
};

export default CustomerList;
