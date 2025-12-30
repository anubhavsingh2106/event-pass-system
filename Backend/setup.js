const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const AdminSchema = new mongoose.Schema({
  username: String,
  password: String,
  email: String,
  role: String,
  isActive: Boolean
}, { timestamps: true });

const Admin = mongoose.model('Admin', AdminSchema);

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin exists
    const existing = await Admin.findOne({ username: 'admin' });
    if (existing) {
      console.log('❌ Admin already exists!');
      console.log('Username:', existing.username);
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Create admin
    const admin = new Admin({
      username: 'admin',
      password: hashedPassword,
      email: 'admin@event.com',
      role: 'admin',
      isActive: true
    });

    await admin.save();
    
    console.log('✅ Admin created successfully!');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('');
    console.log('You can now login at: http://localhost:3000');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createAdmin();