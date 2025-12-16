const express = require('express');
const router = express.Router();
const courtController = require('../controllers/courtController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', courtController.getAllCourts); // Public
router.get('/:id', courtController.getCourtById); // Public
router.post('/', protect, admin, courtController.createCourt); // Admin only
router.put('/:id', protect, admin, courtController.updateCourt); // Admin only
router.delete('/:id', protect, admin, courtController.deleteCourt); // Admin only

module.exports = router;