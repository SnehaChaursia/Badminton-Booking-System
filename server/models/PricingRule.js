const mongoose = require('mongoose');

const pricingRuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  isActive: { type: Boolean, default: true },
  ruleType: {
    type: String,
    enum: ['base_price', 'percentage_adjustment', 'fixed_amount_adjustment'],
    required: true,
  },
  value: { type: Number, required: true }, // e.g., base price, percentage (10 for 10%), fixed amount
  priority: { type: Number, default: 0 }, // For stacking rules

  // Applicability Conditions (flexible)
  appliesTo: {
    resourceType: {
      type: String,
      enum: ['court', 'equipment', 'coach', 'booking', 'timeslot'],
      required: true,
    },
    resourceId: { type: mongoose.Schema.Types.ObjectId, refPath: 'appliesTo.resourceType' }, // Specific resource
    courtType: { type: String, enum: ['indoor', 'outdoor'] },
    dayOfWeek: [{
      type: String,
      enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    }],
    timeRange: {
      startTime: { type: String, match: /^([01]\d|2[0-3]):([0-5]\d)$/ },
      endTime: { type: String, match: /^([01]\d|2[0-3]):([0-5]\d)$/ },
    },
    dateRange: {
      startDate: { type: Date },
      endDate: { type: Date },
    },
    minQuantity: { type: Number, min: 1 }, // For equipment
  },
}, { timestamps: true });

module.exports = mongoose.model('PricingRule', pricingRuleSchema);