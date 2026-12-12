# 🤖 TalentFlow AI

**RAG-Powered Semantic Resume Matching & Automated AI Technical Screening Platform**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel)](https://talentflow-ai-seven.vercel.app)
[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Gemini AI](https://img.shields.io/badge/AI%20Engine-Google%20Gemini-4F46E5?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

**TalentFlow AI** is an end-to-end full-stack recruitment and technical screening platform built on the MERN stack. Candidates upload PDF/DOCX resumes to receive instant semantic skill parsing and AI-led technical interviews, while recruiters review ranked candidate leaderboards, inspect per-question AI grading breakdowns, and manage hiring pipelines in real time.

🔗 **Live Application:** [https://talentflow-ai-seven.vercel.app](https://talentflow-ai-seven.vercel.app)

---

## ✨ Key Features

### 🎯 Candidate Portal (`/candidate`)

- **Resume Upload & AI Skill Extraction:** Upload PDF or DOCX resumes to automatically extract technical skills and index candidate profiles for semantic job matching.
- **Live Application & Hiring Status Tracker:** View all attempted assessments, average AI technical scores, and real-time recruiter decisions (`Pending`, `Shortlisted`, `Rejected`, `Hired`).
- **Per-Question AI Feedback Modal:** Inspect submitted answers alongside per-question scores and detailed AI evaluation notes.
- **Smart Role Feed:** Search open roles by job title, company, or required skills with dynamic assessment status indicators (`Start AI Assessment` vs. `View / Retake`).

### 📊 Recruiter Dashboard (`/recruiter`)

- **Ranked Match Leaderboard:** View candidates automatically ranked by semantic similarity and AI technical screening scores while preserving global rank order across filters.
- **Pipeline Filtering & Search:** Filter applicants by status (`All`, `Pending`, `Shortlisted`, `Rejected`, `Hired`) or search by candidate name and extracted skills.
- **Resilient Resume Viewer:** Preview candidate PDF resumes directly in-app with an automatic fallback to parsed raw text when ephemeral cloud storage clears older uploads.
- **Detailed Q&A Audit:** Review every candidate's interview transcript, individual question scores, and AI grading rationale before updating hiring statuses.

### 🧠 AI Screening & Evaluation Engine

- **384-Dimensional Vector Matching:** Embeds candidate resumes and job descriptions to compute cosine similarity match percentages.
- **Dynamic Interview Generation:** Generates role- and resume-tailored technical screening questions using Google Gemini.
- **Strict Per-Question Grading:** Evaluates free-text technical responses with structured scoring, constructive feedback, and deterministic fallback scoring for high availability.

### 🎨 Modern UI/UX & Theme System

- **Persistent Light & Dark Mode:** Global theme switcher (`useThemeStore` backed by `localStorage`) accessible from the top navigation bar across every screen.
- **Interactive Motion & Micro-Interactions:** Features route transitions, scroll-triggered reveals, a top scroll progress indicator, a cursor-following radial spotlight, and staggered card animations.
- **Role-Based Access Control:** Protected routes and smart role-mismatch banners prevent accidental cross-portal navigation between `Candidate` and `Recruiter` accounts.

---

## 🛠️ Tech Stack

| Layer          | Technologies                                                                                 |
| :------------- | :------------------------------------------------------------------------------------------- |
| **Frontend**   | React, Vite, Tailwind CSS, React Router, Zustand, Axios, Lucide React                        |
| **Backend**    | Node.js (ES Modules), Express.js, Mongoose, JWT (`bcryptjs`), Multer                         |
| **AI & NLP**   | Google Gemini API, 384-D Vector Embeddings, Cosine Similarity Ranking, PDF/DOCX Text Parsing |
| **Database**   | MongoDB Atlas                                                                                |
| **Deployment** | Vercel (Frontend), Render (Backend API & Storage)                                            |

---

## 📂 Project Structure

```text
talentflow-ai/
├── client/                          # React + Vite Frontend
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js             # Configured Axios instance with JWT interceptors
│   │   ├── components/
│   │   │   ├── Navbar.jsx           # Top navigation bar with theme switcher
│   │   │   ├── ProtectedRoute.jsx   # Role-based route guard (Candidate / Recruiter)
│   │   │   └── ThemeToggle.jsx      # Reusable Light / Dark mode toggle button
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx         # Dual-role Sign In & Registration screen
│   │   │   ├── CandidatePortal.jsx  # Resume upload, skills, & application tracker
│   │   │   ├── InterviewPage.jsx    # Interactive step-by-step AI technical interview
│   │   │   └── RecruiterDashboard.jsx # Ranked leaderboard, filters, & Q&A review
│   │   ├── store/
│   │   │   ├── useAuthStore.js      # Zustand authentication & session state
│   │   │   └── useThemeStore.js     # Zustand Light/Dark theme persistence
│   │   └── App.jsx                  # Root router, Home landing page, & global styles
│
└── server/                          # Node.js + Express Backend
    ├── controllers/                 # Route handlers for auth, jobs, resumes, & interviews
    ├── middleware/                  # JWT authentication & role authorization middleware
    ├── models/                      # Mongoose schemas (User, Job, Resume, InterviewSession)
    ├── routes/                      # REST API route definitions
    ├── services/                    # Gemini AI integration, embeddings, & fallback scoring
    ├── uploads/                     # Local PDF/DOCX upload directory
    └── server.js                    # Express app entry point
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** (Local instance or MongoDB Atlas URI)
- **Google Gemini API Key**

### 1. Clone the Repository

```bash
git clone [https://github.com/Tarang2207/talentflow-ai.git](https://github.com/Tarang2207/talentflow-ai.git)
cd talentflow-ai
```

### 2. Configure Backend Environment Variables

Create a `.env` file inside the **`server/`** directory:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
GEMINI_API_KEY=your_google_gemini_api_key
CLIENT_URL=http://localhost:5173
```

### 3. Configure Frontend Environment Variables

Create a `.env` file inside the **`client/`** directory:

```env
VITE_BACKEND_URL=http://localhost:5001
```

### 4. Install Dependencies & Run Locally

Open two terminals (one for `server` and one for `client`):

```bash
# Terminal 1: Start Backend Server
cd server
npm install
npm run dev
```

```bash
# Terminal 2: Start Frontend Dev Server
cd client
npm install
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## 🔌 Core API Endpoints

| Method | Endpoint                      | Access    | Description                                                   |
| :----- | :---------------------------- | :-------- | :------------------------------------------------------------ |
| `POST` | `/api/auth/register`          | Public    | Register a new `Candidate` or `Recruiter` account             |
| `POST` | `/api/auth/login`             | Public    | Authenticate user and return JWT token                        |
| `GET`  | `/api/jobs`                   | Protected | Fetch all published job openings                              |
| `POST` | `/api/jobs`                   | Recruiter | Create a new job opening                                      |
| `POST` | `/api/resumes/upload`         | Candidate | Upload PDF/DOCX resume, extract skills, & generate embeddings |
| `GET`  | `/api/resumes/my-resume`      | Candidate | Retrieve the active candidate's parsed resume                 |
| `POST` | `/api/interviews/generate`    | Protected | Generate AI technical screening questions for a job & resume  |
| `POST` | `/api/interviews/submit`      | Protected | Submit an interview answer for per-question Gemini evaluation |
| `GET`  | `/api/interviews/my-sessions` | Candidate | Fetch the candidate's assessment history & recruiter statuses |
