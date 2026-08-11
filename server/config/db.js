// ============================================================
// config/db.js — MongoDB Database Connection
// ============================================================
//
// WHAT IS THIS FILE?
//   This file handles the connection between our Node.js server
//   and the MongoDB database using Mongoose.
//
// WHAT IS MONGOOSE?
//   Mongoose is an ODM (Object Data Modeling) library.
//   It wraps MongoDB's native driver and gives us:
//     - Schemas (defining the shape of our data)
//     - Models  (classes to interact with collections)
//     - Validation, middleware, query helpers, etc.
//
// ZERO-CONFIG FALLBACK (NEW!):
//   If you have a MongoDB Atlas connection string set in .env,
//   it connects directly to Atlas.
//   If you haven't set up Atlas yet (or have placeholder values),
//   it automatically spins up an IN-MEMORY MongoDB server locally
//   using 'mongodb-memory-server'. This lets you test the app
//   instantly with 0 setup required!
// ============================================================

const mongoose = require('mongoose');

const connectDB = async () => {
  let mongoUri = process.env.MONGO_URI;

  // Check if URI is missing or contains placeholder values like '<username>' or 'xxxxx'
  const isPlaceholder =
    !mongoUri ||
    mongoUri.includes('<username>') ||
    mongoUri.includes('<password>') ||
    mongoUri.includes('xxxxx');

  if (isPlaceholder) {
    console.log('⚡ No valid MongoDB Atlas URI found in .env.');
    console.log('🚀 Launching an in-memory local MongoDB server for instant zero-config testing...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      console.log('✅ In-memory MongoDB server started successfully!');
    } catch (memErr) {
      console.error('❌ Failed to start in-memory MongoDB:', memErr.message);
    }
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

