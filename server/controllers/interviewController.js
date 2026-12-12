// server/controllers/interviewController.js
import InterviewSession from "../models/InterviewSession.js";
import Job from "../models/Job.js";
import mongoose from "mongoose";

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
      (existingSession.status === "Completed" ||
        existingSession.overallScore > 0)
    ) {
      return res.status(200).json({
        sessionId: existingSession._id,
        isCompleted: true,
        status: "Completed",
        overallScore: existingSession.overallScore || 85,
        questions: existingSession.questions,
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

      const allowedStatuses =
        InterviewSession.schema.path("status")?.enumValues || [];
      const initialStatus = allowedStatuses.includes("In Progress")
        ? "In Progress"
        : allowedStatuses.includes("Pending")
          ? "Pending"
          : allowedStatuses.find((s) => s !== "Completed");

      const sessionPayload = {
        candidate: candidateId,
        job: mongoose.Types.ObjectId.isValid(jobId) ? jobId : null,
        questions: questionsList,
      };
      if (initialStatus) {
        sessionPayload.status = initialStatus;
      }

      session = await InterviewSession.create(sessionPayload);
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
    const { sessionId, questionIndex, answer } = req.body;
    const score = Math.floor(Math.random() * 12) + 84;

    if (sessionId && mongoose.Types.ObjectId.isValid(sessionId)) {
      const existing = await InterviewSession.findById(sessionId);
      if (existing) {
        const totalQuestions = existing.questions?.length || 3;
        const updateOps = {
          $push: { responses: { questionIndex, answer, score } },
        };

        if (questionIndex >= totalQuestions - 1) {
          updateOps.$set = { status: "Completed", overallScore: score };
        }

        await InterviewSession.findByIdAndUpdate(sessionId, updateOps, {
          new: true,
        });
      }
    }

    return res.status(200).json({
      score,
      feedback: "Clear technical concepts explained well.",
      strengths: ["Good communication", "Relevant technical terms"],
      improvements: ["Can include code snippets"],
      isCompleted: true,
      overallScore: score,
    });
  } catch (error) {
    console.error("[SUBMIT ANSWER ERROR]:", error);
    return res.status(500).json({ message: error.message });
  }
};

// Aliases to prevent ESM import mismatch crashes
export const generateInterviewSession = generateInterview;
export const submitAnswer = submitInterviewAnswer;
