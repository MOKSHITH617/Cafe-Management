import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  customerName: { type: String, required: true },
  diningType: { type: String, enum: ['Dine-In', 'Takeaway'], required: true, default: 'Dine-In' },
  tableNumber: { type: String }, // optional, only for Dine-In
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // optional/required for user history linkage
  status: {
    type: String,
    enum: ['Pending', 'Preparing', 'Ready', 'Delivered'],
    default: 'Pending'
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Order', orderSchema);
