const r = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/adminController');
r.use(protect, authorize('admin'));
r.get('/stats', c.stats);
r.get('/users', c.users);
r.delete('/users/:id', c.deleteUser);
r.get('/packages', c.packages);
module.exports = r;
