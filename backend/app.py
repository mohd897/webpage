import os
import json
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import PyPDF2
from docx import Document
from docx.shared import Pt, Inches
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Configure Gemini API
API_KEY = os.getenv("GEMINI_API_KEY", "")
if API_KEY:
    genai.configure(api_key=API_KEY)
    
def get_ai_response(prompt):
    if not API_KEY:
        return {"error": "Missing API Key. Please add GEMINI_API_KEY to your .env file in the backend directory."}
    
    try:
        model = genai.GenerativeModel('gemini-1.5-pro-latest')
        response = model.generate_content(prompt)
        text = response.text
        start = text.find('{')
        end = text.rfind('}') + 1
        if start != -1 and end != 0:
            return json.loads(text[start:end])
        return json.loads(text)
    except Exception as e:
        return {"error": str(e)}

@app.route('/analyze-resume', methods=['POST'])
def analyze_resume():
    text = request.form.get("text", "")
    
    file = request.files.get('file')
    if file and file.filename.endswith('.pdf'):
        try:
            pdf_reader = PyPDF2.PdfReader(file)
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
        except Exception as e:
            return jsonify({"error": f"Failed to parse PDF: {str(e)}"}), 400

    if not text.strip():
        return jsonify({"error": "No resume text provided. Please type or paste your resume."}), 400

    prompt = f"""
    Analyze the following resume and return ONLY a valid JSON object. Do not include markdown formatting or extra text.
    The JSON structure MUST be:
    {{
        "score": (number 0-100),
        "feedback": {{
            "skills": "feedback text",
            "projects": "feedback text",
            "experience": "feedback text",
            "education": "feedback text"
        }},
        "missing_sections": ["list item 1", "list item 2"],
        "suggestions": ["list item 1", "list item 2"],
        "ats_tips": ["list item 1", "list item 2"],
        "rewritten_bullets": [
            {{"original": "weak text", "rewritten": "strong text"}},
            {{"original": "weak text", "rewritten": "strong text"}}
        ]
    }}

    Resume text:
    {text}
    """

    if not API_KEY:
        # Mock response for testing if no API key is provided
        return jsonify({
            "score": 85,
            "feedback": {
                "skills": "Good coverage of tech stack, could add more database tools.",
                "projects": "Projects are listed, but lack quantifiable impact.",
                "experience": "Experience shows growth, but action verbs could be stronger.",
                "education": "Clear and concise."
            },
            "missing_sections": ["Certifications", "Open Source Contributions"],
            "suggestions": ["Quantify your achievements in projects.", "Use the STAR method for experience."],
            "ats_tips": ["Ensure standard section headings like 'Experience' and 'Education'.", "Avoid complex tables."],
            "rewritten_bullets": [
                {"original": "Made the website faster.", "rewritten": "Optimized web performance, reducing load time by 30% via lazy loading."},
                {"original": "Worked on a team to build an app.", "rewritten": "Collaborated with a team of 4 engineers to build a scalable React application."}
            ]
        })

    result = get_ai_response(prompt)
    if "error" in result:
        return jsonify(result), 500

    return jsonify(result)

@app.route('/generate-resume', methods=['POST'])
def generate_resume():
    text = request.form.get("text", "")
    target_role = request.form.get("target_role", "")
    
    file = request.files.get('file')
    if file and file.filename.endswith('.pdf'):
        try:
            pdf_reader = PyPDF2.PdfReader(file)
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
        except Exception as e:
            return jsonify({"error": f"Failed to parse PDF: {str(e)}"}), 400

    if not text.strip():
        return jsonify({"error": "No resume text provided"}), 400

    prompt = f"""
    You are an expert resume writer. Given the following resume text and a target role: '{target_role}',
    restructure and improve the resume. Add strong action verbs, professional formatting, and optimize for ATS.
    Return ONLY a valid JSON object representing the improved resume structure, with NO markdown formatting.
    JSON structure:
    {{
        "contact_info": "Name, Email, Phone, LinkedIn...",
        "summary": "Professional summary...",
        "skills": ["Skill 1", "Skill 2"],
        "experience": [
            {{ "title": "Role", "company": "Company Name", "duration": "Dates", "bullets": ["Improved bullet 1", "Improved bullet 2"] }}
        ],
        "projects": [
            {{ "name": "Project Name", "description": "Brief desc", "bullets": ["Improved bullet 1", "Improved bullet 2"] }}
        ],
        "education": [
            {{ "degree": "Degree Name", "institution": "University Name", "year": "Graduation Date" }}
        ]
    }}

    Original Resume:
    {text}
    """

    if not API_KEY:
        # Mock resume generation
        return jsonify({
            "contact_info": "John Doe | johndoe@email.com",
            "summary": "Software Engineer with a focus on web performance.",
            "skills": ["React", "Python", "Flask", "Node.js"],
            "experience": [
                {"title": "Software Developer", "company": "Tech Corp", "duration": "2021-Present", "bullets": ["Built a React dashboard.", "Reduced load times by 20%."]}
            ],
            "projects": [],
            "education": [{"degree": "B.S. Computer Science", "institution": "University of Tech", "year": "2021"}]
        })

    result = get_ai_response(prompt)
    if "error" in result:
        return jsonify(result), 500

    return jsonify(result)

@app.route('/download-docx', methods=['POST'])
def download_docx():
    import tempfile
    
    data = request.json
    if not data:
        return jsonify({"error": "No resume data provided"}), 400

    try:
        doc = Document()
        
        # Simple formatting styles
        style = doc.styles['Normal']
        font = style.font
        font.name = 'Arial'
        font.size = Pt(11)

        # Contact Info
        contact = doc.add_paragraph()
        contact.alignment = 1 # Center
        contact.add_run(data.get("contact_info", "Your Name")).bold = True
        
        # Summary
        if "summary" in data and data["summary"]:
            doc.add_heading('SUMMARY', level=1)
            doc.add_paragraph(data["summary"])
        
        # Skills
        if "skills" in data and isinstance(data["skills"], list) and len(data["skills"]) > 0:
            doc.add_heading('SKILLS', level=1)
            doc.add_paragraph(", ".join(data["skills"]))

        # Experience
        if "experience" in data and isinstance(data["experience"], list) and len(data["experience"]) > 0:
            doc.add_heading('EXPERIENCE', level=1)
            for exp in data["experience"]:
                p = doc.add_paragraph()
                p.add_run(f'{exp.get("title", "")} ').bold = True
                p.add_run(f'| {exp.get("company", "")} | {exp.get("duration", "")}')
                for bullet in exp.get("bullets", []):
                    doc.add_paragraph(bullet, style='List Bullet')

        # Projects
        if "projects" in data and isinstance(data["projects"], list) and len(data["projects"]) > 0:
            doc.add_heading('PROJECTS', level=1)
            for proj in data["projects"]:
                p = doc.add_paragraph()
                p.add_run(f'{proj.get("name", "")} ').bold = True
                if proj.get("description"):
                    p.add_run(f'- {proj.get("description", "")}')
                for bullet in proj.get("bullets", []):
                    doc.add_paragraph(bullet, style='List Bullet')

        # Education
        if "education" in data and isinstance(data["education"], list) and len(data["education"]) > 0:
            doc.add_heading('EDUCATION', level=1)
            for edu in data["education"]:
                p = doc.add_paragraph()
                p.add_run(f'{edu.get("degree", "")} ').bold = True
                p.add_run(f'| {edu.get("institution", "")} | {edu.get("year", "")}')

        temp_path = tempfile.mktemp(suffix=".docx")
        doc.save(temp_path)
        
        return send_file(temp_path, as_attachment=True, download_name="Improved_Resume.docx")
    except Exception as e:
        print(f"Error creating docx: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)
