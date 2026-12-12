import InterviewSession from "../models/InterviewSession.js";
import Job from "../models/Job.js";
import mongoose from "mongoose";
import { evaluateSingleAnswerWithAI } from "../services/aiService.js";

export const generateInterview = async (req, res) => {
  try {
    const { jobId, forceRetake } = req.body;
    const candidateId = req.user._id;

    const query = { candidate: candidateId };
    if (jobId && mongoose.Types.ObjectId.isValid(jobId)) {
      query.job = jobId;
    }

    const existingSession = await InterviewSession.findOne(query).sort({
      updatedAt: -1,
    });

    if (
      !forceRetake &&
      existingSession &&
      existingSession.status === "Completed"
    ) {
      return res.status(200).json({
        sessionId: existingSession._id,
        isCompleted: true,
        status: "Completed",
        overallScore: existingSession.overallScore ?? 0,
        questions: existingSession.questions,
        responses: existingSession.responses || [],
      });
    }

    let session = existingSession;
    if (forceRetake || !session || session.status === "Completed") {
      let questionsList = [
        {
          question:
            "Explain how you structure REST APIs in Express and handle async errors.",
          category: "Backend",
        },
        {
          question:
            "How do React hooks handle re-renders and memory optimization?",
          category: "Frontend",
        },
        {
          question:
            "Explain MongoDB indexing strategies and vector search concepts.",
          category: "Database",
        },
      ];

      if (jobId && mongoose.Types.ObjectId.isValid(jobId)) {
        const activeJob = await Job.findById(jobId);
        if (activeJob?.customQuestions?.length > 0) {
          questionsList = activeJob.customQuestions.map((q) =>
            typeof q === "string" ? { question: q, category: "Technical" } : q,
          );
        }
      }

      session = await InterviewSession.create({
        candidate: candidateId,
        job: mongoose.Types.ObjectId.isValid(jobId) ? jobId : null,
        status: "In Progress",
        questions: questionsList,
        responses: [],
      });
    }

    return res.status(200).json({
      sessionId: session._id,
      isCompleted: false,
      status: session.status,
      questions: session.questions,
    });
  } catch (error) {
    console.error("[GENERATE INTERVIEW ERROR]:", error);
    return res.status(500).json({ message: error.message });
  }
};

export const submitInterviewAnswer = async (req, res) => {
  try {
    const { sessionId, questionIndex, answer, question, questionText } =
      req.body;

    let existing = null;
    let jobTitle = "Software Engineer";
    let resolvedQuestion = questionText || question || "";

    if (sessionId && mongoose.Types.ObjectId.isValid(sessionId)) {
      existing = await InterviewSession.findById(sessionId).populate(
        "job",
        "title",
      );
      if (existing) {
        if (existing.job?.title) {
          jobTitle = existing.job.title;
        }
        if (
          !resolvedQuestion &&
          existing.questions?.[questionIndex]?.question
        ) {
          resolvedQuestion = existing.questions[questionIndex].question;
        }
      }
    }

    const evaluation = await evaluateSingleAnswerWithAI(
      resolvedQuestion,
      answer,
      jobTitle,
    );

    let isCompleted = false;
    let overallScore = evaluation.score;

    if (existing) {
      const totalQuestions = existing.questions?.length || 3;
      const filteredResponses = (existing.responses || []).filter(
        (r) => r.questionIndex !== questionIndex,
      );
      const updatedResponses = [
        ...filteredResponses,
        {
          questionIndex,
          question: resolvedQuestion,
          answer,
          score: evaluation.score,
          feedback: evaluation.feedback,
        },
      ];

      const setFields = {
        responses: updatedResponses,
      };

      if (existing.questions?.[questionIndex]) {
        setFields[`questions.${questionIndex}.candidateAnswer`] = answer;
        setFields[`questions.${questionIndex}.aiScore`] = evaluation.score;
        setFields[`questions.${questionIndex}.feedback`] = evaluation.feedback;
      }

      if (questionIndex >= totalQuestions - 1) {
        isCompleted = true;
        overallScore = Math.round(
          updatedResponses.reduce((sum, r) => sum + (r.score || 0), 0) /
            updatedResponses.length,
        );
        setFields.status = "Completed";
        setFields.overallScore = overallScore;
      }

      await InterviewSession.findByIdAndUpdate(
        sessionId,
        { $set: setFields },
        { new: true },
      );
    }

    return res.status(200).json({
      score: evaluation.score,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
      isCompleted,
      overallScore,
    });
  } catch (error) {
    console.error("[SUBMIT ANSWER ERROR]:", error);
    return res.status(500).json({ message: error.message });
  }
};

export const getMyInterviewSessions = async (req, res) => {
  try {
    const candidateId = req.user._id;
    const sessions = await InterviewSession.find({ candidate: candidateId })
      .populate("job", "title company location type")
      .sort({ updatedAt: -1 });

    return res.status(200).json(sessions);
  } catch (error) {
    console.error("[GET MY SESSIONS ERROR]:", error);
    return res.status(500).json({ message: error.message });
  }
};

export const generateInterviewSession = generateInterview;
export const submitAnswer = submitInterviewAnswer;
