const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Package = require('../models/Package');
const { asyncHandler, httpError } = require('../middleware/error');

exports.listForPackage = asyncHandler(async (req, res) => {
  const items = await Review.find({ package: req.params.id }).populate('user', 'name').sort('-createdAt');
  res.json(items);
});

// POST /api/packages/:id/reviews  (creates or updates the traveller's review)
exports.upsert = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) throw httpError(404, 'Package not found');
  const hasBooking = await Booking.exists({ traveller: req.user._id, package: pkg._id, status: 'booked' });
  if (!hasBooking) throw httpError(403, 'Only travellers who booked this package can review it');
  const rating = Number(req.body.rating);
  if (!(rating >= 1 && rating <= 5)) throw httpError(400, 'Rating must be between 1 and 5');
  const review = await Review.findOneAndUpdate(
    { user: req.user._id, package: pkg._id },
    { rating, comment: req.body.comment || '' },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.status(201).json(review);
});

exports.remove = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw httpError(404, 'Review not found');
  if (req.user.role !== 'admin' && String(review.user) !== String(req.user._id)) throw httpError(403, 'Not your review');
  await review.deleteOne();
  res.json({ message: 'Review deleted' });
});
