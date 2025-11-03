import { useState } from 'react';
import { Container, Typography, Box } from '@mui/material';
import CustomerList from '../components/CustomerList';
import AddCustomerForm from '../components/AddCustomerForm';
import OrderList from '../components/OrderList';
import AddOrderForm from '../components/AddOrderForm';
import EditCustomerForm from '../components/EditCustomerForm';
import EditOrderForm from '../components/EditOrderForm';
import { db } from '../db'; // Import db for delete operations

const HomePage = () => {
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const handleDeleteCustomer = async (customerId) => {
    if (window.confirm('آیا از حذف این مشتری و تمام سفارشات او اطمینان دارید؟')) {
      await db.customers.delete(customerId);
      await db.orders.where('customerId').equals(customerId).delete();
      setSelectedCustomer(null); // Go back to customer list after deletion
    }
  };
  const [showAddCustomerForm, setShowAddCustomerForm] = useState(false);
  const [showAddOrderForm, setShowAddOrderForm] = useState(false);
  const [showEditCustomerForm, setShowEditCustomerForm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showEditOrderForm, setShowEditOrderForm] = useState(false);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [isCopyingOrder, setIsCopyingOrder] = useState(false); // New state for copying orders

  const handleSelectCustomer = (customer, isEditing = false) => {
    setSelectedCustomer(customer);
    setShowAddCustomerForm(false);
    setShowAddOrderForm(false);
    setShowEditCustomerForm(isEditing);
    setSelectedOrder(null);
    setShowEditOrderForm(false);
    setShowOrderDetails(false);
    setIsCopyingOrder(false); // Reset when selecting a customer
  };

  const handleBackToList = () => {
    setSelectedCustomer(null);
    setShowAddCustomerForm(false);
    setShowAddOrderForm(false);
    setShowEditCustomerForm(false);
    setSelectedOrder(null);
    setShowEditOrderForm(false);
    setShowOrderDetails(false);
    setIsCopyingOrder(false); // Reset when going back to customer list
  };

  const handleAddCustomerClick = () => {
    setShowAddCustomerForm(true);
    setSelectedCustomer(null);
    setShowAddOrderForm(false);
    setShowEditOrderForm(false);
    setSelectedOrder(null);
    setShowEditOrderForm(false);
    setShowOrderDetails(false);
    setIsCopyingOrder(false); // Reset when adding a new customer
  };

  const handleCustomerAdded = () => {
    setShowAddCustomerForm(false);
    // Optionally refresh customer list or navigate
  };

  const handleCustomerUpdated = () => {
    setShowEditCustomerForm(false);
    setSelectedCustomer(null); // Go back to customer list after update
  };

  const handleCancelEditCustomer = () => {
    setShowEditCustomerForm(false);
    setSelectedCustomer(null); // Go back to customer list
  };

  const handleAddOrderClick = (order = null, isEditing = false, isContinuing = false, isCopying = false) => {
    setSelectedOrder(order);
    setShowAddOrderForm(!isEditing && !isContinuing && !order || isCopying); // Show add form if not editing, not continuing, no order, or copying
    setShowEditOrderForm(isEditing);
    setShowOrderDetails(order && !isEditing && !isContinuing && !isCopying);
    setIsCopyingOrder(isCopying); // Set copying state
  };

  const handleOrderAdded = () => {
    setShowAddOrderForm(false);
    setShowOrderDetails(false);
    setSelectedOrder(null);
    setIsCopyingOrder(false); // After adding, go back to order list
  };

  const handleOrderUpdated = () => {
    setShowEditOrderForm(false);
    setSelectedOrder(null);
    setShowOrderDetails(false);
    setIsCopyingOrder(false); // After updating, go back to order list
  };

  const handleCancelOrderForm = () => { // New function to cancel order forms
    setShowAddOrderForm(false);
    setShowEditOrderForm(false);
    setSelectedOrder(null);
    setShowOrderDetails(false);
    setIsCopyingOrder(false); // After canceling, go back to order list for the current customer
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          مدیریت سفارشات مشتریان
        </Typography>

        {showAddCustomerForm ? (
          <AddCustomerForm onCustomerAdded={handleCustomerAdded} onCancel={handleBackToList} />
        ) : showEditCustomerForm && selectedCustomer ? (
          <EditCustomerForm
            customer={selectedCustomer}
            onCustomerUpdated={handleCustomerUpdated}
            onCancelEdit={handleCancelEditCustomer}
          />
        ) : selectedCustomer ? (
          showAddOrderForm || isCopyingOrder ? (
            <AddOrderForm
              customerId={selectedCustomer.id}
              onOrderAdded={handleOrderAdded}
              onCancel={handleCancelOrderForm} // Use new cancel handler
              orderToCopy={isCopyingOrder ? selectedOrder : null}
            />
          ) : showEditOrderForm && selectedOrder ? (
            <EditOrderForm
              order={selectedOrder}
              onOrderUpdated={handleOrderUpdated}
              onCancelEdit={handleCancelOrderForm} // Use new cancel handler
            />
          ) : (
            // This section will display individual order details if needed, for now, it will just show the OrderList
            <OrderList
              customer={selectedCustomer}
              onBackToList={handleBackToList}
              onAddOrderClick={handleAddOrderClick}
              onDeleteCustomer={handleDeleteCustomer} // Pass delete customer handler
            />
          )
        ) : (
          <CustomerList
            onSelectCustomer={handleSelectCustomer}
            onAddCustomerClick={handleAddCustomerClick}
            onDeleteCustomer={handleDeleteCustomer} // Pass delete customer handler
          />
        )}
      </Box>
    </Container>
  );
};

export default HomePage;
