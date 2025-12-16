const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  court: { type: mongoose.Schema.Types.ObjectId, ref: 'Court', required: true },
  timeSlots: [{ type: mongoose.Schema.Types.ObjectId, ref: 'TimeSlot', required: true }],
  bookedEquipment: [{
    equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true }, // Price at time of booking
  }],
  coach: { type: mongoose.Schema.Types.ObjectId, ref: 'Coach' },
  coachHourlyRate: { type: Number }, // Rate at time of booking
  totalPrice: { type: Number, required: true },
  bookingStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending',
  },
  bookedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);