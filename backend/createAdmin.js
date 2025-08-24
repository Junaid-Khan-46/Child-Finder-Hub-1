const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const createAdmin = async (email, password) => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/mydatabase', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected');

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      console.log('❌ Admin already exists');
      rl.close();
      return;
    }

    const admin = new Admin({ name: 'Admin User', email, password });
    await admin.save();
    console.log('✅ Admin created successfully');
    rl.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating admin:', err);
    rl.close();
    process.exit(1);
  }
};

// Prompt for email and password
rl.question('Enter admin email: ', (email) => {
  rl.question('Enter admin password: ', (password) => {
    createAdmin(email, password);
  });
});