const Package = require('../models/Package');
const Booking = require('../models/Booking');
const { asyncHandler } = require('../middleware/error');

// GET /api/agency/dashboard  -> totals, per-package breakdown, recent bookings
exports.dashboard = asyncHandler(async (req, res) => {
  const packages = await Package.find({ agency: req.user._id }).select('title destination seatLimit bookedSeats price startDate isActive');
  const ids = packages.map((p) => p._id);
  const isBooked = { $eq: ['$status', 'booked'] };

  const perPackage = await Booking.aggregate([
    { $match: { package: { $in: ids } } },
    { $group: {
        _id: '$package',
        bookings: { $sum: { $cond: [isBooked, 1, 0] } },
        cancelled: { $sum: { $cond: [isBooked, 0, 1] } },
        seats: { $sum: { $cond: [isBooked, '$seats', 0] } },
        revenue: { $sum: { $cond: [isBooked, '$totalPrice', 0] } }
    } }
  ]);
  const map = Object.fromEntries(perPackage.map((r) => [String(r._id), r]));
  const breakdown = packages.map((p) => {
    const r = map[String(p._id)] || {};
    return { _id: p._id, title: p.title, destination: p.destination, seatLimit: p.seatLimit, bookedSeats: p.bookedSeats,
      bookings: r.bookings || 0, cancelled: r.cancelled || 0, revenue: r.revenue || 0, isActive: p.isActive };
  });
  const totals = breakdown.reduce((a, b) => ({
    packages: a.packages + 1, bookings: a.bookings + b.bookings, cancelled: a.cancelled + b.cancelled,
    seats: a.seats + b.bookedSeats, revenue: a.revenue + b.revenue
  }), { packages: 0, bookings: 0, cancelled: 0, seats: 0, revenue: 0 });

  const recent = await Booking.find({ package: { $in: ids } })
    .populate('traveller', 'name email').populate('package', 'title')
    .sort('-createdAt').limit(20);

  res.json({ totals, breakdown, recent });
});
