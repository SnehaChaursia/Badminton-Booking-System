const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', protect, bookingController.createBooking); // Protected (user creates booking)
router.get('/', protect, admin, bookingController.getAllBookings); // Admin only
router.get('/:id', protect, bookingController.getBookingById); // Protected (user gets their own, admin gets any)
router.put('/:id/status', protect, admin, bookingController.updateBookingStatus); // Admin only (for cancellation/completion)

module.exports = router;