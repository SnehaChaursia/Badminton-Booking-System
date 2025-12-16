const mongoose = require('mongoose');

const courtSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  type: { type: String, enum: ['indoor', 'outdoor'], required: true },
  description: { type: String },
  basePricePerHour: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Court', courtSchema);