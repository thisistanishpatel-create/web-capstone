const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler, httpError } = require('../middleware/error');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '7d' });
const out = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, agencyName: u.agencyName });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role, agencyName } = req.body;
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters');
  const safeRole = role === 'agency' ? 'agency' : 'traveller';   // admin cannot self-register
  const user = await User.create({ name, email, password, role: safeRole, agencyName: safeRole === 'agency' ? agencyName || name : undefined });
  res.status(201).json({ token: sign(user._id), user: out(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password || ''))) throw httpError(401, 'Invalid email or password');
  res.json({ token: sign(user._id), user: out(user) });
});

exports.me = asyncHandler(async (req, res) => res.json({ user: out(req.user) }));
