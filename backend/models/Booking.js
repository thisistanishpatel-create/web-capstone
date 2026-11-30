const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  traveller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true, index: true },
  seats: { type: Number, required: true, min: 1 },
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ['booked', 'cancelled'], default: 'booked' },
  cancelledAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
