const express = require('express');
const router = express.Router();
const multer = require('multer');
const auth = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(auth);

// POST /api/import/pdf
router.post('/pdf', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });

    let pdfParse;
    try {
      pdfParse = require('pdf-parse');
    } catch {
      return res.status(500).json({ message: 'PDF parser not available.' });
    }

    const pdfData = await pdfParse(req.file.buffer);
    const text = pdfData.text || '';

    // Smart extraction from raw PDF text
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

    // Try to extract email
    const emailMatch = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
    const email = emailMatch ? emailMatch[0] : '';

    // Try to extract phone
    const phoneMatch = text.match(/[\+]?[\d][\d\s\-\(\)]{7,15}[\d]/);
    const phone = phoneMatch ? phoneMatch[0].trim() : '';

    // Try to extract LinkedIn
    const linkedinMatch = text.match(/linkedin\.com\/in\/[\w-]+/i);
    const linkedin = linkedinMatch ? linkedinMatch[0] : '';

    // Try to extract website
    const websiteMatch = text.match(/https?:\/\/[^\s]+|[a-z0-9-]+\.[a-z]{2,}\/[^\s]*/i);
    const website = websiteMatch && !websiteMatch[0].includes('linkedin') ? websiteMatch[0] : '';

    // First non-empty line is usually the name
    const fullName = lines[0] || '';
    // Second line is often the job title
    const title = lines[1] && !lines[1].includes('@') && !lines[1].match(/^\d/) ? lines[1] : '';

    res.json({
      rawText: text.slice(0, 5000),
      extracted: {
        personal: { fullName, title, email, phone, location: '', linkedin, website, summary: '' }
      }
    });
  } catch (err) {
    console.error('PDF import error:', err);
    res.status(500).json({ message: 'Failed to parse PDF. Make sure it is a text-based PDF.' });
  }
});

module.exports = router;
