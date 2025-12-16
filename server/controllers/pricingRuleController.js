const PricingRule = require('../models/PricingRule');

// Get all pricing rules
exports.getAllPricingRules = async (req, res) => {
  try {
    const rules = await PricingRule.find();
    res.status(200).json(rules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get a single pricing rule by ID
exports.getPricingRuleById = async (req, res) => {
  try {
    const rule = await PricingRule.findById(req.params.id);
    if (!rule) {
      return res.status(404).json({ message: 'Pricing rule not found' });
    }
    res.status(200).json(rule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new pricing rule
exports.createPricingRule = async (req, res) => {
  const rule = new PricingRule(req.body);
  try {
    const newRule = await rule.save();
    res.status(201).json(newRule);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update a pricing rule
exports.updatePricingRule = async (req, res) => {
  try {
    const updatedRule = await PricingRule.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedRule) {
      return res.status(404).json({ message: 'Pricing rule not found' });
    }
    res.status(200).json(updatedRule);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a pricing rule
exports.deletePricingRule = async (req, res) => {
  try {
    const rule = await PricingRule.findByIdAndDelete(req.params.id);
    if (!rule) {
      return res.status(404).json({ message: 'Pricing rule not found' });
    }
    res.status(200).json({ message: 'Pricing rule deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};