const r = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
r.get('/dashboard', protect, authorize('agency'), require('../controllers/agencyController').dashboard);
module.exports = r;
