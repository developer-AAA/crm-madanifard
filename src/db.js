import Dexie from 'dexie';

export const db = new Dexie('CrmDatabase');
db.version(1).stores({
  customers: '++id, name, phone, address',
  orders: '++id, customerId, parentId, description, pricePerKilo, quantityKilos, wholeCost, amountPaid, paymentStatus, paymentDate, deliveryDate'
});
