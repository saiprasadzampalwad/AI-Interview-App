import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Interview from './models/Interview.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ai-interview-app';

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }));
app.use(express.json({ limit: '10mb' }));

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ── GET all interviews (with optional filter) ──────────────────────────────
app.get('/api/interviews', async (req, res) => {
  try {
    const { role, type, limit = 50 } = req.query;
    const filter = {};
    if (role) filter.role = { $regex: role, $options: 'i' };
    if (type) filter.interviewType = type;
    const interviews = await Interview.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .select('-questions.suggestion'); // lean list
    res.json(interviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST create interview ──────────────────────────────────────────────────
app.post('/api/interviews', async (req, res) => {
  try {
    const interview = new Interview(req.body);
    const saved = await interview.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── GET single interview ───────────────────────────────────────────────────
app.get('/api/interviews/:id', async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ error: 'Not found' });
    res.json(interview);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PUT update interview ───────────────────────────────────────────────────
app.put('/api/interviews/:id', async (req, res) => {
  try {
    const interview = await Interview.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!interview) return res.status(404).json({ error: 'Not found' });
    res.json(interview);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── DELETE interview ───────────────────────────────────────────────────────
app.delete('/api/interviews/:id', async (req, res) => {
  try {
    await Interview.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH toggle favourite ─────────────────────────────────────────────────
app.patch('/api/interviews/:id/favourite', async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ error: 'Not found' });
    interview.favourite = !interview.favourite;
    await interview.save();
    res.json({ favourite: interview.favourite });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET dashboard stats ────────────────────────────────────────────────────
app.get('/api/stats', async (req, res) => {
  try {
    const total = await Interview.countDocuments();
    const withReport = await Interview.countDocuments({ 'feedbackReport.overallScore': { $exists: true, $gt: 0 } });
    const agg = await Interview.aggregate([
      { $match: { 'feedbackReport.overallScore': { $exists: true, $gt: 0 } } },
      { $group: { _id: null, avgScore: { $avg: '$feedbackReport.overallScore' }, maxScore: { $max: '$feedbackReport.overallScore' } } }
    ]);
    const byType = await Interview.aggregate([
      { $group: { _id: '$interviewType', count: { $sum: 1 } } }
    ]);
    const byRole = await Interview.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 }, avgScore: { $avg: '$feedbackReport.overallScore' } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    const recent = await Interview.find({ 'feedbackReport.overallScore': { $exists: true, $gt: 0 } })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('role feedbackReport.overallScore createdAt interviewType');

    res.json({
      total,
      completed: withReport,
      avgScore: agg[0]?.avgScore?.toFixed(1) || 0,
      maxScore: agg[0]?.maxScore || 0,
      byType,
      byRole,
      recent
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
