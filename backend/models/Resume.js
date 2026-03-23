const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    default: 'Untitled Resume'
  },
  template: {
    type: String,
    default: 'classic',
    enum: ['classic', 'modern', 'minimal', 'executive', 'creative']
  },
  customization: {
    fontSize: { type: Number, default: 14 },
    primaryColor: { type: String, default: '#2563eb' },
    fontFamily: { type: String, default: 'Inter' },
    spacing: { type: Number, default: 1 }
  },
  sectionOrder: {
    type: [String],
    default: ['personal', 'experience', 'education', 'skills', 'projects']
  },
  enabledSections: {
    personal: { type: Boolean, default: true },
    education: { type: Boolean, default: true },
    experience: { type: Boolean, default: true },
    skills: { type: Boolean, default: true },
    projects: { type: Boolean, default: true }
  },
  data: {
    personal: {
      fullName: String,
      title: String,
      email: String,
      phone: String,
      location: String,
      website: String,
      linkedin: String,
      summary: String
    },
    education: [{
      institution: String,
      degree: String,
      field: String,
      startDate: String,
      endDate: String,
      gpa: String,
      description: String
    }],
    experience: [{
      company: String,
      position: String,
      location: String,
      startDate: String,
      endDate: String,
      current: Boolean,
      bullets: [String]
    }],
    skills: [{
      category: String,
      items: [String]
    }],
    projects: [{
      name: String,
      description: String,
      technologies: [String],
      link: String,
      github: String,
      startDate: String,
      endDate: String
    }]
  },
  lastOptimizedFor: { type: String, default: '' },
  versions: [{
    title:          String,
    template:       String,
    customization:  mongoose.Schema.Types.Mixed,
    sectionOrder:   [String],
    enabledSections: mongoose.Schema.Types.Mixed,
    data:           mongoose.Schema.Types.Mixed,
    savedAt:        { type: Date, default: Date.now },
    label:          { type: String, default: 'Version' }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);

