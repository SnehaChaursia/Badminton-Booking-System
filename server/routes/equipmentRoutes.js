const express = require('express');
const router = express.Router();
const equipmentController = require('../controllers/equipmentController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', equipmentController.getAllEquipment); // Public
router.get('/:id', equipmentController.getEquipmentById); // Public
router.post('/', protect, admin, equipmentController.createEquipment); // Admin only
router.put('/:id', protect, admin, equipmentController.updateEquipment); // Admin only
router.delete('/:id', protect, admin, equipmentController.deleteEquipment); // Admin only

module.exports = router;