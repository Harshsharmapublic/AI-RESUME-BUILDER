# AI Resume Builder — Task Checklist

## Phase 1: Project Setup
- [ ] Create folder structure (frontend + backend)
- [ ] Initialize backend (Node.js + Express)
- [ ] Initialize frontend (React + Vite + Tailwind CSS)
- [ ] Setup environment variables (.env)
- [ ] Setup MongoDB connection (Mongoose)
- [ ] Basic Express server with CORS

## Phase 2: Authentication System
- [ ] Backend: User model (Mongoose)
- [ ] Backend: /api/auth/register route (bcrypt password hash)
- [ ] Backend: /api/auth/login route (JWT sign)
- [ ] Backend: Auth middleware (JWT verify)
- [ ] Frontend: Signup page
- [ ] Frontend: Login page
- [ ] Frontend: Store token in localStorage
- [ ] Frontend: Redirect to dashboard after login
- [ ] Frontend: Protected route wrapper

## Phase 3: Resume CRUD & Dashboard
- [ ] Backend: Resume model (Mongoose)
- [ ] Backend: CRUD routes (/api/resumes)
- [ ] Frontend: Dashboard page (list resumes as cards)
- [ ] Frontend: Create new resume button
- [ ] Frontend: Edit / Delete resume
- [ ] Frontend: Resume versioning support

## Phase 4: Resume Editor (FlowCV-style)
- [ ] Left panel: Form editor with sections
  - [ ] Personal Info
  - [ ] Education (add/remove entries)
  - [ ] Experience (add/remove entries)
  - [ ] Skills
  - [ ] Projects (add/remove entries)
- [ ] Right panel: Live preview (real-time, no refresh)
- [ ] Single `resumeData` state object
- [ ] Drag & drop section reordering
- [ ] Enable/disable sections
- [ ] Auto-save with debounce

## Phase 5: Template System
- [ ] Template 1: Classic (ATS-friendly)
- [ ] Template 2: Modern
- [ ] Template 3: Minimal
- [ ] Template 4: Executive
- [ ] Template 5: Creative
- [ ] Instant template switching (same data)
- [ ] Customization: font size, colors, spacing

## Phase 6: PDF Download
- [ ] Integrate html2pdf.js
- [ ] Download button in editor
- [ ] PDF matches preview exactly

## Phase 7: AI Features (Gemini API)
- [ ] AI Summary Generator (professional summary)
- [ ] AI Skill Suggestions (by job role)
- [ ] AI Bullet Enhancer (improve experience points)
- [ ] AI Resume Rewriter (entire resume)
- [ ] "Improve this section" buttons in UI
- [ ] Show suggestions in UI modal/panel

## Phase 8: Verification
- [ ] Test auth flow (register → login → dashboard)
- [ ] Test resume CRUD
- [ ] Test live preview updates
- [ ] Test template switching
- [ ] Test PDF download
- [ ] Test AI features
