from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import hashlib
import jwt
import datetime
import os
import pdfplumber
import re
import json
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('punkt_tab', quiet=True)

app = Flask(__name__)
CORS(app)

SECRET_KEY = "resume_analyzer_secret_2024"
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ── Database ──────────────────────────────────────────────────────────────────

def get_db():
    conn = sqlite3.connect("resume_analyzer.db")
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS resumes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            filename TEXT NOT NULL,
            extracted_text TEXT,
            analysis_result TEXT,
            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)
    conn.commit()
    conn.close()

init_db()

# ── Helpers ───────────────────────────────────────────────────────────────────

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def generate_token(user_id, username):
    payload = {
        "user_id": user_id,
        "username": username,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")

def verify_token(token):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except:
        return None

def get_current_user(request):
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return None
    token = auth[7:]
    return verify_token(token)

# ── Analysis Logic ────────────────────────────────────────────────────────────

SKILLS_LIST = [
    "python", "java", "javascript", "typescript", "react", "angular", "vue",
    "node", "flask", "django", "fastapi", "sql", "mysql", "postgresql", "mongodb",
    "redis", "aws", "azure", "gcp", "docker", "kubernetes", "git", "linux",
    "machine learning", "deep learning", "tensorflow", "pytorch", "scikit-learn",
    "data analysis", "pandas", "numpy", "matplotlib", "tableau", "power bi",
    "html", "css", "tailwind", "bootstrap", "rest api", "graphql", "microservices",
    "agile", "scrum", "jira", "ci/cd", "devops", "testing", "selenium", "jest",
    "c++", "c#", "go", "rust", "swift", "kotlin", "php", "ruby", "scala",
    "excel", "word", "powerpoint", "communication", "leadership", "teamwork"
]

EDUCATION_KEYWORDS = [
    "bachelor", "master", "phd", "doctorate", "degree", "university", "college",
    "institute", "b.tech", "m.tech", "b.e", "m.e", "b.sc", "m.sc", "mba",
    "bca", "mca", "diploma", "certification", "graduate", "postgraduate",
    "engineering", "computer science", "information technology", "gpa", "cgpa"
]

EXPERIENCE_KEYWORDS = [
    "experience", "worked", "developed", "built", "designed", "implemented",
    "managed", "led", "created", "maintained", "optimized", "improved",
    "intern", "internship", "engineer", "developer", "analyst", "manager",
    "years", "months", "project", "team", "company", "organization", "startup"
]

def extract_text_from_pdf(filepath):
    text = ""
    try:
        with pdfplumber.open(filepath) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        text = f"Error extracting text: {str(e)}"
    return text.strip()

def extract_skills(text):
    text_lower = text.lower()
    found = [s for s in SKILLS_LIST if s in text_lower]
    return list(set(found))

def extract_education(text):
    text_lower = text.lower()
    lines = text.split("\n")
    edu_lines = []
    for line in lines:
        if any(kw in line.lower() for kw in EDUCATION_KEYWORDS):
            cleaned = line.strip()
            if cleaned and len(cleaned) > 5:
                edu_lines.append(cleaned)
    return edu_lines[:5]

def extract_experience(text):
    text_lower = text.lower()
    lines = text.split("\n")
    exp_lines = []
    for line in lines:
        if any(kw in line.lower() for kw in EXPERIENCE_KEYWORDS):
            cleaned = line.strip()
            if cleaned and len(cleaned) > 10:
                exp_lines.append(cleaned)
    return exp_lines[:6]

def calculate_score(text, skills, education, experience):
    score = 0
    # Skills (40 pts)
    skill_score = min(40, len(skills) * 2)
    score += skill_score
    # Education (20 pts)
    edu_score = min(20, len(education) * 5)
    score += edu_score
    # Experience (25 pts)
    exp_score = min(25, len(experience) * 4)
    score += exp_score
    # Length/completeness (15 pts)
    words = len(text.split())
    length_score = min(15, words // 30)
    score += length_score
    return min(100, score)

def analyze_resume(text):
    skills = extract_skills(text)
    education = extract_education(text)
    experience = extract_experience(text)
    score = calculate_score(text, skills, education, experience)
    return {
        "skills": skills,
        "education": education,
        "experience": experience,
        "score": score,
        "word_count": len(text.split())
    }

def match_job_description(resume_text, job_text):
    if not resume_text or not job_text:
        return {"match_percentage": 0, "missing_keywords": [], "matched_keywords": []}
    try:
        vectorizer = TfidfVectorizer(stop_words="english")
        tfidf = vectorizer.fit_transform([resume_text.lower(), job_text.lower()])
        similarity = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
        match_percentage = round(similarity * 100, 1)

        # Keyword matching
        stop_words = set(stopwords.words("english"))
        job_words = set(w.lower() for w in word_tokenize(job_text)
                        if w.isalpha() and w.lower() not in stop_words and len(w) > 3)
        resume_words = set(w.lower() for w in word_tokenize(resume_text)
                           if w.isalpha() and len(w) > 3)

        matched = list(job_words & resume_words)[:15]
        missing = list(job_words - resume_words)[:15]
        return {
            "match_percentage": match_percentage,
            "matched_keywords": matched,
            "missing_keywords": missing
        }
    except Exception as e:
        return {"match_percentage": 0, "missing_keywords": [], "matched_keywords": [], "error": str(e)}

# ── Auth Routes ───────────────────────────────────────────────────────────────

@app.route("/api/register", methods=["POST"])
def register():
    data = request.json
    username = data.get("username", "").strip()
    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not username or not email or not password:
        return jsonify({"error": "All fields are required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
            (username, email, hash_password(password))
        )
        conn.commit()
        user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        token = generate_token(user["id"], user["username"])
        return jsonify({"token": token, "username": username, "message": "Registered successfully"})
    except sqlite3.IntegrityError:
        return jsonify({"error": "Username or email already exists"}), 409
    finally:
        conn.close()

@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email", "").strip()
    password = data.get("password", "")

    conn = get_db()
    user = conn.execute(
        "SELECT * FROM users WHERE email = ? AND password = ?",
        (email, hash_password(password))
    ).fetchone()
    conn.close()

    if not user:
        return jsonify({"error": "Invalid email or password"}), 401

    token = generate_token(user["id"], user["username"])
    return jsonify({"token": token, "username": user["username"], "message": "Login successful"})

@app.route("/api/me", methods=["GET"])
def me():
    user = get_current_user(request)
    if not user:
        return jsonify({"error": "Unauthorized"}), 401
    return jsonify({"user_id": user["user_id"], "username": user["username"]})

# ── Resume Routes ─────────────────────────────────────────────────────────────

@app.route("/api/upload", methods=["POST"])
def upload_resume():
    user = get_current_user(request)
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    if "resume" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["resume"]
    if not file.filename.endswith(".pdf"):
        return jsonify({"error": "Only PDF files are supported"}), 400

    filename = f"user_{user['user_id']}_{int(datetime.datetime.utcnow().timestamp())}_{file.filename}"
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)

    text = extract_text_from_pdf(filepath)
    if not text:
        return jsonify({"error": "Could not extract text from PDF"}), 400

    analysis = analyze_resume(text)

    conn = get_db()
    cursor = conn.execute(
        "INSERT INTO resumes (user_id, filename, extracted_text, analysis_result) VALUES (?, ?, ?, ?)",
        (user["user_id"], file.filename, text, json.dumps(analysis))
    )
    resume_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return jsonify({
        "resume_id": resume_id,
        "filename": file.filename,
        "analysis": analysis,
        "message": "Resume uploaded and analyzed successfully"
    })

@app.route("/api/resumes", methods=["GET"])
def get_resumes():
    user = get_current_user(request)
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    resumes = conn.execute(
        "SELECT id, filename, analysis_result, uploaded_at FROM resumes WHERE user_id = ? ORDER BY uploaded_at DESC",
        (user["user_id"],)
    ).fetchall()
    conn.close()

    result = []
    for r in resumes:
        result.append({
            "id": r["id"],
            "filename": r["filename"],
            "analysis": json.loads(r["analysis_result"]) if r["analysis_result"] else {},
            "uploaded_at": r["uploaded_at"]
        })
    return jsonify(result)

@app.route("/api/resumes/<int:resume_id>", methods=["GET"])
def get_resume(resume_id):
    user = get_current_user(request)
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    resume = conn.execute(
        "SELECT * FROM resumes WHERE id = ? AND user_id = ?",
        (resume_id, user["user_id"])
    ).fetchone()
    conn.close()

    if not resume:
        return jsonify({"error": "Resume not found"}), 404

    return jsonify({
        "id": resume["id"],
        "filename": resume["filename"],
        "extracted_text": resume["extracted_text"],
        "analysis": json.loads(resume["analysis_result"]) if resume["analysis_result"] else {},
        "uploaded_at": resume["uploaded_at"]
    })

@app.route("/api/match", methods=["POST"])
def match_job():
    user = get_current_user(request)
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    resume_id = data.get("resume_id")
    job_description = data.get("job_description", "")

    if not resume_id or not job_description:
        return jsonify({"error": "Resume ID and job description are required"}), 400

    conn = get_db()
    resume = conn.execute(
        "SELECT extracted_text FROM resumes WHERE id = ? AND user_id = ?",
        (resume_id, user["user_id"])
    ).fetchone()
    conn.close()

    if not resume:
        return jsonify({"error": "Resume not found"}), 404

    result = match_job_description(resume["extracted_text"], job_description)
    return jsonify(result)

@app.route("/api/resumes/<int:resume_id>", methods=["DELETE"])
def delete_resume(resume_id):
    user = get_current_user(request)
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    conn.execute("DELETE FROM resumes WHERE id = ? AND user_id = ?", (resume_id, user["user_id"]))
    conn.commit()
    conn.close()
    return jsonify({"message": "Resume deleted"})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
