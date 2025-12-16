const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  totalStock: { type: Number, required: true, min: 0 },
  availableStock: { type: Number, min: 0 }, // Will be managed by booking logic
  basePricePerUnit: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Pre-save hook to set availableStock equal to totalStock on creation
equipmentSchema.pre('save', function(next) {
  if (this.isNew) {
    this.availableStock = this.totalStock;
  }
  next();
});

module.exports = mongoose.model('Equipment', equipmentSchema);