const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/badminton-booking')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Import Routes
const userRoutes = require('./routes/userRoutes');
const courtRoutes = require('./routes/courtRoutes');
const equipmentRoutes = require('./routes/equipmentRoutes');
const coachRoutes = require('./routes/coachRoutes');
const timeSlotRoutes = require('./routes/timeSlotRoutes');
const pricingRuleRoutes = require('./routes/pricingRuleRoutes');
const bookingRoutes = require('./routes/bookingRoutes');


// Use Routes
app.use('/api/users', userRoutes);
app.use('/api/courts', courtRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/coaches', coachRoutes);
app.use('/api/time-slots', timeSlotRoutes);
app.use('/api/pricing-rules', pricingRuleRoutes);
app.use('/api/bookings', bookingRoutes);


app.get('/', (req, res) => {
  res.send('Badminton Booking System API');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});