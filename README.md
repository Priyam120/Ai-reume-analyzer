# 🤖 AI Resume Analyzer

A full-stack AI-powered resume analyzer built with React + Flask.

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, Tailwind CSS, React Router, Axios |
| Backend   | Python Flask, SQLite                |
| AI/NLP    | pdfplumber, NLTK, scikit-learn      |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.9+

---

### 1. Clone / Extract the project

```bash
cd ai-resume-analyzer
```

---

### 2. Start the Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Backend runs at: **http://localhost:5000**

---

### 3. Start the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:3000**

---

## 📁 Project Structure

```
ai-resume-analyzer/
├── backend/
│   ├── app.py              # Flask API server
│   ├── requirements.txt    # Python dependencies
│   └── uploads/            # Uploaded resumes (auto-created)
│
└── frontend/
    ├── src/
    │   ├── App.jsx          # Root component + routing
    │   ├── main.jsx         # React entry point
    │   ├── index.css        # Tailwind + custom styles
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Upload.jsx
    │   │   └── Analysis.jsx
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── ScoreRing.jsx
    │   │   └── SkillBadge.jsx
    │   └── utils/
    │       ├── api.js       # Axios instance
    │       └── AuthContext.jsx
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── index.html
```

---

## ✨ Features

| Feature              | Description                                      |
|----------------------|--------------------------------------------------|
| 🔐 Auth              | Register / Login with JWT tokens                 |
| 📄 Resume Upload     | PDF upload with text extraction (pdfplumber)     |
| 🔍 Skills Detection  | Matches 50+ tech/soft skills from resume text    |
| 🎓 Education         | Extracts education-related lines                 |
| 💼 Experience        | Extracts work experience lines                   |
| 📊 Resume Score      | Scores resume 0–100 based on completeness        |
| 🎯 Job Matching      | Paste job description → see match % + keywords   |
| 📈 Dashboard         | View all resumes with stats and scores           |

---

## 🔌 API Endpoints

| Method | Endpoint              | Auth | Description            |
|--------|-----------------------|------|------------------------|
| POST   | `/api/register`       | ❌   | Create account         |
| POST   | `/api/login`          | ❌   | Login                  |
| GET    | `/api/me`             | ✅   | Current user info      |
| POST   | `/api/upload`         | ✅   | Upload + analyze PDF   |
| GET    | `/api/resumes`        | ✅   | List all resumes       |
| GET    | `/api/resumes/:id`    | ✅   | Get single resume      |
| DELETE | `/api/resumes/:id`    | ✅   | Delete resume          |
| POST   | `/api/match`          | ✅   | Job description match  |

---

## 🛠️ Troubleshooting

**CORS errors** → Make sure backend is running on port 5000

**PDF text empty** → Some scanned PDFs don't have selectable text; use text-based PDFs

**NLTK errors** → Run `python -c "import nltk; nltk.download('all')"` once

---

## 📝 Notes

- Database: SQLite file `resume_analyzer.db` is auto-created in `backend/`
- Uploaded PDFs are stored in `backend/uploads/`
- JWT tokens expire after 7 days
