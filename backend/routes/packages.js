const r = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/packageController');
const rv = require('../controllers/reviewController');

r.get('/', c.list);
r.get('/mine', protect, authorize('agency'), c.mine);
r.post('/', protect, authorize('agency'), c.create);
r.get('/:id', c.getOne);
r.put('/:id', protect, authorize('agency', 'admin'), c.update);
r.delete('/:id', protect, authorize('agency', 'admin'), c.remove);
r.get('/:id/reviews', rv.listForPackage);
r.post('/:id/reviews', protect, authorize('traveller'), rv.upsert);
module.exports = r;
