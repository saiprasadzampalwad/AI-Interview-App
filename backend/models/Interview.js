import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
  userId: { type: String, index: true },
  role: String,
  experience: String,
  company: String,
  interviewType: String,
  focusAreas: String,
  difficulty: String,
  questionCount: Number,
  headline: String,
  interviewTone: String,
  prepChecklist: [String],
  favourite: { type: Boolean, default: false },
  timeTaken: Number, // seconds
  questions: [{
    id: String,
    question: String,
    skill: String,
    intent: String,
    answerTip: String,
    answer: String,
    timeTaken: Number,
    suggestionLoading: Boolean,
    suggestion: {
      suggestion: String,
      strongPoints: [String],
      missingPoints: [String]
    }
  }],
  feedbackReport: {
    overallScore: Number,
    summary: String,
    hiringSignal: String,
    strengths: [String],
    improvements: [String],
    nextSteps: [String],
    questionFeedback: [{
      id: String,
      score: Number,
      feedback: String,
      betterAnswerIdea: String
    }]
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

interviewSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('Interview', interviewSchema);
