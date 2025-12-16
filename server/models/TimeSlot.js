const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema({
  court: { type: mongoose.Schema.Types.ObjectId, ref: 'Court', required: true },
  date: { type: Date, required: true },
  startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):([0-5]\d)$/ }, // HH:MM
  endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):([0-5]\d)$/ },   // HH:MM
  isBooked: { type: Boolean, default: false },
}, { timestamps: true });

// Ensure unique time slots per court per date
timeSlotSchema.index({ court: 1, date: 1, startTime: 1 }, { unique: true });

module.exports = mongoose.model('TimeSlot', timeSlotSchema);