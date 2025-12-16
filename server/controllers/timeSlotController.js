const TimeSlot = require('../models/TimeSlot');
const Court = require('../models/Court');

// Helper to generate time slots for a given court and date
const generateTimeSlots = async (courtId, date, startTime, endTime, intervalMinutes) => {
  const slots = [];
  let current = new Date(date);
  current.setHours(parseInt(startTime.split(':')[0]), parseInt(startTime.split(':')[1]), 0, 0);

  const end = new Date(date);
  end.setHours(parseInt(endTime.split(':')[0]), parseInt(endTime.split(':')[1]), 0, 0);

  while (current.getTime() < end.getTime()) {
    const slotStartTime = `${String(current.getHours()).padStart(2, '0')}:${String(current.getMinutes()).padStart(2, '0')}`;
    current.setMinutes(current.getMinutes() + intervalMinutes);
    const slotEndTime = `${String(current.getHours()).padStart(2, '0')}:${String(current.getMinutes()).padStart(2, '0')}`;

    slots.push({
      court: courtId,
      date: new Date(date),
      startTime: slotStartTime,
      endTime: slotEndTime,
    });
  }
  return slots;
};

// Get available time slots for a court on a specific date
exports.getAvailableTimeSlots = async (req, res) => {
  try {
    const { courtId, date } = req.query;
    if (!courtId || !date) {
      return res.status(400).json({ message: 'Court ID and date are required' });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const timeSlots = await TimeSlot.find({
      court: courtId,
      date: { $gte: startOfDay, $lte: endOfDay },
      isBooked: false,
    }).sort('startTime');

    res.status(200).json(timeSlots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Create time slots for a court for a specific date range
exports.createTimeSlotsForDateRange = async (req, res) => {
  try {
    const { courtId, startDate, endDate, dailyStartTime, dailyEndTime, intervalMinutes } = req.body;

    if (!courtId || !startDate || !endDate || !dailyStartTime || !dailyEndTime || !intervalMinutes) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const court = await Court.findById(courtId);
    if (!court) {
      return res.status(404).json({ message: 'Court not found' });
    }

    let currentDate = new Date(startDate);
    const finalDate = new Date(endDate);
    const allGeneratedSlots = [];

    while (currentDate.getTime() <= finalDate.getTime()) {
      const generated = await generateTimeSlots(
        courtId,
        currentDate,
        dailyStartTime,
        dailyEndTime,
        intervalMinutes
      );
      allGeneratedSlots.push(...generated);
      currentDate.setDate(currentDate.getDate() + 1); // Move to next day
    }

    // Insert only new slots, ignore duplicates
    const insertedSlots = await TimeSlot.insertMany(allGeneratedSlots, { ordered: false, rawResult: true });
    res.status(201).json({
      message: 'Time slots generated successfully',
      insertedCount: insertedSlots.insertedIds.length,
      // You might want to handle writeErrors for duplicates here
    });
  } catch (error) {
    if (error.code === 11000) { // Duplicate key error
      return res.status(409).json({ message: 'Some time slots already exist and were skipped.' });
    }
    res.status(500).json({ message: error.message });
  }
};

// Admin: Delete a specific time slot (e.g., if court is damaged)
exports.deleteTimeSlot = async (req, res) => {
  try {
    const { id } = req.params;
    const timeSlot = await TimeSlot.findById(id);

    if (!timeSlot) {
      return res.status(404).json({ message: 'Time slot not found' });
    }

    if (timeSlot.isBooked) {
      return res.status(400).json({ message: 'Cannot delete a booked time slot.' });
    }

    await TimeSlot.findByIdAndDelete(id);
    res.status(200).json({ message: 'Time slot deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};