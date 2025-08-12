const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authenticate } = require('../middlewares/authMiddleware');

router.get('/', authenticate, bookingController.getAllBookings);
router.post('/', authenticate, bookingController.createBooking);
router.delete('/:id', authenticate, bookingController.deleteBooking);
router.get('/available', authenticate, bookingController.getAvailableSlots);

module.exports = router;