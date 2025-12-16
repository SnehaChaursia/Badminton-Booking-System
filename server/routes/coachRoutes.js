const express = require('express');
const router = express.Router();
const coachController = require('../controllers/coachController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', coachController.getAllCoaches); // Public
router.get('/:id', coachController.getCoachById); // Public
router.post('/', protect, admin, coachController.createCoach); // Admin only
router.put('/:id', protect, admin, coachController.updateCoach); // Admin only
router.delete('/:id', protect, admin, coachController.deleteCoach); // Admin only

module.exports = router;