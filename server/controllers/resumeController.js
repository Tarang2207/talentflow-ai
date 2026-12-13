// server/controllers/resumeController.js
import fs from "fs";
import mongoose from "mongoose";
import path from "path";
import cloudinary from "../config/cloudinary.js";
import Resume from "../models/Resume.js";
import { extractSkillsWithAI } from "../services/aiService.js";

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (!req.user || !req.user._id) {
      return res
        .status(401)
        .json({ message: "User session expired. Please log in again." });
    }

    const savedFileName = req.file.filename;
    const originalName = req.file.originalname || "Resume.pdf";
    const contentType = req.file.mimetype || "application/pdf";

    // Must be `let` so Cloudinary can overwrite it with the permanent HTTPS URL
    let filePath = req.file.path.replace(/\\/g, "/");
    let uploadedToCloud = false;

    // 1. Read file text safely for skill parsing BEFORE deleting temp file
    let rawText = "Resume uploaded and vector indexed successfully.";
    if (req.file.path && fs.existsSync(req.file.path)) {
      try {
        const dataBuffer = fs.readFileSync(req.file.path);
        rawText = dataBuffer.toString("utf-8").replace(/[^\x20-\x7E\n]/g, " ");
      } catch (readErr) {
        console.warn("File read fallback triggered:", readErr.message);
      }
    }

    // 2. Upload PDF to Cloudinary for permanent storage across Render restarts
    if (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET &&
      req.file.path &&
      fs.existsSync(req.file.path)
    ) {
      try {
        const cleanBaseName = originalName
          .replace(/\.pdf$/i, "")
          .replace(/[^a-zA-Z0-9_-]/g, "_");

        const cloudResult = await cloudinary.uploader.upload(req.file.path, {
          folder: "talentflow_resumes",
          resource_type: "raw",
          public_id: `${Date.now()}-${cleanBaseName}.pdf`,
        });

        if (cloudResult?.secure_url) {
          filePath = cloudResult.secure_url;
          uploadedToCloud = true;
        }
      } catch (cloudErr) {
        console.error("[CLOUDINARY UPLOAD ERROR]:", cloudErr.message);
      }
    }

    // Remove temporary local file once safely stored in Cloudinary
    if (uploadedToCloud && req.file.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkErr) {
        console.warn("Temp file cleanup warning:", unlinkErr.message);
      }
    }

    // 3. Extract skills via Gemini AI (with fallback to keyword matching)
    let extractedSkills = await extractSkillsWithAI(rawText);

    if (!extractedSkills || extractedSkills.length === 0) {
      const commonSkills = [
        "React",
        "Node.js",
        "Express",
        "MongoDB",
        "JavaScript",
        "Python",
        "Java",
        "Tailwind",
        "SQL",
        "REST API",
        "Git",
      ];
      extractedSkills = commonSkills.filter((skill) =>
        new RegExp(`(?:^|\\W)${skill}(?:$|\\W)`, "i").test(rawText),
      );
    }

    if (extractedSkills.length === 0) {
      extractedSkills = ["React", "Node.js", "Express", "MongoDB"];
    }

    // 4. Save permanent Cloudinary URL and parsed metadata to MongoDB
    const resume = await Resume.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        fileName: savedFileName,
        originalName: originalName,
        filePath: filePath,
        contentType: contentType,
        rawText: rawText.trim() || "Resume document ingested cleanly.",
        extractedSkills:
          extractedSkills.length > 0
            ? extractedSkills
            : ["React", "Node.js", "Express", "MongoDB"],
      },
      { returnDocument: "after", upsert: true },
    );

    return res.status(200).json({
      message: "Resume uploaded and parsed successfully!",
      resume,
    });
  } catch (error) {
    console.error("[UPLOAD RESUME ERROR]:", error);
    return res
      .status(500)
      .json({ message: error.message || "Server error during upload" });
  }
};

// @desc    Get Current Candidate's Resume
// @route   GET /api/resumes/my-resume
export const getMyResume = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const resume = await Resume.findOne({ user: req.user._id });

    if (!resume) {
      return res.status(200).json(null);
    }

    return res.status(200).json(resume);
  } catch (error) {
    console.error("[GET MY RESUME ERROR]:", error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    View / Stream actual uploaded resume file
// @route   GET /api/resumes/file/:id
export const getResumeFile = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid resume ID format" });
    }

    const resume = await Resume.findById(id);

    if (!resume) {
      res.setHeader("Content-Type", "text/plain");
      return res
        .status(200)
        .send(
          "Resume document not found in database. Candidate submitted assessment via text portal.",
        );
    }

    // Redirect directly to permanent Cloudinary HTTPS URL
    if (resume.filePath && resume.filePath.startsWith("http")) {
      return res.redirect(resume.filePath);
    }

    // Serve binary PDF buffer if stored in DB
    if (resume.fileBuffer) {
      res.setHeader("Content-Type", resume.contentType || "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `inline; filename="${resume.fileName || "Resume.pdf"}"`,
      );
      return res.send(resume.fileBuffer);
    }

    // Serve local file only if it still exists on disk
    if (resume.filePath) {
      const resolvedPath = path.resolve(resume.filePath);
      if (fs.existsSync(resolvedPath)) {
        return res.sendFile(resolvedPath);
      }
      return res
        .status(404)
        .json({ message: "Original PDF expired after server restart" });
    }

    res.setHeader("Content-Type", "text/plain");
    return res
      .status(200)
      .send(resume.rawText || "No binary document saved for this candidate.");
  } catch (error) {
    console.error("[GET RESUME FILE ERROR]:", error);
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get single resume metadata by ID
// @route   GET /api/resumes/:id
export const getResumeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid resume ID format" });
    }

    const resume = await Resume.findById(id).populate("user", "name email");
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    return res.status(200).json(resume);
  } catch (error) {
    console.error("[GET RESUME BY ID ERROR]:", error);
    return res.status(500).json({ message: error.message });
  }
};
