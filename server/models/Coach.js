const mongoose = require('mongoose');

const coachSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialization: { type: String },
  hourlyRate: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
  // General availability schedule (e.g., specific days/time ranges)
  // This will be an array of objects representing recurring availability
  // Example: [{ dayOfWeek: 'Monday', startTime: '09:00', endTime: '17:00' }]
  availabilitySchedule: [{
    dayOfWeek: { type: String, enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] },
    startTime: { type: String, match: /^([01]\d|2[0-3]):([0-5]\d)$/ }, // HH:MM format
    endTime: { type: String, match: /^([01]\d|2[0-3]):([0-5]\d)$/ },   // HH:MM format
  }],
}, { timestamps: true });

module.exports = mongoose.model('Coach', coachSchema);