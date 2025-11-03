import React, { useState, useEffect } from 'react';
import { TextField, Button, Box, Typography, MenuItem, Select, InputLabel, FormControl } from '@mui/material';
import JalaliDatePicker from './JalaliDatePicker';
import { db } from '../db';

const AddOrderForm = ({ customerId, onOrderAdded, onCancel, orderToCopy = null }) => {
  const [description, setDescription] = useState(orderToCopy ? orderToCopy.description : '');
  const [pricePerKilo, setPricePerKilo] = useState(orderToCopy ? orderToCopy.pricePerKilo : '');
  const [quantityKilos, setQuantityKilos] = useState(orderToCopy ? orderToCopy.quantityKilos : '');
  const [wholeCost, setWholeCost] = useState(orderToCopy ? Math.round(orderToCopy.wholeCost) : '');
  const [amountPaid, setAmountPaid] = useState(orderToCopy ? Math.round(orderToCopy.amountPaid) : '');
  const [paymentStatus, setPaymentStatus] = useState('unpaid'); // A copied order starts as unpaid
  const [paymentDate, setPaymentDate] = useState(null);
  const [deliveryDate, setDeliveryDate] = useState(orderToCopy ? orderToCopy.deliveryDate : null);
  const [isWholeCostManuallySet, setIsWholeCostManuallySet] = useState(false); // New state to track manual edits

  const remainingCost = (parseFloat(wholeCost) || 0) - (parseFloat(amountPaid) || 0);

  useEffect(() => {
    const calculatedWholeCost = (parseFloat(pricePerKilo) || 0) * (parseFloat(quantityKilos) || 0);
    if (!isWholeCostManuallySet) { // Only auto-update if not manually set
      setWholeCost(Math.round(calculatedWholeCost));
    }
  }, [pricePerKilo, quantityKilos, isWholeCostManuallySet]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const id = await db.orders.add({
        customerId,
        description,
        pricePerKilo: parseFloat(pricePerKilo) || 0,
        quantityKilos: parseFloat(quantityKilos) || 0,
        wholeCost: Math.round(parseFloat(wholeCost) || 0),
        amountPaid: Math.round(parseFloat(amountPaid) || 0),
        paymentStatus,
        paymentDate,
        deliveryDate,
      });

      console.log(`Order added with id ${id} for customer ${customerId}`);
      onOrderAdded();
      // Clear form fields after submission for a new order
      setDescription('');
      setPricePerKilo('');
      setQuantityKilos('');
      setWholeCost('');
      setAmountPaid('');
      setPaymentStatus('unpaid');
      setPaymentDate(null);
      setDeliveryDate(null);
      setIsWholeCostManuallySet(false); // Reset manual edit flag
    } catch (error) {
      console.error('Error adding order:', error);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        افزودن سفارش جدید
      </Typography>
      <TextField
        label="توضیحات جنس فروخته شده"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        fullWidth
        margin="normal"
        required
      />
      <TextField
        label="قیمت هر کیلو"
        type="number"
        value={pricePerKilo}
        onChange={(e) => setPricePerKilo(e.target.value)}
        fullWidth
        margin="normal"
      />
      <TextField
        label="تعداد کیلو"
        type="number"
        value={quantityKilos}
        onChange={(e) => setQuantityKilos(e.target.value)}
        fullWidth
        margin="normal"
      />
      <TextField
        label="کل هزینه"
        type="number"
        value={wholeCost}
        onChange={(e) => {
          const newValue = e.target.value;
          setWholeCost(newValue);
          if (newValue === '' || parseFloat(newValue) === 0) {
            setIsWholeCostManuallySet(false);
          } else {
            setIsWholeCostManuallySet(true);
          }
        }}
        fullWidth
        margin="normal"
      />
      <TextField
        label="مبلغ پرداخت شده"
        type="number"
        value={amountPaid}
        onChange={(e) => setAmountPaid(e.target.value)}
        fullWidth
        margin="normal"
      />
      <TextField
        label="مانده پرداخت"
        type="number"
        value={Math.round(remainingCost)}
        fullWidth
        margin="normal"
        InputProps={{
          readOnly: true,
          style: { backgroundColor: '#ffebee', color: '#d32f2f' }, // Light red background for remaining cost
        }}
      />
      <FormControl fullWidth margin="normal">
        <InputLabel>وضعیت پرداخت</InputLabel>
        <Select
          value={paymentStatus}
          label="وضعیت پرداخت"
          onChange={(e) => setPaymentStatus(e.target.value)}
        >
          <MenuItem value="paid">پرداخت شده</MenuItem>
          <MenuItem value="unpaid">پرداخت نشده</MenuItem>
          <MenuItem value="partial">پرداخت جزئی</MenuItem>
        </Select>
      </FormControl>
      <JalaliDatePicker
        label="تاریخ پرداخت مشتری"
        value={paymentDate}
        onChange={setPaymentDate}
      />
      <JalaliDatePicker
        label="تاریخ تحویل جنس به مشتری"
        value={deliveryDate}
        onChange={setDeliveryDate}
      />
      <Button type="submit" variant="contained" color="primary" sx={{ mt: 2, mr: 1 }}>
        افزودن سفارش
      </Button>
      <Button type="button" variant="outlined" onClick={onCancel} sx={{ mt: 2 }}>
        بازگشت
      </Button>
    </Box>
  );
};

export default AddOrderForm;
