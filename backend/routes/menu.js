import express from 'express';
import Menu from '../models/Menu.js';

const router = express.Router();

// GET all menu items
router.get('/', async (req, res) => {
  try {
    const items = await Menu.find({});
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST a new menu item
router.post('/', async (req, res) => {
  try {
    const { name, price, category, image, description } = req.body;
    if (!name || price === undefined || !category || !image) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const newItem = new Menu({ name, price: Number(price), category, image, description });
    const savedItem = await newItem.save();
    res.status(201).json(savedItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT (update) an existing menu item
router.put('/:id', async (req, res) => {
  try {
    const { name, price, category, image, description } = req.body;
    const item = await Menu.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    if (name) item.name = name;
    if (price !== undefined) item.price = Number(price);
    if (category) item.category = category;
    if (image) item.image = image;
    if (description !== undefined) item.description = description;

    const updatedItem = await item.save();
    res.json(updatedItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE a menu item
router.delete('/:id', async (req, res) => {
  try {
    const item = await Menu.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
