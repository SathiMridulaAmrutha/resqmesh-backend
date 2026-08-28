const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Atlas Connection String
const MONGO_URI = "mongodb+srv://mridulaamruthasathi_db_user:nItV3p3FSifoqLxE@cluster0.f5p8ge4.mongodb.net/resqmesh?retryWrites=true&w=majority";

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB Database!'))
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Define SOS Schema & Model
const sosSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const SOS = mongoose.model('SOS', sosSchema);

// 1. Health Check Endpoint
app.get('/', (req, res) => {
  res.send('ResQMesh Backend is online!');
});

// 2. SOS Alert Endpoint (Saves to MongoDB)
app.post('/api/sos', async (req, res) => {
  try {
    const { name, location, message } = req.body;
    const newAlert = new SOS({ name, location, message });
    await newAlert.save();

    console.log('🚨 NEW SOS SAVED TO DATABASE! 🚨');
    console.log(newAlert);

    res.status(201).json({ status: 'Success', alert: newAlert });
  } catch (err) {
    res.status(500).json({ status: 'Error', message: err.message });
  }
});

// 3. Get All SOS Alerts Endpoint
app.get('/api/sos', async (req, res) => {
  try {
    const alerts = await SOS.find().sort({ createdAt: -1 });
    res.status(200).json({ status: 'Success', count: alerts.length, data: alerts });
  } catch (err) {
    res.status(500).json({ status: 'Error', message: err.message });
  }
});

// Start Server on Port 3000
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
// 3. Get single SOS alert by ID
app.get('/api/sos/:id', async (req, res) => {
  try {
    const alert = await SOS.findById(req.params.id);
    if (!alert) return res.status(404).json({ status: "Error", message: "Alert not found" });
    res.status(200).json({ status: "Success", data: alert });
  } catch (err) {
    res.status(500).json({ status: "Error", message: err.message });
  }
});

// 4. Delete/Resolve an SOS alert by ID
app.delete('/api/sos/:id', async (req, res) => {
  try {
    const deletedAlert = await SOS.findByIdAndDelete(req.params.id);
    if (!deletedAlert) return res.status(404).json({ status: "Error", message: "Alert not found" });
    res.status(200).json({ status: "Success", message: "Alert resolved and removed" });
  } catch (err) {
    res.status(500).json({ status: "Error", message: err.message });
  }
});