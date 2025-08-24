const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Donation = require('../models/Donation');

// @route   POST api/donations
// @desc    Create a donation
// @access  Public
router.post('/', async (req, res) => {
  const { fullName, email, amount, message } = req.body;

  try {
    const newDonation = new Donation({
      fullName,
      email,
      amount,
      message
    });

    const donation = await newDonation.save();
    res.status(201).json(donation);
  } catch (err) {
    console.error('Error creating donation:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET api/donations
// @desc    Get all donations
// @access  Public
router.get('/', async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    res.json(donations);
  } catch (err) {
    console.error('Error fetching donations:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
