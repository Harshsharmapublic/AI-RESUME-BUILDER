const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const auth = require('../middleware/auth');

router.use(auth);

// Initialize Gemini 2.5 Pro
const getModel = () => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return null;
  }
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });
};

const callGemini = async (prompt) => {
  const model = getModel();
  if (!model) {
    throw new Error('GEMINI_KEY_MISSING');
  }
  const result = await model.generateContent(prompt);
  return result.response.text();
};

// POST /api/ai/summary — Generate professional summary
router.post('/summary', async (req, res) => {
  try {
    const { name, title, experience, skills } = req.body;
    const prompt = `You are a professional resume writer. Write a compelling, concise professional summary (3-4 sentences, ~80 words) for a ${title || 'professional'} named ${name || 'the candidate'}.
Their experience includes: ${JSON.stringify(experience || [])}.
Their key skills are: ${JSON.stringify(skills || [])}.
Return ONLY the summary text, no labels, no markdown, no quotes.`;

    const text = await callGemini(prompt);
    res.json({ result: text.trim() });
  } catch (err) {
    if (err.message === 'GEMINI_KEY_MISSING') {
      return res.status(400).json({ message: 'Gemini API key not configured.' });
    }
    console.error('AI summary error:', err);
    res.status(500).json({ message: 'AI request failed. Please try again.' });
  }
});

// POST /api/ai/skills — Suggest skills based on job role
router.post('/skills', async (req, res) => {
  try {
    const { jobRole, existingSkills } = req.body;
    const prompt = `You are an expert career advisor and recruiter. Suggest 15-20 relevant technical and soft skills for a ${jobRole || 'software developer'} role.
Existing skills to avoid duplicating: ${JSON.stringify(existingSkills || [])}.
Return ONLY a JSON array of skill strings, no markdown, no explanation. Example: ["Skill 1", "Skill 2"]`;

    const text = await callGemini(prompt);
    const cleaned = text.replace(/```json|```/g, '').trim();
    let skills = [];
    try {
      skills = JSON.parse(cleaned);
    } catch {
      skills = cleaned.split('\n').map(s => s.replace(/^[-*•]\s*/, '').trim()).filter(Boolean);
    }
    res.json({ result: skills });
  } catch (err) {
    if (err.message === 'GEMINI_KEY_MISSING') {
      return res.status(400).json({ message: 'Gemini API key not configured.' });
    }
    console.error('AI skills error:', err);
    res.status(500).json({ message: 'AI request failed. Please try again.' });
  }
});

// POST /api/ai/enhance-bullet — Enhance a single experience bullet point
router.post('/enhance-bullet', async (req, res) => {
  try {
    const { bullet, position, company } = req.body;
    const prompt = `You are a professional resume writer. Rewrite the following resume bullet point to be more impactful, quantifiable, and action-verb-driven. Use the STAR or XYZ format where possible.
Role: ${position || 'Professional'} at ${company || 'a company'}.
Original bullet: "${bullet}"
Return ONLY the improved bullet point text, no quotes, no markdown, no explanation.`;

    const text = await callGemini(prompt);
    res.json({ result: text.trim() });
  } catch (err) {
    if (err.message === 'GEMINI_KEY_MISSING') {
      return res.status(400).json({ message: 'Gemini API key not configured.' });
    }
    console.error('AI enhance bullet error:', err);
    res.status(500).json({ message: 'AI request failed. Please try again.' });
  }
});

// POST /api/ai/rewrite-resume — Rewrite / improve entire resume
router.post('/rewrite-resume', async (req, res) => {
  try {
    const { resumeData } = req.body;
    const prompt = `You are an expert professional resume writer and career coach. Analyze the following resume data and provide an improved version with:
1. Enhanced professional summary
2. Stronger action-verb bullet points for each experience entry
3. Better project descriptions
4. ATS-optimized language

Resume data: ${JSON.stringify(resumeData, null, 2)}

Return ONLY valid JSON in exactly this structure (same fields, improved content):
{
  "personal": { "summary": "improved summary..." },
  "experience": [{ "bullets": ["improved bullet 1", "improved bullet 2"] }],
  "projects": [{ "description": "improved description..." }]
}
No markdown fences, no extra text.`;

    const text = await callGemini(prompt);
    const cleaned = text.replace(/```json|```/g, '').trim();
    let result = {};
    try {
      result = JSON.parse(cleaned);
    } catch {
      result = { raw: cleaned };
    }
    res.json({ result });
  } catch (err) {
    if (err.message === 'GEMINI_KEY_MISSING') {
      return res.status(400).json({ message: 'Gemini API key not configured.' });
    }
    console.error('AI rewrite error:', err);
    res.status(500).json({ message: 'AI request failed. Please try again.' });
  }
});

// POST /api/ai/improve-section — Improve a specific section
router.post('/improve-section', async (req, res) => {
  try {
    const { section, data, jobTarget } = req.body;
    const prompts = {
      personal: `Improve this personal info summary for a resume. Target job: ${jobTarget || 'a professional role'}. Data: ${JSON.stringify(data)}. Return only the improved summary text.`,
      education: `Improve these education entries for a resume. Target job: ${jobTarget || 'a professional role'}. Entries: ${JSON.stringify(data)}. Return JSON array of improved education entries with same structure.`,
      experience: `Improve these experience entries for a resume. Target job: ${jobTarget || 'a professional role'}. Use strong action verbs, quantify achievements. Entries: ${JSON.stringify(data)}. Return JSON array keeping same structure but with improved bullet points.`,
      skills: `For a ${jobTarget || 'professional'} role, organize and enhance these skills: ${JSON.stringify(data)}. Return JSON array of skill categories with items.`,
      projects: `Improve these project descriptions for a resume. Target job: ${jobTarget || 'a professional role'}. Projects: ${JSON.stringify(data)}. Return JSON array with improved descriptions.`
    };

    const prompt = prompts[section] || `Improve this resume section: ${JSON.stringify(data)}. Return the improved version.`;
    const text = await callGemini(prompt);
    const cleaned = text.replace(/```json|```/g, '').trim();

    let result;
    try {
      result = JSON.parse(cleaned);
    } catch {
      result = cleaned;
    }
    res.json({ result });
  } catch (err) {
    if (err.message === 'GEMINI_KEY_MISSING') {
      return res.status(400).json({ message: 'Gemini API key not configured.' });
    }
    console.error('AI improve section error:', err);
    res.status(500).json({ message: 'AI request failed. Please try again.' });
  }
});

// POST /api/ai/cover-letter — Bonus: Generate cover letter
router.post('/cover-letter', async (req, res) => {
  try {
    const { resumeData, jobTitle, company, jobDescription } = req.body;
    const prompt = `You are a professional cover letter writer. Write a compelling, personalized cover letter for:
Candidate: ${resumeData?.personal?.fullName || 'the applicant'}
Job Title: ${jobTitle || 'the role'}
Company: ${company || 'the company'}
Job Description: ${jobDescription || 'Not provided'}
Resume Summary: ${resumeData?.personal?.summary || ''}
Key Experience: ${JSON.stringify(resumeData?.experience?.slice(0, 2) || [])}

Write a professional 3-paragraph cover letter. Return ONLY the letter text, no labels.`;

    const text = await callGemini(prompt);
    res.json({ result: text.trim() });
  } catch (err) {
    if (err.message === 'GEMINI_KEY_MISSING') {
      return res.status(400).json({ message: 'Gemini API key not configured.' });
    }
    console.error('AI cover letter error:', err);
    res.status(500).json({ message: 'AI request failed. Please try again.' });
  }
});

// POST /api/ai/grammar — Grammar and spell check
router.post('/grammar', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: 'Text required.' });
    const prompt = `You are a professional grammar and style editor. Analyze this resume text for grammar errors, spelling mistakes, punctuation issues, and style improvements.

Text: """${text.slice(0, 3000)}"""

Return ONLY valid JSON in this exact format:
{
  "issues": [
    {
      "original": "the exact wrong text",
      "suggestion": "the corrected text",
      "type": "grammar|spelling|style",
      "message": "brief explanation"
    }
  ],
  "overallScore": 85,
  "summary": "one-line summary of issues found"
}
No markdown, no extra text.`;

    const raw = await callGemini(prompt);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    let result;
    try { result = JSON.parse(cleaned); }
    catch { result = { issues: [], overallScore: 90, summary: 'Could not parse grammar results.' }; }
    res.json({ result });
  } catch (err) {
    if (err.message === 'GEMINI_KEY_MISSING') {
      return res.status(400).json({ message: 'Gemini API key not configured.' });
    }
    console.error('Grammar check error:', err);
    res.status(500).json({ message: 'AI request failed.' });
  }
});

// POST /api/ai/optimize-for-job — Optimize resume for a specific job description
router.post('/optimize-for-job', async (req, res) => {
  try {
    const { resumeData, jobDescription } = req.body;
    if (!jobDescription?.trim()) return res.status(400).json({ message: 'Job description required.' });

    const prompt = `You are an expert resume optimizer and career coach. Rewrite the resume to maximize its ATS score and relevance for this specific job.

JOB DESCRIPTION:
${jobDescription.slice(0, 2000)}

CURRENT RESUME DATA:
${JSON.stringify(resumeData, null, 2)}

Rewrite the resume to:
1. Mirror keywords and phrases from the job description
2. Align experience bullets with the job requirements
3. Adjust the summary to target this specific role
4. Highlight the most relevant skills

Return ONLY valid JSON with this structure (preserve all existing fields, only improve text content):
{
  "personal": { "title": "...", "summary": "..." },
  "experience": [{ "position": "...", "bullets": ["..."] }],
  "skills": [{ "category": "...", "items": ["..."] }],
  "projects": [{ "description": "..." }],
  "matchScore": 85,
  "keyChanges": ["change 1", "change 2", "change 3"]
}
No markdown fences, no extra text.`;

    const raw = await callGemini(prompt);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    let result;
    try { result = JSON.parse(cleaned); }
    catch { result = { raw: cleaned, matchScore: 0, keyChanges: [] }; }
    res.json({ result });
  } catch (err) {
    if (err.message === 'GEMINI_KEY_MISSING') {
      return res.status(400).json({ message: 'Gemini API key not configured.' });
    }
    console.error('Job optimize error:', err);
    res.status(500).json({ message: 'AI request failed.' });
  }
});

// POST /api/ai/smart-tips — Real-time smart suggestions based on current section
router.post('/smart-tips', async (req, res) => {
  try {
    const { section, data, jobTarget } = req.body;
    const prompt = `You are a resume coach. Give 3-4 quick, actionable, specific tips to improve the ${section} section of a resume for a ${jobTarget || 'professional'} role.
Current data: ${JSON.stringify(data)}
Return ONLY a JSON array of tip strings. Each tip should be one sentence. No markdown.`;

    const raw = await callGemini(prompt);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    let tips;
    try { tips = JSON.parse(cleaned); }
    catch { tips = cleaned.split('\n').filter(Boolean).slice(0, 4); }
    res.json({ result: tips });
  } catch (err) {
    if (err.message === 'GEMINI_KEY_MISSING') {
      return res.status(400).json({ message: 'Gemini API key not configured.' });
    }
    res.status(500).json({ message: 'AI request failed.' });
  }
});

module.exports = router;

