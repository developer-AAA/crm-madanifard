import React, { useState } from 'react';
import { List, ListItem, ListItemText, Typography, Box, Button, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { format } from 'date-fns-jalali';
import { styled } from '@mui/material/styles';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const OrderList = ({ customer, onBackToList, onAddOrderClick, onDeleteCustomer }) => {
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'paid', 'unpaid', 'partial'

  const allOrders = useLiveQuery(
    () => db.orders.where('customerId').equals(customer.id).sortBy('paymentDate'), // Sort by paymentDate
    [customer.id]
  );

  const onDeleteOrder = async (orderId) => {
    if (window.confirm('آیا از حذف این سفارش اطمینان دارید؟')) {
      await db.orders.delete(orderId);
    }
  };

  const orders = allOrders ? allOrders.filter(order => {
    if (filterStatus === 'all') return true;
    return order.paymentStatus === filterStatus;
  }) : [];

  const formatJalaliDate = (date) => {
    return date ? format(date, 'yyyy/MM/dd HH:mm') : 'نامشخص';
  };

  // Function to build a hierarchical structure for chained orders and calculate cumulative amounts
  const buildOrderTree = (allOrders) => {
    const orderMap = new Map(allOrders.map(order => [order.id, { ...order, children: [], cumulativeAmountPaid: 0, remainingBalance: 0 }]));
    const rootOrders = [];

    // First pass: establish parent-child relationships and identify root orders
    orderMap.forEach(order => {
      if (order.parentId && orderMap.has(order.parentId)) {
        orderMap.get(order.parentId).children.push(order);
      } else {
        rootOrders.push(order);
      }
    });

    // Sort root orders and their children by paymentDate
    const sortOrders = (a, b) => new Date(a.paymentDate) - new Date(b.paymentDate);
    rootOrders.sort(sortOrders);
    rootOrders.forEach(order => order.children.sort(sortOrders));

    // Second pass: calculate cumulative amounts
    const calculateCumulative = (order, parentCumulativePaid = 0, rootWholeCost = 0) => {
      order.cumulativeAmountPaid = Math.round(parentCumulativePaid + Math.round(parseFloat(order.amountPaid) || 0));
      order.remainingBalance = Math.round(rootWholeCost - order.cumulativeAmountPaid);

      order.children.forEach(child => {
        calculateCumulative(child, order.cumulativeAmountPaid, rootWholeCost);
      });
    };

    rootOrders.forEach(rootOrder => {
      calculateCumulative(rootOrder, 0, Math.round(parseFloat(rootOrder.wholeCost) || 0)); // Start cumulative calculation from 0 for root orders
    });

    return rootOrders;
  };

  const orderedAndChainedOrders = buildOrderTree(orders || []);

  const getPaymentStatusStyles = (status) => {
    switch (status) {
      case 'paid':
        return { backgroundColor: '#e8f5e9', color: '#2e7d32' }; // Light green
      case 'unpaid':
        return { backgroundColor: '#ffebee', color: '#d32f2f' }; // Light red
      case 'partial':
        return { backgroundColor: '#fffde7', color: '#fbc02d' }; // Light yellow
      default:
        return {};
    }
  };

  const StatusBox = styled(Box)(({ theme, status }) => ({
    padding: theme.spacing(0.5, 1),
    borderRadius: theme.shape.borderRadius,
    display: 'inline-block',
    ...getPaymentStatusStyles(status),
  }));

  return (
    <Box sx={{ mt: 3 }}>
      <Button variant="outlined" onClick={onBackToList} sx={{ mb: 2 }}>
        بازگشت به لیست مشتریان
      </Button>
      <Typography variant="h6" gutterBottom>
        سفارشات مشتری: {customer.name}
      </Typography>
      <Button variant="contained" color="primary" onClick={() => onAddOrderClick(null, false)} sx={{ mb: 2, mr: 2 }}>
        افزودن سفارش جدید
      </Button>
      <Button variant="contained" color="error" onClick={() => onDeleteCustomer(customer.id)} sx={{ mb: 2 }}>
        حذف مشتری
      </Button>

      <FormControl fullWidth margin="normal" sx={{ mb: 2 }}>
        <InputLabel id="order-status-filter-label">فیلتر وضعیت پرداخت</InputLabel>
        <Select
          labelId="order-status-filter-label"
          value={filterStatus}
          label="فیلتر وضعیت پرداخت"
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <MenuItem value="all">همه</MenuItem>
          <MenuItem value="paid">پرداخت شده</MenuItem>
          <MenuItem value="unpaid">پرداخت نشده</MenuItem>
          <MenuItem value="partial">پرداخت جزئی</MenuItem>
        </Select>
      </FormControl>

      {orderedAndChainedOrders && orderedAndChainedOrders.length > 0 ? (
        <List>
          {orderedAndChainedOrders.map((order) => (
            <React.Fragment key={order.id}>
              <OrderListItem
                order={order}
                onAddOrderClick={onAddOrderClick}
                onDeleteOrder={onDeleteOrder}
                formatJalaliDate={formatJalaliDate}
                StatusBox={StatusBox}
                depth={0}
              />
              {order.children.map(childOrder => (
                <OrderListItem
                  key={childOrder.id}
                  order={childOrder}
                  onAddOrderClick={onAddOrderClick}
                  onDeleteOrder={onDeleteOrder}
                  formatJalaliDate={formatJalaliDate}
                  StatusBox={StatusBox}
                  depth={1}
                />
              ))}
            </React.Fragment>
          ))}
        </List>
      ) : (
        <Typography>هنوز سفارشی برای این مشتری ثبت نشده است.</Typography>
      )}
    </Box>
  );
};

const OrderListItem = ({ order, onAddOrderClick, onDeleteOrder, formatJalaliDate, StatusBox, depth }) => {
  return (
    <ListItem
      key={order.id}
      divider
      secondaryAction={
        <Box>
          <Button
            edge="end"
            aria-label="copy-order"
            onClick={() => onAddOrderClick(order, false, false, true)} // Pass order to copy, not editing, not continuing, isCopying
            sx={{ mr: 1 }}
          >
            کپی
          </Button>
          <Button edge="end" aria-label="edit" onClick={() => onAddOrderClick(order, true)} sx={{ mr: 1 }}>
            ویرایش
          </Button>
          <Button edge="end" aria-label="delete" onClick={() => onDeleteOrder(order.id)} color="error">
            حذف
          </Button>
        </Box>
      }
      sx={{ pl: depth * 4 }} // Indent based on depth for visual chaining
    >
      <ListItemText
        primary={
          <Box display="flex" alignItems="center">
            {order.parentId && <ArrowForwardIcon sx={{ mr: 1, color: 'text.secondary' }} />}
            {`توضیحات: ${order.description}`}
          </Box>
        }
        secondary={
          <>
            <Typography component="span" variant="body2" color="text.primary">
              قیمت هر کیلو: {order.pricePerKilo}
            </Typography>
            <br />
            <Typography component="span" variant="body2" color="text.primary">
              تعداد کیلو: {order.quantityKilos}
            </Typography>
            <br />
            <Typography component="span" variant="body2" color="text.primary">
              کل هزینه: {parseInt(order.wholeCost)}
            </Typography>
            <br />
            <Typography component="span" variant="body2" color="text.primary">
              مبلغ پرداخت شده: {order.amountPaid}
            </Typography>
            <br />
            <Typography component="span" variant="body2" color="text.primary">
              مانده پرداخت: {parseInt(order.remainingBalance)}
            </Typography>
            <br />
            <Typography component="div" variant="body2" color="text.primary" sx={{ display: 'flex', alignItems: 'center' }}>
              وضعیت پرداخت:{' '}
              <StatusBox status={order.paymentStatus} sx={{ ml: 1 }}>
                {order.paymentStatus === 'paid' ? 'پرداخت شده' : order.paymentStatus === 'unpaid' ? 'پرداخت نشده' : 'پرداخت جزئی'}
              </StatusBox>
            </Typography>
            <br />
            <Typography component="span" variant="body2" color="text.primary">
              تاریخ پرداخت مشتری: {formatJalaliDate(order.paymentDate)}
            </Typography>
            <br />
            <Typography component="span" variant="body2" color="text.primary">
              تاریخ تحویل: {formatJalaliDate(order.deliveryDate)}
            </Typography>
          </>
        }
        onClick={() => onAddOrderClick(order, false)} // View order details
      />
    </ListItem>
  );
};

export default OrderList;
