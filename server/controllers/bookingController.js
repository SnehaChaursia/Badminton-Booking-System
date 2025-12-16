const Booking = require('../models/Booking');
const Court = require('../models/Court');
const TimeSlot = require('../models/TimeSlot');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');
const PricingRule = require('../models/PricingRule');
const mongoose = require('mongoose');

// Helper to calculate price based on rules - IMPORTANT: this function takes IDs, not Mongoose objects
const calculatePrice = async (courtId, timeSlotIds, bookedEquipment, coachId) => {
    let totalPrice = 0;

    // Fetch all active pricing rules
    const activeRules = await PricingRule.find({ isActive: true }).sort('priority');

    // 1. Base Court Price
    const court = await Court.findById(courtId);
    if (!court) throw new Error('Court not found for pricing calculation.');
    const timeSlots = await TimeSlot.find({ _id: { $in: timeSlotIds } });
    if (timeSlots.length !== timeSlotIds.length) throw new Error('One or more time slots not found for pricing calculation.');

    const numberOfHours = timeSlots.length; // Assuming each time slot is 1 hour
    let courtPrice = court.basePrice * numberOfHours; // Corrected to basePrice

    // Apply court-specific rules
    activeRules.filter(rule =>
        rule.appliesTo.resourceType === 'court' &&
        (rule.appliesTo.resourceId ? rule.appliesTo.resourceId.equals(courtId) : true) &&
        (rule.appliesTo.courtType ? rule.appliesTo.courtType === court.type : true)
    ).forEach(rule => {
        if (rule.ruleType === 'percentage_adjustment') {
            courtPrice *= (1 + (rule.value / 100));
        } else if (rule.ruleType === 'fixed_amount_adjustment') {
            courtPrice += rule.value;
        }
    });
    totalPrice += courtPrice;

    // 2. Equipment Price
    let equipmentTotalPrice = 0;
    for (const item of bookedEquipment) {
        const equipment = await Equipment.findById(item.equipment);
        if (!equipment) throw new Error(`Equipment ${item.equipment} not found for pricing calculation.`);

        let unitPrice = equipment.basePricePerUnit; // Use basePricePerUnit from schema
        // Apply equipment-specific rules
        activeRules.filter(rule =>
            rule.appliesTo.resourceType === 'equipment' &&
            (rule.appliesTo.resourceId ? rule.appliesTo.resourceId.equals(item.equipment) : true) &&
            (rule.appliesTo.minQuantity ? item.quantity >= rule.appliesTo.minQuantity : true)
        ).forEach(rule => {
            if (rule.ruleType === 'percentage_adjustment') {
                unitPrice *= (1 + (rule.value / 100));
            } else if (rule.ruleType === 'fixed_amount_adjustment') {
                unitPrice += rule.value;
            }
        });
        equipmentTotalPrice += unitPrice * item.quantity;
        item.unitPrice = unitPrice; // Store calculated unit price for booking record
    }
    totalPrice += equipmentTotalPrice;

    // 3. Coach Price
    let coachPrice = 0;
    let coachHourlyRateAtBooking = undefined;
    if (coachId) {
        const coach = await Coach.findById(coachId);
        if (!coach) throw new Error('Coach not found for pricing calculation.');

        coachPrice = coach.hourlyRate * numberOfHours;
        // Apply coach-specific rules
        activeRules.filter(rule =>
            rule.appliesTo.resourceType === 'coach' &&
            (rule.appliesTo.resourceId ? rule.appliesTo.resourceId.equals(coachId) : true)
        ).forEach(rule => {
            if (rule.ruleType === 'percentage_adjustment') {
                coachPrice *= (1 + (rule.value / 100));
            } else if (rule.ruleType === 'fixed_amount_adjustment') {
                coachPrice += rule.value;
            }
        });
        totalPrice += coachPrice;
        coachHourlyRateAtBooking = coachPrice / numberOfHours; // Store calculated effective hourly rate
    }

    // 4. Global/Booking-level rules
    activeRules.filter(rule =>
        rule.appliesTo.resourceType === 'booking'
    ).forEach(rule => {
        if (rule.ruleType === 'percentage_adjustment') {
            totalPrice *= (1 + (rule.value / 100));
        } else if (rule.ruleType === 'fixed_amount_adjustment') {
            totalPrice += rule.value;
        }
    });

    return { totalPrice, bookedEquipment, coachHourlyRate: coachHourlyRateAtBooking };
};


// Create a new booking
exports.createBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Corrected to use req.user._id for security and consistency
    const { court, timeSlots, bookedEquipment = [], coach } = req.body;
    const userId = req.user._id;

    // 1. Availability Re-Check & Lock (ENSURING SESSION IS PASSED TO ALL QUERIES)
    // Check Court & TimeSlots
    // Find all selected time slots to ensure they exist and none are booked
    const selectedTimeSlots = await TimeSlot.find({
        _id: { $in: timeSlots },
        court: court // Ensure the time slots belong to the selected court
    }).session(session);

    if (selectedTimeSlots.length !== timeSlots.length) {
        throw new Error('One or more selected time slots are invalid or do not belong to the selected court.');
    }

    const alreadyBookedSlots = selectedTimeSlots.filter(slot => slot.isBooked);
    if (alreadyBookedSlots.length > 0) {
        throw new Error('One or more selected time slots are already booked.');
    }

    // Check Equipment Availability
    for (const item of bookedEquipment) {
      const equipment = await Equipment.findById(item.equipment).session(session); // Pass session
      if (!equipment || equipment.availableStock < item.quantity) {
        throw new Error(`Insufficient stock for equipment: ${equipment ? equipment.name : item.equipment}`);
      }
    }

    // Check Coach Availability (Needs more robust implementation in a real system, but for now, check existing confirmed bookings)
    if (coach) {
      const existingCoachBookings = await Booking.findOne({
        coach: coach,
        // Check for overlap with any of the selected timeSlots
        timeSlots: { $in: timeSlots },
        bookingStatus: 'confirmed'
      }).session(session); // Pass session

      if (existingCoachBookings) {
        throw new Error('Coach is already booked for one or more selected time slots.');
      }
    }

    // 2. Finalize Pricing
    const { totalPrice, bookedEquipment: finalBookedEquipment, coachHourlyRate } = await calculatePrice(
      court, // Frontend sends court._id, so this should be the ID
      timeSlots, // Frontend sends array of timeSlot._id
      bookedEquipment,
      coach // Frontend sends coach._id
    );

    // 3. Persist Booking Data & Update Resource Availability
    const newBooking = new Booking({
      user: userId,
      court: court, // Store court ID
      timeSlots: timeSlots, // Store array of time slot IDs
      bookedEquipment: finalBookedEquipment,
      coach: coach, // Store coach ID
      coachHourlyRate, // Store calculated coach hourly rate
      totalPrice,
      bookingStatus: 'confirmed', // Set to confirmed immediately on successful transaction
    });

    await newBooking.save({ session }); // Pass session

    // Update TimeSlot status
    await TimeSlot.updateMany(
      { _id: { $in: timeSlots } },
      { $set: { isBooked: true } },
      { session } // Pass session
    );

    // Update Equipment stock
    for (const item of finalBookedEquipment) {
      await Equipment.findByIdAndUpdate(
        item.equipment,
        { $inc: { availableStock: -item.quantity } },
        { session } // Pass session
      );
    }

    await session.commitTransaction();
    res.status(201).json(newBooking);

  } catch (error) {
    await session.abortTransaction();
    console.error('Booking Transaction Error:', error); // Log the full error
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
};


// Get all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const { status } = req.query;
    let filter = {};
    if (status) {
      filter.bookingStatus = status;
    }

    const bookings = await Booking.find(filter)
      .populate('user')
      .populate('court')
      .populate('timeSlots')
      .populate('bookedEquipment.equipment')
      .populate('coach');
    res.status(200).json(bookings);
  } catch (error) {
    console.error('Error fetching all bookings:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get a single booking by ID
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user')
      .populate('court')
      .populate('timeSlots')
      .populate('bookedEquipment.equipment')
      .populate('coach');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.status(200).json(booking);
  } catch (error) {
    console.error('Error fetching booking by ID:', error);
    res.status(500).json({ message: error.message });
  }
};

// Update booking status (e.g., for cancellation by user/admin)
exports.updateBookingStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id).session(session);

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.bookingStatus === 'cancelled' || booking.bookingStatus === 'completed') {
      throw new Error('Cannot change status of a cancelled or completed booking');
    }

    // Handle cancellation logic: free up resources
    if (status === 'cancelled' && booking.bookingStatus !== 'cancelled') {
      // Free up time slots
      await TimeSlot.updateMany(
        { _id: { $in: booking.timeSlots } },
        { $set: { isBooked: false } },
        { session }
      );

      // Restore equipment stock
      for (const item of booking.bookedEquipment) {
        await Equipment.findByIdAndUpdate(
          item.equipment,
          { $inc: { availableStock: item.quantity } },
          { session }
        );
      }
      // Coach availability is implicitly freed up as it's tied to time slots
    }

    booking.bookingStatus = status;
    await booking.save({ session });

    await session.commitTransaction();
    res.status(200).json(booking);

  } catch (error) {
    await session.abortTransaction();
    console.error('Update Booking Status Transaction Error:', error);
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
};