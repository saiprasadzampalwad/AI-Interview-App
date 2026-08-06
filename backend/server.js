import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import Interview from "./models/Interview.js";
import User from "./models/User.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ai-interview-app";

app.use(cors({ origin: ["http://localhost:5173", "http://localhost:4173", "http://127.0.0.1:5173"] }));
app.use(express.json({ limit: "10mb" }));

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected successfully to:", MONGO_URI))
  .catch((err) => console.error("❌ MongoDB connection error:", err.message));

// ── AUTH ROUTES ─────────────────────────────────────────────────────────────
// POST /api/auth/signup
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: "Username, email, and password are required." });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }

    const user = new User({
      username,
      email: email.toLowerCase(),
      password, // Simple clear auth for demo app
    });

    const savedUser = await user.save();
    res.status(201).json({
      _id: savedUser._id,
      username: savedUser.username,
      email: savedUser.email,
      createdAt: savedUser.createdAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── INTERVIEW ROUTES ────────────────────────────────────────────────────────
// GET all interviews (with optional userId, role, type filter)
app.get("/api/interviews", async (req, res) => {
  try {
    const { userId, role, type, limit = 100 } = req.query;
    const filter = {};
    if (userId) filter.userId = userId;
    if (role) filter.role = { $regex: role, $options: "i" };
    if (type) filter.interviewType = type;

    const interviews = await Interview.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .select("-questions.suggestion");
    res.json(interviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create interview
app.post("/api/interviews", async (req, res) => {
  try {
    const interview = new Interview(req.body);
    const saved = await interview.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET single interview
app.get("/api/interviews/:id", async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ error: "Not found" });
    res.json(interview);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update interview
app.put("/api/interviews/:id", async (req, res) => {
  try {
    const interview = await Interview.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!interview) return res.status(404).json({ error: "Not found" });
    res.json(interview);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE interview
app.delete("/api/interviews/:id", async (req, res) => {
  try {
    await Interview.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH toggle favourite
app.patch("/api/interviews/:id/favourite", async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ error: "Not found" });
    interview.favourite = !interview.favourite;
    await interview.save();
    res.json({ favourite: interview.favourite });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET dashboard stats
app.get("/api/stats", async (req, res) => {
  try {
    const { userId } = req.query;
    const filter = userId ? { userId } : {};

    const total = await Interview.countDocuments(filter);
    const withReport = await Interview.countDocuments({
      ...filter,
      "feedbackReport.overallScore": { $exists: true, $gt: 0 },
    });

    const agg = await Interview.aggregate([
      { $match: { ...filter, "feedbackReport.overallScore": { $exists: true, $gt: 0 } } },
      {
        $group: {
          _id: null,
          avgScore: { $avg: "$feedbackReport.overallScore" },
          maxScore: { $max: "$feedbackReport.overallScore" },
        },
      },
    ]);

    const byType = await Interview.aggregate([
      { $match: filter },
      { $group: { _id: "$interviewType", count: { $sum: 1 } } },
    ]);

    const byRole = await Interview.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
          avgScore: { $avg: "$feedbackReport.overallScore" },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    const recent = await Interview.find({
      ...filter,
      "feedbackReport.overallScore": { $exists: true, $gt: 0 },
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("role feedbackReport.overallScore createdAt interviewType");

    res.json({
      total,
      completed: withReport,
      avgScore: agg[0]?.avgScore?.toFixed(1) || 0,
      maxScore: agg[0]?.maxScore || 0,
      byType,
      byRole,
      recent,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
