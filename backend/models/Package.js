const mongoose = require('mongoose');

const itinerarySchema = new mongoose.Schema({
  day: { type: Number, required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' }
}, { _id: false });

const packageSchema = new mongoose.Schema({
  agency: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  destination: { type: String, required: true, trim: true, index: true },
  description: { type: String, required: true },
  itinerary: [itinerarySchema],
  price: { type: Number, required: true, min: 0 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  duration: { type: Number, min: 1 },              // days, auto-calculated
  seatLimit: { type: Number, required: true, min: 1 },
  bookedSeats: { type: Number, default: 0, min: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

packageSchema.pre('validate', function () {
  if (this.startDate && this.endDate) {
    if (this.endDate < this.startDate) this.invalidate('endDate', 'End date must be on/after start date');
    this.duration = Math.round((this.endDate - this.startDate) / 86400000) + 1;
  }
  if (this.bookedSeats > this.seatLimit) this.invalidate('seatLimit', 'Seat limit cannot be below booked seats');
});

module.exports = mongoose.model('Package', packageSchema);
