const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  childFirstName: String,
  childLastName: String,
  childAge: Number,
  childGender: String,
  childCNIC: String,
  childSign: String,
  childLocation: String,
  childLostDate: Date,
  childAddress: String,
  childImage: String,

  parentFirstName: String,
  parentLastName: String,
  parentAge: Number,
  parentCNIC: String,
  parentPhone: String,
  parentEmail: String,
  parentAddress: String,
  parentImage: String,

  description: String,
  // Add childLossLocation if different from childLocation:
  childLossLocation: String,  // <-- Add this if you want separate loss location field

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Report', reportSchema);
