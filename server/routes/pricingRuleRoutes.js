const express = require('express');
const router = express.Router();
const pricingRuleController = require('../controllers/pricingRuleController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', pricingRuleController.getAllPricingRules); // Public (for pricing engine)
router.get('/:id', pricingRuleController.getPricingRuleById); // Public (for pricing engine)
router.post('/', protect, admin, pricingRuleController.createPricingRule); // Admin only
router.put('/:id', protect, admin, pricingRuleController.updatePricingRule); // Admin only
router.delete('/:id', protect, admin, pricingRuleController.deletePricingRule); // Admin only

module.exports = router;