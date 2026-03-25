const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const notesRouter = require('./routes/notes');
app.use('/api/notes', notesRouter);

// Basic Route
app.get('/', (req, res) => {
  res.send('Notes API is running');
});

// Database Connection
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/notesdb');
    console.log('MongoDB connected successfully');
  } catch (err) {
    console.log('Local MongoDB connection failed. Attempting to start in-memory MongoDB for testing...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log(`In-memory MongoDB started and connected successfully on ${mongoUri}`);
    } catch (inMemoryErr) {
      console.error('Failed to start in-memory MongoDB:', inMemoryErr.message);
    }
  }
}

// Ensure tests don't connect automatically (test suite handles its own connection)
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Start server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;
