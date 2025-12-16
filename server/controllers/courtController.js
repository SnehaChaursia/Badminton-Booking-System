const Court = require('../models/Court');

// Get all courts
exports.getAllCourts = async (req, res) => {
  try {
    const courts = await Court.find();
    res.status(200).json(courts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get a single court by ID
exports.getCourtById = async (req, res) => {
  try {
    const court = await Court.findById(req.params.id);
    if (!court) {
      return res.status(404).json({ message: 'Court not found' });
    }
    res.status(200).json(court);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new court
exports.createCourt = async (req, res) => {
  const court = new Court(req.body);
  try {
    const newCourt = await court.save();
    res.status(201).json(newCourt);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update a court
exports.updateCourt = async (req, res) => {
  try {
    const updatedCourt = await Court.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedCourt) {
      return res.status(404).json({ message: 'Court not found' });
    }
    res.status(200).json(updatedCourt);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a court
exports.deleteCourt = async (req, res) => {
  try {
    const court = await Court.findByIdAndDelete(req.params.id);
    if (!court) {
      return res.status(404).json({ message: 'Court not found' });
    }
    res.status(200).json({ message: 'Court deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};