const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

router.use(auth);

// Helper: extract text from resume data
const resumeToText = (data) => {
  const parts = [];
  const p = data.personal || {};
  if (p.summary) parts.push(p.summary);
  (data.experience || []).forEach(e => {
    if (e.position) parts.push(e.position);
    if (e.company)  parts.push(e.company);
    (e.bullets || []).forEach(b => b && parts.push(b));
  });
  (data.education || []).forEach(e => {
    if (e.degree)      parts.push(e.degree);
    if (e.field)       parts.push(e.field);
    if (e.institution) parts.push(e.institution);
  });
  (data.skills || []).forEach(sg => (sg.items || []).forEach(s => parts.push(s)));
  (data.projects || []).forEach(pr => {
    if (pr.name)        parts.push(pr.name);
    if (pr.description) parts.push(pr.description);
    (pr.technologies || []).forEach(t => parts.push(t));
  });
  return parts.join(' ').toLowerCase();
};

// Helper: extract keywords from job description
const extractKeywords = (jd) => {
  const stopWords = new Set(['the','a','an','and','or','but','in','on','at','to','for',
    'of','with','by','from','up','about','into','through','during','is','are','was',
    'were','be','been','being','have','has','had','do','does','did','will','would',
    'could','should','may','might','can','it','its','this','that','these','those',
    'we','you','he','she','they','our','your','their','i','my','your','his','her']);
  return [...new Set(
    jd.toLowerCase()
      .replace(/[^a-z0-9\s\+\#]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !stopWords.has(w))
  )];
};

// Helper: readability score (Flesch–Kincaid approximation)
const readabilityScore = (text) => {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = text.split(/\s+/).filter(Boolean);
  const syllables = words.reduce((acc, w) => acc + Math.max(1, w.replace(/[^aeiou]/gi,'').length), 0);
  if (!sentences.length || !words.length) return 70;
  const asl = words.length / sentences.length;
  const asw = syllables / words.length;
  const score = 206.835 - 1.015 * asl - 84.6 * asw;
  return Math.min(100, Math.max(0, Math.round(score)));
};

// POST /api/ats/score
router.post('/score', (req, res) => {
  try {
    const { resumeData, jobDescription } = req.body;
    if (!resumeData) return res.status(400).json({ message: 'Resume data required.' });

    const resumeText = resumeToText(resumeData);
    const jd = jobDescription || '';
    const jdKeywords = jd ? extractKeywords(jd) : [];

    // 1. Keyword matching
    const matchedKeywords = jdKeywords.filter(kw => resumeText.includes(kw));
    const missingKeywords = jdKeywords.filter(kw => !resumeText.includes(kw)).slice(0, 20);
    const keywordScore = jdKeywords.length > 0
      ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
      : 80;

    // 2. Section completeness
    const p = resumeData.personal || {};
    const sectionChecks = [
      { name: 'Full Name',    done: !!p.fullName,                  weight: 10 },
      { name: 'Job Title',    done: !!p.title,                     weight: 5  },
      { name: 'Email',        done: !!p.email,                     weight: 10 },
      { name: 'Phone',        done: !!p.phone,                     weight: 5  },
      { name: 'Location',     done: !!p.location,                  weight: 5  },
      { name: 'Summary',      done: (p.summary||'').length > 50,   weight: 15 },
      { name: 'Experience',   done: (resumeData.experience||[]).length > 0, weight: 20 },
      { name: 'Education',    done: (resumeData.education||[]).length > 0,  weight: 10 },
      { name: 'Skills',       done: (resumeData.skills||[]).length > 0,     weight: 15 },
      { name: 'LinkedIn/Web', done: !!(p.linkedin || p.website),  weight: 5  },
    ];
    const sectionScore = Math.round(
      sectionChecks.reduce((acc, s) => acc + (s.done ? s.weight : 0), 0)
    );
    const missingSections = sectionChecks.filter(s => !s.done).map(s => s.name);

    // 3. Readability
    const rdScore = readabilityScore(resumeText);

    // 4. Action verbs in experience bullets
    const actionVerbs = ['achieved','built','created','delivered','designed','developed',
      'drove','engineered','established','exceeded','improved','increased','launched',
      'led','managed','optimized','reduced','streamlined','implemented','spearheaded'];
    const allBullets = (resumeData.experience||[]).flatMap(e => e.bullets||[]).join(' ').toLowerCase();
    const verbCount = actionVerbs.filter(v => allBullets.includes(v)).length;
    const verbScore = Math.min(100, verbCount * 12);

    // 5. Quantification
    const hasNumbers = /\d+%|\$\d+|\d+x|\d+ (million|thousand|users|clients|team)/.test(allBullets);

    // Final weighted score
    let finalScore = Math.round(
      keywordScore * 0.35 +
      sectionScore * 0.30 +
      Math.min(100, rdScore) * 0.15 +
      verbScore * 0.20
    );
    if (jdKeywords.length === 0) finalScore = Math.round(sectionScore * 0.5 + rdScore * 0.25 + verbScore * 0.25);

    // Suggestions
    const suggestions = [];
    if (missingSections.length > 0) suggestions.push(`Complete missing sections: ${missingSections.join(', ')}`);
    if (missingKeywords.length > 0) suggestions.push(`Add these keywords from the job description: ${missingKeywords.slice(0,8).join(', ')}`);
    if (verbScore < 60) suggestions.push('Use more action verbs (achieved, built, led, optimized, etc.)');
    if (!hasNumbers) suggestions.push('Quantify achievements with numbers (%, $, users, team size)');
    if ((p.summary||'').length < 50) suggestions.push('Expand your professional summary to 3-4 sentences');
    if (rdScore < 50) suggestions.push('Simplify language — use shorter sentences and common words');

    res.json({
      score: Math.min(100, Math.max(0, finalScore)),
      breakdown: {
        keywords:    { score: keywordScore,  label: 'Keyword Match' },
        sections:    { score: sectionScore,  label: 'Section Completeness' },
        readability: { score: Math.min(100, Math.round(rdScore)), label: 'Readability' },
        impact:      { score: verbScore,     label: 'Impact Language' },
      },
      matchedKeywords: matchedKeywords.slice(0, 20),
      missingKeywords,
      missingSections,
      hasQuantification: hasNumbers,
      suggestions,
    });
  } catch (err) {
    console.error('ATS score error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
