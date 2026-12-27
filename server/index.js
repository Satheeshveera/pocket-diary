const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));

// 1. Schemas
const transactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

const noteSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Transaction = mongoose.model('Transaction', transactionSchema);
const Note = mongoose.model('Note', noteSchema);

// 2. Transaction Routes
app.get('/api/transactions', async (req, res) => {
  const data = await Transaction.find().sort({ date: -1 });
  res.json(data);
});

app.post('/api/transactions', async (req, res) => {
  const item = await Transaction.create(req.body);
  res.status(201).json(item);
});

app.delete('/api/transactions/:id', async (req, res) => {
  await Transaction.findByIdAndDelete(req.params.id);
  res.json({ id: req.params.id });
});

// 3. Notes Routes
app.get('/api/notes', async (req, res) => {
  const data = await Note.find().sort({ createdAt: -1 });
  res.json(data);
});

app.post('/api/notes', async (req, res) => {
  const note = await Note.create(req.body);
  res.status(201).json(note);
});

app.delete('/api/notes/:id', async (req, res) => {
  await Note.findByIdAndDelete(req.params.id);
  res.json({ id: req.params.id });
});

// 4. Connect DB & Start Server
const PORT = process.env.PORT || 5000;
// mongoose.connect(process.env.MONGODB_URI)
//   .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
//   .catch((err) => console.error('DB Error:', err));
mongoose.connect(process.env.MONGODB_URI, { family: 4 })
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((err) => console.error('DB Error:', err));