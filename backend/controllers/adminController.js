const User = require('../models/User');
const Package = require('../models/Package');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const { asyncHandler, httpError } = require('../middleware/error');

exports.stats = asyncHandler(async (req, res) => {
  const [users, packages, bookings, reviews, rev] = await Promise.all([
    User.countDocuments(), Package.countDocuments(), Booking.countDocuments({ status: 'booked' }), Review.countDocuments(),
    Booking.aggregate([{ $match: { status: 'booked' } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }])
  ]);
  res.json({ users, packages, bookings, reviews, revenue: rev[0]?.total || 0 });
});

exports.users = asyncHandler(async (req, res) => res.json(await User.find().sort('-createdAt')));

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw httpError(404, 'User not found');
  if (user.role === 'admin') throw httpError(400, 'Cannot delete an admin');
  await user.deleteOne();
  res.json({ message: 'User deleted' });
});

exports.packages = asyncHandler(async (req, res) =>
  res.json(await Package.find().populate('agency', 'name agencyName').sort('-createdAt')));
