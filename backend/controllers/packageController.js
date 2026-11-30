const Package = require('../models/Package');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const User = require('../models/User');
const { asyncHandler, httpError } = require('../middleware/error');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const range = (min, max) => {
  const r = {};
  if (min !== undefined && min !== '') r.$gte = Number(min);
  if (max !== undefined && max !== '') r.$lte = Number(max);
  return Object.keys(r).length ? r : undefined;
};
const OWN_FIELDS = ['title', 'destination', 'description', 'itinerary', 'price', 'startDate', 'endDate', 'seatLimit', 'isActive'];

// GET /api/packages?destination=&minDuration=&maxDuration=&minPrice=&maxPrice=&sort=&page=&limit=
exports.list = asyncHandler(async (req, res) => {
  const { destination, minDuration, maxDuration, minPrice, maxPrice, sort = 'date', page = 1, limit = 9 } = req.query;
  const match = { isActive: true, startDate: { $gte: new Date() } };
  if (destination) {
    const rx = new RegExp(escapeRegex(destination.trim()), 'i');
    match.$or = [{ destination: rx }, { title: rx }];
  }
  const d = range(minDuration, maxDuration); if (d) match.duration = d;
  const p = range(minPrice, maxPrice); if (p) match.price = p;

  const sortMap = {
    date: { startDate: 1 }, price_asc: { price: 1 }, price_desc: { price: -1 },
    rating: { avgRating: -1, reviewCount: -1 }
  };
  const pg = Math.max(1, Number(page)); const lim = Math.min(50, Math.max(1, Number(limit)));

  const [result] = await Package.aggregate([
    { $match: match },
    { $lookup: { from: Review.collection.name, localField: '_id', foreignField: 'package', as: 'reviews' } },
    { $lookup: { from: User.collection.name, localField: 'agency', foreignField: '_id', as: 'agencyDoc' } },
    { $addFields: {
        avgRating: { $round: [{ $ifNull: [{ $avg: '$reviews.rating' }, 0] }, 1] },   // average rating via aggregation
        reviewCount: { $size: '$reviews' },
        seatsLeft: { $subtract: ['$seatLimit', '$bookedSeats'] },
        agencyName: { $ifNull: [{ $arrayElemAt: ['$agencyDoc.agencyName', 0] }, { $arrayElemAt: ['$agencyDoc.name', 0] }] }
    } },
    { $project: { reviews: 0, agencyDoc: 0, itinerary: 0 } },
    { $sort: sortMap[sort] || sortMap.date },
    { $facet: { items: [{ $skip: (pg - 1) * lim }, { $limit: lim }], total: [{ $count: 'n' }] } }
  ]);
  const total = result.total[0]?.n || 0;
  res.json({ items: result.items, total, page: pg, pages: Math.ceil(total / lim) });
});

exports.getOne = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id).populate('agency', 'name agencyName email');
  if (!pkg) throw httpError(404, 'Package not found');
  const [stats] = await Review.aggregate([
    { $match: { package: pkg._id } },
    { $group: { _id: '$package', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  res.json({
    ...pkg.toObject(),
    avgRating: stats ? Math.round(stats.avg * 10) / 10 : 0,
    reviewCount: stats ? stats.count : 0,
    seatsLeft: pkg.seatLimit - pkg.bookedSeats
  });
});

exports.mine = asyncHandler(async (req, res) => {
  const items = await Package.find({ agency: req.user._id }).sort('-createdAt');
  res.json(items);
});

exports.create = asyncHandler(async (req, res) => {
  const data = {};
  OWN_FIELDS.forEach((k) => { if (req.body[k] !== undefined) data[k] = req.body[k]; });
  const pkg = await Package.create({ ...data, agency: req.user._id });
  res.status(201).json(pkg);
});

const loadOwned = async (req) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) throw httpError(404, 'Package not found');
  if (req.user.role !== 'admin' && String(pkg.agency) !== String(req.user._id)) throw httpError(403, 'Not your package');
  return pkg;
};

exports.update = asyncHandler(async (req, res) => {
  const pkg = await loadOwned(req);
  OWN_FIELDS.forEach((k) => { if (req.body[k] !== undefined) pkg[k] = req.body[k]; });
  await pkg.save();
  res.json(pkg);
});

exports.remove = asyncHandler(async (req, res) => {
  const pkg = await loadOwned(req);
  const active = await Booking.countDocuments({ package: pkg._id, status: 'booked' });
  if (active > 0) {                       // keep history: deactivate instead of delete
    pkg.isActive = false; await pkg.save();
    return res.json({ message: 'Package has active bookings, so it was deactivated instead of deleted', deactivated: true });
  }
  await Review.deleteMany({ package: pkg._id });
  await Booking.deleteMany({ package: pkg._id });
  await pkg.deleteOne();
  res.json({ message: 'Package deleted' });
});
