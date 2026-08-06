import { GoogleGenerativeAI } from "@google/generative-ai";

export const MISSING_API_KEY_MESSAGE =
  "API key is missing. Add VITE_GEMINI_API_KEY to your .env file and restart the app.";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || "");

function ensureApiKey() {
  if (!import.meta.env.VITE_GEMINI_API_KEY) throw new Error(MISSING_API_KEY_MESSAGE);
}

async function callGemini(prompt) {
  ensureApiKey();
  const model = genAI.getGenerativeModel({
    model: "gemini-3.5-flash",
    generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
  });
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  if (!text) throw new Error("No content returned from API.");
  return text;
}

function parseJsonResponse(text) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Could not parse API response as JSON.");
    return JSON.parse(match[0]);
  }
}

export async function generateInterviewSession(formData) {
  const prompt = `
You are an expert interview coach.
Return only valid JSON with this shape:
{
  "headline": "short title",
  "interviewTone": "short sentence",
  "prepChecklist": ["item"],
  "questions": [
    {
      "id": "q1",
      "question": "text",
      "skill": "skill area",
      "intent": "what the interviewer is checking",
      "answerTip": "how to answer strongly"
    }
  ]
}

Create ${formData.questionCount} interview questions for:
- Role: ${formData.role}
- Experience: ${formData.experience}
- Target company: ${formData.company || "General interview"}
- Interview type: ${formData.interviewType}
- Focus areas: ${formData.focusAreas || "General fundamentals"}
- Difficulty: ${formData.difficulty}
${formData.jobDescription ? `- Target Job Description / Resume context: ${formData.jobDescription}` : ""}

Keep the questions practical, varied, and realistic. Tailor questions specifically to the target role and job description if provided.
`;
  const parsed = parseJsonResponse(await callGemini(prompt));
  return {
    headline: parsed.headline || `${formData.role} interview practice`,
    interviewTone: parsed.interviewTone || "Balanced practice round with realistic questions.",
    prepChecklist: Array.isArray(parsed.prepChecklist) ? parsed.prepChecklist : [],
    questions: Array.isArray(parsed.questions) ? parsed.questions : [],
  };
}

export async function generateAnswerSuggestion({ role, question, answer }) {
  const prompt = `
You are helping a candidate improve one interview answer.
Return only valid JSON:
{
  "suggestion": "2-4 sentence rewrite guidance",
  "strongPoints": ["point"],
  "missingPoints": ["point"]
}

Role: ${role}
Question: ${question}
Current answer: ${answer || "No answer written yet."}
`;
  const parsed = parseJsonResponse(await callGemini(prompt));
  return {
    suggestion: parsed.suggestion || "Add a clearer structure with a stronger example.",
    strongPoints: Array.isArray(parsed.strongPoints) ? parsed.strongPoints : [],
    missingPoints: Array.isArray(parsed.missingPoints) ? parsed.missingPoints : [],
  };
}

export async function generateFollowUpQuestion({ role, question, answer }) {
  const prompt = `
You are an interviewer doing a live interview.
The candidate just answered a question. Ask ONE sharp follow-up question based on their answer.
Return only valid JSON:
{ "followUp": "your follow-up question here" }

Role: ${role}
Original question: ${question}
Candidate answer: ${answer || "No answer given yet."}
`;
  const parsed = parseJsonResponse(await callGemini(prompt));
  return parsed.followUp || "Can you elaborate further on that point?";
}

export async function generateFeedbackReport({ role, experience, company, questions }) {
  const formattedQuestions = questions
    .map((item, i) => `\nQuestion ${i + 1}: ${item.question}\nSkill: ${item.skill}\nAnswer: ${item.answer || "No answer submitted."}`)
    .join("\n");

  const prompt = `
You are an interview evaluator.
Return only valid JSON with this shape:
{
  "overallScore": 0,
  "summary": "2-3 sentence summary",
  "hiringSignal": "Strong fit | Needs work | Mixed signal",
  "strengths": ["point"],
  "improvements": ["point"],
  "nextSteps": ["point"],
  "questionFeedback": [
    {
      "id": "q1",
      "score": 0,
      "feedback": "specific feedback",
      "betterAnswerIdea": "what to improve next time"
    }
  ]
}

Candidate role: ${role}
Experience: ${experience}
Target company: ${company || "General interview"}

Evaluate the following responses:
${formattedQuestions}
`;
  const parsed = parseJsonResponse(await callGemini(prompt));
  return {
    overallScore: Number(parsed.overallScore) || 0,
    summary: parsed.summary || "The answers need more detail and structure.",
    hiringSignal: parsed.hiringSignal || "Mixed signal",
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
    nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : [],
    questionFeedback: Array.isArray(parsed.questionFeedback) ? parsed.questionFeedback : [],
  };
}
