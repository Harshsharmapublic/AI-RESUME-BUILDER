const express = require('express');
const router = express.Router();
const Resume = require('../models/Resume');
const auth = require('../middleware/auth');

// All routes are protected
router.use(auth);

// GET /api/resumes — Get all resumes for user
router.get('/', async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id })
      .select('title template customization createdAt updatedAt')
      .sort({ updatedAt: -1 });
    res.json({ resumes });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/resumes — Create new resume
router.post('/', async (req, res) => {
  try {
    const resume = await Resume.create({
      userId: req.user.id,
      title: req.body.title || 'Untitled Resume',
      template: req.body.template || 'classic',
      data: req.body.data || { personal: {}, education: [], experience: [], skills: [], projects: [] },
      customization: req.body.customization || {},
      sectionOrder: req.body.sectionOrder || ['personal', 'experience', 'education', 'skills', 'projects'],
      enabledSections: req.body.enabledSections || {}
    });
    res.status(201).json({ resume });
  } catch (err) {
    console.error('Create resume error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/resumes/:id — Get single resume
router.get('/:id', async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found.' });
    res.json({ resume });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/resumes/:id — Update resume
router.put('/:id', async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!resume) return res.status(404).json({ message: 'Resume not found.' });
    res.json({ resume });
  } catch (err) {
    console.error('Update resume error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/resumes/:id — Delete resume
router.delete('/:id', async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found.' });
    res.json({ message: 'Resume deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/resumes/:id/duplicate — Duplicate a resume
router.post('/:id/duplicate', async (req, res) => {
  try {
    const original = await Resume.findOne({ _id: req.params.id, userId: req.user.id });
    if (!original) return res.status(404).json({ message: 'Resume not found.' });

    const duplicate = await Resume.create({
      userId: req.user.id,
      title: `${original.title} (Copy)`,
      template: original.template,
      customization: original.customization,
      sectionOrder: original.sectionOrder,
      enabledSections: original.enabledSections,
      data: original.data
    });
    res.status(201).json({ resume: duplicate });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
