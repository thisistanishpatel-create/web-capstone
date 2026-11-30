const r = require('express').Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/reviewController');
r.delete('/:id', protect, c.remove);
module.exports = r;
