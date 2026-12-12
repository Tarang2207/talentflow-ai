import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

let isQuotaExhausted = false;

const generateWithRetry = async (
  modelName,
  prompt,
  retries = 2,
  delayMs = 1200,
) => {
  if (!genAI || isQuotaExhausted) return null;

  const model = genAI.getGenerativeModel({ model: modelName });

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await model.generateContent(prompt);
    } catch (err) {
      const errMsg = err.message || "";

      if (errMsg.includes("429") || errMsg.includes("Quota exceeded")) {
        if (!isQuotaExhausted) {
          isQuotaExhausted = true;
          console.warn(
            "[GEMINI AI] Daily API quota exhausted (429). Switching to local relevance grader.",
          );
        }
        return null;
      }

      const isTransient503 =
        errMsg.includes("503") || errMsg.includes("high demand");
      if (isTransient503 && attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      } else {
        console.warn("[GEMINI API ERROR]:", errMsg);
        return null;
      }
    }
  }
  return null;
};

/**
 * Extract technical skills dynamically from resume text using Gemini
 */
export const extractSkillsWithAI = async (resumeText) => {
  if (!genAI || isQuotaExhausted || !resumeText || resumeText.length < 20)
    return null;

  try {
    const prompt = `Analyze the following resume text and extract all technical skills, frameworks, programming languages, databases, cloud tools, and libraries mentioned. Return ONLY a valid JSON array of clean strings (e.g., ["React", "Node.js", "MongoDB"]). Do not include code block formatting or explanations.

Resume Text:
${resumeText.slice(0, 4000)}`;

    const result = await generateWithRetry("gemini-2.5-flash", prompt);
    if (!result || !result.response) return null;

    const cleanJson = result.response
      .text()
      .trim()
      .replace(/```json|```/g, "")
      .trim();
    const parsed = JSON.parse(cleanJson);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

/**
 * Calculate candidate-to-job description match percentage using Gemini
 */
export const calculateJobMatchWithAI = async (resumeText, jobDescription) => {
  if (!genAI || isQuotaExhausted || !resumeText || !jobDescription) return null;

  try {
    const prompt = `You are an executive HR AI screener. Evaluate the relevance between this candidate's resume and the job opening description. Return ONLY a valid JSON object with:
1. "matchPercentage": an integer between 0 and 100.
2. "summary": a concise 2-sentence rationale explaining the score.

Do not include markdown code block ticks.

Job Description:
${jobDescription.slice(0, 1500)}

Candidate Resume Text:
${resumeText.slice(0, 3000)}`;

    const result = await generateWithRetry("gemini-2.5-flash", prompt);
    if (!result || !result.response) return null;

    const cleanJson = result.response
      .text()
      .trim()
      .replace(/```json|```/g, "")
      .trim();
    return JSON.parse(cleanJson);
  } catch {
    return null;
  }
};

/**
 * Evaluate a single interview answer strictly against the technical question
 */
export const evaluateSingleAnswerWithAI = async (
  question,
  answer,
  jobTitle = "Software Engineer",
) => {
  const cleanAnswer = (answer || "").trim();

  // Immediate check for blank, gibberish, or "I don't know" responses
  if (isInvalidOrNonAnswer(cleanAnswer)) {
    return {
      score: 5,
      feedback:
        "No valid technical explanation provided. Please answer the question with relevant concepts.",
      strengths: [],
      improvements: [
        "Directly address the technical question asked",
        "Provide concrete concepts, mechanisms, or examples",
      ],
    };
  }

  if (genAI && !isQuotaExhausted) {
    try {
      const prompt = `You are a strict senior technical interviewer hiring for "${jobTitle}".
Grade the candidate's answer strictly based on technical accuracy and relevance to the question asked.
- If the answer is gibberish, off-topic, filler text, or says "I don't know", score between 0 and 15.
- If the answer is vague or only partially right, score between 35 and 65.
- Only score 80+ if the candidate accurately explains the core technical concepts.

Question: ${question}
Candidate Answer: ${cleanAnswer.slice(0, 2000)}

Return ONLY valid JSON without markdown backticks:
{
  "score": <integer 0-100>,
  "feedback": "<1-2 sentence objective evaluation>",
  "strengths": ["<strength 1>"],
  "improvements": ["<improvement 1>"]
}`;

      const result = await generateWithRetry("gemini-2.5-flash", prompt);
      if (result && result.response) {
        const cleanJson = result.response
          .text()
          .trim()
          .replace(/```json|```/g, "")
          .trim();
        const parsed = JSON.parse(cleanJson);
        if (typeof parsed.score === "number") {
          return {
            score: Math.min(100, Math.max(0, Math.round(parsed.score))),
            feedback: parsed.feedback || "Answer evaluated.",
            strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
            improvements: Array.isArray(parsed.improvements)
              ? parsed.improvements
              : [],
          };
        }
      }
    } catch (err) {
      console.warn("[GEMINI SINGLE EVAL FALLBACK]:", err.message);
    }
  }

  return evaluateSingleAnswerLocalFallback(question, cleanAnswer);
};

const isInvalidOrNonAnswer = (text) => {
  if (!text || text.length < 15) return true;

  const lower = text.toLowerCase();
  const nonAnswerPhrases = [
    "i don't know",
    "i dont know",
    "idk",
    "no idea",
    "not sure",
    "skip",
    "nothing",
    "anything",
    "asdf",
    "qwerty",
    "test answer",
  ];
  if (
    nonAnswerPhrases.some(
      (phrase) => lower === phrase || lower.startsWith(phrase + " "),
    )
  ) {
    return true;
  }

  // Detect keyboard mash or repeated single character (e.g., "aaaaaaaaaaaa")
  const uniqueChars = new Set(lower.replace(/\s+/g, "")).size;
  if (uniqueChars < 5) return true;

  const words = lower.split(/\s+/).filter(Boolean);
  if (words.length < 3) return true;

  return false;
};

const evaluateSingleAnswerLocalFallback = (question = "", answer = "") => {
  const stopWords = new Set([
    "explain",
    "what",
    "how",
    "does",
    "your",
    "with",
    "from",
    "that",
    "this",
    "into",
    "when",
    "where",
    "which",
    "their",
    "about",
    "between",
    "using",
    "used",
  ]);

  const questionKeywords = question
    .toLowerCase()
    .replace(/[^a-z0-9\s.#+-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));

  const lowerAnswer = answer.toLowerCase();
  const matchedKeywords = questionKeywords.filter((kw) =>
    lowerAnswer.includes(kw),
  );

  // Off-topic text that shares zero keywords with the question gets a low score
  if (questionKeywords.length > 0 && matchedKeywords.length === 0) {
    return {
      score: 15,
      feedback:
        "Your response does not address the key concepts asked in this question.",
      strengths: [],
      improvements: [
        `Focus specifically on: ${questionKeywords.slice(0, 3).join(", ")}`,
      ],
    };
  }

  const keywordRatio =
    questionKeywords.length > 0
      ? matchedKeywords.length / questionKeywords.length
      : 0.4;
  const wordCount = answer.split(/\s+/).filter(Boolean).length;
  const depthBonus = Math.min(20, Math.floor(wordCount / 4));

  const score = Math.min(
    92,
    Math.max(25, Math.round(30 + keywordRatio * 45 + depthBonus)),
  );

  return {
    score,
    feedback:
      score >= 70
        ? `Solid explanation covering key concepts (${matchedKeywords.slice(0, 3).join(", ")}).`
        : "Partially relevant answer, but missing deeper technical details.",
    strengths:
      matchedKeywords.length > 0
        ? [`Referenced ${matchedKeywords.slice(0, 3).join(", ")}`]
        : [],
    improvements:
      score < 70
        ? ["Include more specific technical mechanisms and examples"]
        : ["Add a concrete code or architecture example to strengthen further"],
  };
};

/**
 * Evaluate full multi-question technical assessment
 */
export const evaluateAssessmentWithAI = async (
  jobTitle,
  jobDescription,
  QnA,
) => {
  if (!QnA || QnA.length === 0) {
    return {
      overallScore: 0,
      feedbackSummary: "No answers were submitted for evaluation.",
    };
  }

  const results = await Promise.all(
    QnA.map((item) =>
      evaluateSingleAnswerWithAI(item.question, item.answer, jobTitle),
    ),
  );

  const avgScore = Math.round(
    results.reduce((sum, r) => sum + r.score, 0) / results.length,
  );

  return {
    overallScore: avgScore,
    feedbackSummary: results.map((r) => r.feedback).join(" "),
  };
};
