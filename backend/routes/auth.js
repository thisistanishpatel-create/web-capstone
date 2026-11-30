const r = require('express').Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/authController');
r.post('/register', c.register);
r.post('/login', c.login);
r.get('/me', protect, c.me);
module.exports = r;
