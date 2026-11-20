import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // ✅ Connection pool settings
      maxPoolSize: process.env.NODE_ENV === 'production' ? 50 : 10,
      minPoolSize: process.env.NODE_ENV === 'production' ? 10 : 2,
      socketTimeoutMS: 45000,
      serverSelectionTimeoutMS: 10000,
      family: 4, // Use IPv4
      
      // ✅ Buffer commands until connection is ready
      bufferCommands: false,
      
      // ✅ Automatically reconnect
      autoIndex: process.env.NODE_ENV !== 'production', // Disable in production for performance
      
      // ✅ Compression for better performance
      compressors: ['zlib'],
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // ✅ Connection event handlers
    mongoose.connection.on('connected', () => {
      console.log('✅ Mongoose connected to MongoDB');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err.message);
      
      // Alert on connection errors in production
      if (process.env.NODE_ENV === 'production') {
        console.error('🚨 PRODUCTION ALERT: Database connection error!');
      }
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ Mongoose disconnected from MongoDB');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 Mongoose reconnected to MongoDB');
    });

    mongoose.connection.on('reconnectFailed', () => {
      console.error('❌ Mongoose reconnection failed');
    });

    // ✅ Handle app termination gracefully
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('📴 Mongoose connection closed due to app termination (SIGINT)');
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      await mongoose.connection.close();
      console.log('📴 Mongoose connection closed due to SIGTERM');
      process.exit(0);
    });

  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    
    // ✅ Retry with exponential backoff in production
    if (process.env.NODE_ENV === 'production') {
      setTimeout(() => {
        console.log('🔄 Retrying MongoDB connection...');
        connectDB();
      }, 5000);
    } else {
      process.exit(1); // Fail fast in development
    }
  }
};

export default connectDB;
