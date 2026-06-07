import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';

import menuRoutes from './routes/menu.js';
import orderRoutes from './routes/orders.js';
import authRoutes from './routes/auth.js';
import Menu from './models/Menu.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

let mongoServer;

async function connectDB() {
  const dbUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cafe';
  try {
    console.log(`Attempting to connect to MongoDB at: ${dbUri}`);
    await mongoose.connect(dbUri, {
      serverSelectionTimeoutMS: 10000 // 10s timeout for remote cloud databases
    });
    console.log('Successfully connected to local/remote MongoDB.');
  } catch (error) {
    console.warn(`Failed to connect to primary database (${error.message}). Falling back to In-Memory MongoDB...`);
    try {
      mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      console.log(`Starting in-memory database at URI: ${memoryUri}`);
      await mongoose.connect(memoryUri);
      console.log('Successfully connected to In-Memory MongoDB.');
    } catch (memError) {
      console.error('Failed to start/connect to In-Memory MongoDB:', memError.message);
      process.exit(1);
    }
  }
}

async function seedMenu() {
  try {
    const count = await Menu.countDocuments({});
    if (count === 0) {
      console.log('No menu items found. Seeding initial menu items...');
      const initialMenu = [
        {
          name: 'Classic Espresso',
          price: 3.50,
          category: 'Coffee',
          image: 'https://images.unsplash.com/photo-1510972527409-cef1903972fa?q=80&w=600&auto=format&fit=crop',
          description: 'Rich, intense, and full-bodied espresso shot brewed from freshly ground specialty coffee beans.'
        },
        {
          name: 'Creamy Cappuccino',
          price: 4.50,
          category: 'Coffee',
          image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=600&auto=format&fit=crop',
          description: 'Perfect balance of rich espresso, steamed milk, and a dense, luxurious layer of milk foam.'
        },
        {
          name: 'Ceremonial Matcha Latte',
          price: 4.95,
          category: 'Tea',
          image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?q=80&w=600&auto=format&fit=crop',
          description: 'Stone-ground ceremonial Uji matcha whisked with velvety steamed milk of your choice.'
        },
        {
          name: 'Almond Croissant',
          price: 4.75,
          category: 'Bakery',
          image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=600&auto=format&fit=crop',
          description: 'Flaky, twice-baked French croissant filled with sweet almond frangipane and topped with sliced almonds.'
        },
        {
          name: 'Avocado Sourdough Toast',
          price: 9.50,
          category: 'Savory',
          image: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?q=80&w=600&auto=format&fit=crop',
          description: 'Smashed Haas avocado, cherry tomatoes, feta cheese crumb, and microgreens on toasted artisanal sourdough.'
        },
        {
          name: 'Decadent Red Velvet Slice',
          price: 5.50,
          category: 'Desserts',
          image: 'https://images.unsplash.com/photo-1586468117711-55804557b2a6?q=80&w=600&auto=format&fit=crop',
          description: 'Moist red velvet cake layers filled and frosted with smooth cream cheese icing.'
        },
        {
          name: 'Cold Brew Coffee',
          price: 4.25,
          category: 'Coffee',
          image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=600&auto=format&fit=crop',
          description: 'Slow-steeped for 24 hours in cold water to produce a super smooth, sweet, and low-acid iced coffee.'
        },
        {
          name: 'Iced Peach Green Tea',
          price: 3.95,
          category: 'Tea',
          image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=600&auto=format&fit=crop',
          description: 'Refreshing organic green tea shaken with sweet peach nectar and fresh mint leaves over ice.'
        }
      ];
      await Menu.insertMany(initialMenu);
      console.log('Initial menu items seeded successfully.');
    } else {
      console.log(`Database already has ${count} menu items. Skipping seed.`);
    }
  } catch (error) {
    console.error('Error seeding menu:', error.message);
  }
}

// Start Server
async function startServer() {
  await connectDB();
  await seedMenu();
  
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received. Shutting down...');
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
  process.exit(0);
});
