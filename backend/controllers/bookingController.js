const Booking = require('../models/Booking');
const Package = require('../models/Package');
const { asyncHandler, httpError } = require('../middleware/error');

// POST /api/bookings  { packageId, seats }
exports.create = asyncHandler(async (req, res) => {
  const seats = Number(req.body.seats);
  if (!req.body.packageId) throw httpError(400, 'packageId is required');
  if (!Number.isInteger(seats) || seats < 1) throw httpError(400, 'Seats must be a whole number >= 1');

  const existing = await Package.findById(req.body.packageId);
  if (!existing || !existing.isActive) throw httpError(404, 'Package not available');
  if (existing.startDate <= new Date()) throw httpError(400, 'This tour has already started');

  // Atomic seat validation: increments only if enough seats are left (safe for concurrent bookings)
  const pkg = await Package.findOneAndUpdate(
    { _id: existing._id, $expr: { $lte: [{ $add: ['$bookedSeats', seats] }, '$seatLimit'] } },
    { $inc: { bookedSeats: seats } },
    { new: true }
  );
  if (!pkg) throw httpError(409, `Not enough seats. Only ${existing.seatLimit - existing.bookedSeats} left`);

  try {
    const booking = await Booking.create({ traveller: req.user._id, package: pkg._id, seats, totalPrice: seats * pkg.price });
    res.status(201).json(booking);
  } catch (e) {
    await Package.updateOne({ _id: pkg._id }, { $inc: { bookedSeats: -seats } }); // rollback
    throw e;
  }
});

exports.mine = asyncHandler(async (req, res) => {
  const items = await Booking.find({ traveller: req.user._id })
    .populate({ path: 'package', select: 'title destination startDate endDate duration price' })
    .sort('-createdAt');
  res.json(items);
});

// PATCH /api/bookings/:id/cancel
exports.cancel = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('package');
  if (!booking) throw httpError(404, 'Booking not found');
  if (req.user.role !== 'admin' && String(booking.traveller) !== String(req.user._id)) throw httpError(403, 'Not your booking');
  if (booking.status === 'cancelled') throw httpError(400, 'Already cancelled');
  if (booking.package && booking.package.startDate <= new Date()) throw httpError(400, 'Cannot cancel after the tour has started');

  // flip status atomically so double-clicks cannot release seats twice
  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'booked' },
    { status: 'cancelled', cancelledAt: new Date() },
    { new: true }
  );
  if (!updated) throw httpError(400, 'Already cancelled');
  await Package.updateOne({ _id: booking.package._id }, { $inc: { bookedSeats: -booking.seats } });
  res.json(updated);
});
