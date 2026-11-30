const r = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/bookingController');
r.use(protect);
r.post('/', authorize('traveller'), c.create);
r.get('/mine', authorize('traveller'), c.mine);
r.patch('/:id/cancel', authorize('traveller', 'admin'), c.cancel);
module.exports = r;
