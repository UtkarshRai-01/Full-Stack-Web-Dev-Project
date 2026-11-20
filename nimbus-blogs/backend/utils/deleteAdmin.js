import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const deleteAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    // Admin credentials from .env or default
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@nimbusblogs.com';
    
    // Find and delete admin user
    const deletedUser = await User.findOneAndDelete({ 
      email: adminEmail,
      role: 'admin' 
    });

    if (deletedUser) {
      console.log('✓ Admin user deleted successfully:');
      console.log(`  - Username: ${deletedUser.username}`);
      console.log(`  - Email: ${deletedUser.email}`);
      console.log(`  - Role: ${deletedUser.role}`);
    } else {
      console.log('✗ No admin user found with that email');
      console.log(`  Searched for: ${adminEmail}`);
    }

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('✓ Disconnected from MongoDB');
    process.exit(0);
    
  } catch (error) {
    console.error('✗ Error deleting admin user:', error.message);
    process.exit(1);
  }
};

deleteAdminUser();
