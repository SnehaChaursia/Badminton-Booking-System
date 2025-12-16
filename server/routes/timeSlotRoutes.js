const express = require('express');
const router = express.Router();
const timeSlotController = require('../controllers/timeSlotController');
const { protect, admin } = require('../middleware/authMiddleware');

// User-facing route to get available time slots (public)
router.get('/available', timeSlotController.getAvailableTimeSlots);

// Admin-facing routes (admin only)
router.post('/generate', protect, admin, timeSlotController.createTimeSlotsForDateRange);
router.delete('/:id', protect, admin, timeSlotController.deleteTimeSlot);

module.exports = router;