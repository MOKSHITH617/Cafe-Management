import express from 'express';
import Order from '../models/Order.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// GET all orders
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET user's orders (authenticated)
router.get('/my-orders', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET a single order by ID (for live status tracking)
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST a new order
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { items, totalAmount, customerName, diningType, tableNumber } = req.body;
    if (!items || items.length === 0 || totalAmount === undefined) {
      return res.status(400).json({ message: 'Missing order items or total amount' });
    }
    if (!customerName || !customerName.trim()) {
      return res.status(400).json({ message: 'Customer name is required' });
    }
    if (!diningType || !['Dine-In', 'Takeaway'].includes(diningType)) {
      return res.status(400).json({ message: 'Valid dining type is required (Dine-In or Takeaway)' });
    }
    if (diningType === 'Dine-In' && (!tableNumber || !tableNumber.trim())) {
      return res.status(400).json({ message: 'Table number is required for Dine-In orders' });
    }

    const newOrder = new Order({
      items,
      totalAmount: Number(totalAmount),
      customerName: customerName.trim(),
      diningType,
      tableNumber: diningType === 'Dine-In' ? tableNumber.trim() : undefined,
      userId: req.user.userId,
      status: 'Pending'
    });
    const savedOrder = await newOrder.save();
    res.status(201).json(savedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH (update status) of an order
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Preparing', 'Ready', 'Delivered'].includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    order.status = status;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
