import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft, Save, Download, Sparkles, Plus, Trash2, GripVertical,
  Eye, EyeOff, ChevronDown, ChevronUp, X, Check, Loader2,
  User, GraduationCap, Briefcase, Code, FolderOpen, Palette,
  Type, AlignJustify, FileText, Copy, Wand2
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../utils/api';
import TemplateRenderer from '../components/TemplateRenderer';

// ─── Default empty resume data ───────────────────────────────────────────────
const DEFAULT_DATA = {
  personal:   { fullName:'', title:'', email:'', phone:'', location:'', website:'', linkedin:'', summary:'' },
  education:  [],
  experience: [],
  skills:     [],
  projects:   []
};
const DEFAULT_CUSTOMIZATION = { fontSize:14, primaryColor:'#2563eb', fontFamily:'Inter', spacing:1 };
const TEMPLATES = ['classic','modern','minimal','executive','creative'];
const FONTS = ['Inter','Georgia, serif','Roboto','Merriweather, serif','Montserrat'];
const COLORS = ['#2563eb','#7c3aed','#db2777','#059669','#d97706','#dc2626','#0891b2','#111827'];

const SECTION_META = {
  personal:   { label:'Personal Info',  icon: User },
  experience: { label:'Experience',     icon: Briefcase },
  education:  { label:'Education',      icon: GraduationCap },
  skills:     { label:'Skills',         icon: Code },
  projects:   { label:'Projects',       icon: FolderOpen },
};

// Small reusable input
const Input = ({ label, value, onChange, placeholder, type='text', className='' }) => (
  <div className={className}>
    {label && <label className="block text-xs text-gray-400 mb-1">{label}</label>}
    <input type={type} value={value||''} onChange={onChange} placeholder={placeholder}
      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors" />
  </div>
);
const Textarea = ({ label, value, onChange, placeholder, rows=3 }) => (
  <div>
    {label && <label className="block text-xs text-gray-400 mb-1">{label}</label>}
    <textarea value={value||''} onChange={onChange} placeholder={placeholder} rows={rows}
      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none" />
  </div>
);

// ─── AI Suggestion Modal ──────────────────────────────────────────────────────
function AIModal({ suggestion, onApply, onClose, loading }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-lg w-full animate-fade-in-up" onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="font-semibold text-white">Gemini 2.5 Pro Suggestion</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors"><X className="w-5 h-5"/></button>
        </div>
        {loading ? (
          <div className="flex flex-col items-center py-8 gap-3">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin"/>
            <p className="text-gray-400 text-sm">Gemini 2.5 Pro is thinking...</p>
          </div>
        ) : (
          <>
            <div className="bg-gray-800 rounded-xl p-4 text-gray-200 text-sm leading-relaxed max-h-64 overflow-y-auto mb-4 whitespace-pre-wrap">
              {typeof suggestion === 'string' ? suggestion : JSON.stringify(suggestion, null, 2)}
            </div>
            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-colors text-sm">
                Dismiss
              </button>
              <button onClick={onApply} className="flex-1 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 text-white rounded-xl transition-opacity text-sm font-medium flex items-center justify-center gap-2">
                <Check className="w-4 h-4"/> Apply
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Section wrappers ─────────────────────────────────────────────────────────
function SectionHeader({ section, enabled, onToggle, onAI, aiLoading }) {
  const meta = SECTION_META[section];
  const Icon = meta?.icon || FileText;
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 text-indigo-400"/>
        <span className="font-semibold text-white text-sm">{meta?.label}</span>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={onAI} disabled={aiLoading} title="AI Improve"
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-lg text-xs transition-colors disabled:opacity-50">
          {aiLoading ? <Loader2 className="w-3 h-3 animate-spin"/> : <Wand2 className="w-3 h-3"/>}
          AI
        </button>
        <button onClick={onToggle} title={enabled ? 'Hide section' : 'Show section'}
          className={`p-1.5 rounded-lg transition-colors ${enabled ? 'text-green-400 hover:bg-green-400/10' : 'text-gray-600 hover:bg-gray-700'}`}>
          {enabled ? <Eye className="w-4 h-4"/> : <EyeOff className="w-4 h-4"/>}
        </button>
      </div>
    </div>
  );
}

// ─── Main Editor Component ────────────────────────────────────────────────────
export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [resumeTitle,   setResumeTitle]   = useState('');
  const [template,      setTemplate]      = useState('classic');
  const [customization, setCustomization] = useState(DEFAULT_CUSTOMIZATION);
  const [data,          setData]          = useState(DEFAULT_DATA);
  const [sectionOrder,  setSectionOrder]  = useState(['personal','experience','education','skills','projects']);
  const [enabled,       setEnabled]       = useState({ personal:true, education:true, experience:true, skills:true, projects:true });
  const [loading,       setLoading]       = useState(true);
  const [saving,        setSaving]        = useState(false);
  const [activeSection, setActiveSection] = useState('personal');
  const [pdfLoading,    setPdfLoading]    = useState(false);
  const [aiModal,       setAiModal]       = useState({ open:false, loading:false, suggestion:null, onApply:null });
  const [showCustomize, setShowCustomize] = useState(false);

  const previewRef  = useRef(null);
  const saveTimeout = useRef(null);

  // ── Load resume ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const { data: res } = await api.get(`/resumes/${id}`);
        const r = res.resume;
        setResumeTitle(r.title || 'Untitled Resume');
        setTemplate(r.template || 'classic');
        setCustomization(r.customization || DEFAULT_CUSTOMIZATION);
        setData({ ...DEFAULT_DATA, ...r.data });
        setSectionOrder(r.sectionOrder || ['personal','experience','education','skills','projects']);
        setEnabled(r.enabledSections || { personal:true, education:true, experience:true, skills:true, projects:true });
      } catch { toast.error('Failed to load resume.'); navigate('/dashboard'); }
      finally  { setLoading(false); }
    };
    load();
  }, [id, navigate]);

  // ── Auto-save with debounce ──────────────────────────────────────────────────
  const triggerSave = useCallback(() => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(async () => {
      setSaving(true);
      try {
        await api.put(`/resumes/${id}`, {
          title: resumeTitle, template, customization, data, sectionOrder,
          enabledSections: enabled
        });
      } catch { /* silent */ }
      finally { setSaving(false); }
    }, 1500);
  }, [id, resumeTitle, template, customization, data, sectionOrder, enabled]);

  useEffect(() => { if (!loading) triggerSave(); }, [data, template, customization, sectionOrder, enabled, resumeTitle, loading, triggerSave]);

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const setPersonal = (field, val) => setData(d => ({ ...d, personal: { ...d.personal, [field]: val } }));

  const updateListItem = (section, idx, field, val) =>
    setData(d => ({ ...d, [section]: d[section].map((it, i) => i===idx ? { ...it, [field]: val } : it) }));

  const addListItem = (section, item) => setData(d => ({ ...d, [section]: [...d[section], item] }));

  const removeListItem = (section, idx) =>
    setData(d => ({ ...d, [section]: d[section].filter((_, i) => i !== idx) }));

  const toggleSection = (s) => setEnabled(e => ({ ...e, [s]: !e[s] }));

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(sectionOrder);
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);
    setSectionOrder(items);
  };

  // ── Manual save ───────────────────────────────────────────────────────────────
  const manualSave = async () => {
    setSaving(true);
    try {
      await api.put(`/resumes/${id}`, { title:resumeTitle, template, customization, data, sectionOrder, enabledSections:enabled });
      toast.success('Saved!');
    } catch { toast.error('Save failed.'); }
    finally { setSaving(false); }
  };

  // ── PDF Download ──────────────────────────────────────────────────────────────
  const downloadPDF = async () => {
    setPdfLoading(true);
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const el = previewRef.current;
      if (!el) return;
      await html2pdf().set({
        margin:        0,
        filename:      `${resumeTitle || 'resume'}.pdf`,
        image:         { type: 'jpeg', quality: 0.98 },
        html2canvas:   { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF:         { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak:     { mode: 'avoid-all' }
      }).from(el).save();
      toast.success('PDF downloaded!');
    } catch { toast.error('PDF generation failed.'); }
    finally { setPdfLoading(false); }
  };

  // ── AI calls ──────────────────────────────────────────────────────────────────
  const aiAction = async (endpoint, payload, onApply) => {
    setAiModal({ open:true, loading:true, suggestion:null, onApply:null });
    try {
      const { data: res } = await api.post(`/ai/${endpoint}`, payload);
      setAiModal({ open:true, loading:false, suggestion:res.result, onApply });
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI request failed.');
      setAiModal({ open:false, loading:false, suggestion:null, onApply:null });
    }
  };

  const closeAiModal = () => setAiModal({ open:false, loading:false, suggestion:null, onApply:null });

  const aiSummary = () => aiAction('summary',
    { name: data.personal.fullName, title: data.personal.title, experience: data.experience, skills: data.skills },
    (result) => { setPersonal('summary', result); closeAiModal(); }
  );

  const aiSkills = () => aiAction('skills',
    { jobRole: data.personal.title, existingSkills: data.skills.flatMap(s => s.items || []) },
    (result) => {
      const newGroup = { category: 'Suggested Skills', items: Array.isArray(result) ? result : [] };
      setData(d => ({ ...d, skills: [...d.skills, newGroup] }));
      closeAiModal();
    }
  );

  const aiEnhanceBullet = (expIdx, bulletIdx, bullet) => aiAction('enhance-bullet',
    { bullet, position: data.experience[expIdx]?.position, company: data.experience[expIdx]?.company },
    (result) => {
      setData(d => ({
        ...d, experience: d.experience.map((exp, i) => i===expIdx
          ? { ...exp, bullets: exp.bullets.map((b, bi) => bi===bulletIdx ? result : b) } : exp)
      }));
      closeAiModal();
    }
  );

  const aiImproveSection = (section) => aiAction('improve-section',
    { section, data: data[section], jobTarget: data.personal.title },
    (result) => {
      if (section === 'personal' && typeof result === 'string') {
        setPersonal('summary', result);
      } else if (Array.isArray(result)) {
        setData(d => ({ ...d, [section]: result }));
      }
      closeAiModal();
    }
  );

  const aiCoverLetter = () => aiAction('cover-letter',
    { resumeData: data, jobTitle: data.personal.title, company: '' },
    (result) => {
      navigator.clipboard.writeText(result);
      toast.success('Cover letter copied to clipboard!');
      closeAiModal();
    }
  );

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-gray-950">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  // ─── Render form section ────────────────────────────────────────────────────
  const renderSection = (section) => {
    switch (section) {
      case 'personal': return (
        <div>
          <SectionHeader section="personal" enabled={enabled.personal} onToggle={() => toggleSection('personal')}
            onAI={() => aiImproveSection('personal')} aiLoading={aiModal.loading} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Full Name"    value={data.personal.fullName}  onChange={e=>setPersonal('fullName', e.target.value)}  placeholder="Jane Doe" className="col-span-2"/>
            <Input label="Job Title"    value={data.personal.title}     onChange={e=>setPersonal('title', e.target.value)}     placeholder="Software Engineer" className="col-span-2"/>
            <Input label="Email"        value={data.personal.email}     onChange={e=>setPersonal('email', e.target.value)}     placeholder="jane@example.com"/>
            <Input label="Phone"        value={data.personal.phone}     onChange={e=>setPersonal('phone', e.target.value)}     placeholder="+1 234 567 8900"/>
            <Input label="Location"     value={data.personal.location}  onChange={e=>setPersonal('location', e.target.value)}  placeholder="New York, NY" className="col-span-2"/>
            <Input label="LinkedIn"     value={data.personal.linkedin}  onChange={e=>setPersonal('linkedin', e.target.value)}  placeholder="linkedin.com/in/jane" className="col-span-2"/>
            <Input label="Website"      value={data.personal.website}   onChange={e=>setPersonal('website', e.target.value)}   placeholder="janesmith.dev" className="col-span-2"/>
          </div>
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-gray-400">Professional Summary</label>
              <button onClick={aiSummary}
                className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                <Sparkles className="w-3 h-3"/> Generate with AI
              </button>
            </div>
            <Textarea value={data.personal.summary} onChange={e=>setPersonal('summary', e.target.value)}
              placeholder="Brief professional summary..." rows={4}/>
          </div>
        </div>
      );

      case 'experience': return (
        <div>
          <SectionHeader section="experience" enabled={enabled.experience} onToggle={() => toggleSection('experience')}
            onAI={() => aiImproveSection('experience')} aiLoading={aiModal.loading} />
          <div className="space-y-4">
            {data.experience.map((exp, i) => (
              <div key={i} className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs text-gray-400 font-medium">Position {i+1}</span>
                  <button onClick={() => removeListItem('experience', i)} className="text-gray-600 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5"/></button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Position"  value={exp.position} onChange={e=>updateListItem('experience',i,'position',e.target.value)} placeholder="Software Engineer" className="col-span-2"/>
                  <Input label="Company"   value={exp.company}  onChange={e=>updateListItem('experience',i,'company',e.target.value)}  placeholder="Google"/>
                  <Input label="Location"  value={exp.location} onChange={e=>updateListItem('experience',i,'location',e.target.value)} placeholder="Mountain View, CA"/>
                  <Input label="Start"     value={exp.startDate} onChange={e=>updateListItem('experience',i,'startDate',e.target.value)} placeholder="Jan 2022"/>
                  <div>
                    <Input label="End" value={exp.endDate} onChange={e=>updateListItem('experience',i,'endDate',e.target.value)} placeholder="Dec 2023"/>
                    <label className="flex items-center gap-2 mt-1 cursor-pointer">
                      <input type="checkbox" checked={exp.current||false} onChange={e=>updateListItem('experience',i,'current',e.target.checked)} className="accent-indigo-500"/>
                      <span className="text-xs text-gray-400">Current</span>
                    </label>
                  </div>
                </div>
                {/* Bullets */}
                <div className="mt-3">
                  <label className="text-xs text-gray-400">Bullet Points</label>
                  <div className="space-y-2 mt-1">
                    {(exp.bullets||[]).map((b, bi) => (
                      <div key={bi} className="flex gap-2 items-start">
                        <textarea value={b} onChange={e => {
                          const bullets = [...(exp.bullets||[])];
                          bullets[bi] = e.target.value;
                          updateListItem('experience',i,'bullets',bullets);
                        }} rows={2} placeholder="Describe an achievement..."
                          className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none"/>
                        <div className="flex flex-col gap-1">
                          <button onClick={() => aiEnhanceBullet(i, bi, b)} title="Enhance with AI"
                            className="p-1.5 text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-colors">
                            <Wand2 className="w-3.5 h-3.5"/>
                          </button>
                          <button onClick={() => {
                            const bullets = (exp.bullets||[]).filter((_,bj)=>bj!==bi);
                            updateListItem('experience',i,'bullets',bullets);
                          }} className="p-1.5 text-gray-600 hover:text-red-400 transition-colors">
                            <X className="w-3.5 h-3.5"/>
                          </button>
                        </div>
                      </div>
                    ))}
                    <button onClick={() => {
                      const bullets = [...(exp.bullets||[]), ''];
                      updateListItem('experience',i,'bullets',bullets);
                    }} className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                      <Plus className="w-3 h-3"/> Add bullet
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <button onClick={() => addListItem('experience', { company:'', position:'', location:'', startDate:'', endDate:'', current:false, bullets:[''] })}
              className="w-full py-2.5 border border-dashed border-gray-700 hover:border-indigo-500 text-gray-500 hover:text-indigo-400 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors">
              <Plus className="w-4 h-4"/> Add Experience
            </button>
          </div>
        </div>
      );

      case 'education': return (
        <div>
          <SectionHeader section="education" enabled={enabled.education} onToggle={() => toggleSection('education')}
            onAI={() => aiImproveSection('education')} aiLoading={aiModal.loading} />
          <div className="space-y-4">
            {data.education.map((edu, i) => (
              <div key={i} className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                <div className="flex justify-between mb-3">
                  <span className="text-xs text-gray-400">Degree {i+1}</span>
                  <button onClick={() => removeListItem('education',i)} className="text-gray-600 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5"/></button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Institution" value={edu.institution} onChange={e=>updateListItem('education',i,'institution',e.target.value)} placeholder="MIT" className="col-span-2"/>
                  <Input label="Degree"      value={edu.degree}      onChange={e=>updateListItem('education',i,'degree',e.target.value)}      placeholder="B.S."/>
                  <Input label="Field"       value={edu.field}       onChange={e=>updateListItem('education',i,'field',e.target.value)}       placeholder="Computer Science"/>
                  <Input label="Start"       value={edu.startDate}   onChange={e=>updateListItem('education',i,'startDate',e.target.value)}   placeholder="Sep 2018"/>
                  <Input label="End"         value={edu.endDate}     onChange={e=>updateListItem('education',i,'endDate',e.target.value)}     placeholder="May 2022"/>
                  <Input label="GPA"         value={edu.gpa}         onChange={e=>updateListItem('education',i,'gpa',e.target.value)}         placeholder="3.9 / 4.0" className="col-span-2"/>
                </div>
              </div>
            ))}
            <button onClick={() => addListItem('education', { institution:'', degree:'', field:'', startDate:'', endDate:'', gpa:'' })}
              className="w-full py-2.5 border border-dashed border-gray-700 hover:border-indigo-500 text-gray-500 hover:text-indigo-400 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors">
              <Plus className="w-4 h-4"/> Add Education
            </button>
          </div>
        </div>
      );

      case 'skills': return (
        <div>
          <SectionHeader section="skills" enabled={enabled.skills} onToggle={() => toggleSection('skills')}
            onAI={() => aiSkills()} aiLoading={aiModal.loading} />
          <div className="space-y-3">
            {data.skills.map((sg, i) => (
              <div key={i} className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                <div className="flex justify-between mb-2">
                  <span className="text-xs text-gray-400">Group {i+1}</span>
                  <button onClick={() => removeListItem('skills',i)} className="text-gray-600 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5"/></button>
                </div>
                <Input label="Category" value={sg.category} onChange={e=>updateListItem('skills',i,'category',e.target.value)} placeholder="Frontend, Backend, Languages..."/>
                <div className="mt-2">
                  <label className="text-xs text-gray-400">Skills (comma-separated)</label>
                  <input value={(sg.items||[]).join(', ')}
                    onChange={e => updateListItem('skills',i,'items', e.target.value.split(',').map(s=>s.trim()).filter(Boolean))}
                    placeholder="React, TypeScript, Node.js"
                    className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"/>
                </div>
              </div>
            ))}
            <button onClick={() => addListItem('skills', { category:'', items:[] })}
              className="w-full py-2.5 border border-dashed border-gray-700 hover:border-indigo-500 text-gray-500 hover:text-indigo-400 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors">
              <Plus className="w-4 h-4"/> Add Skill Group
            </button>
            <button onClick={aiSkills}
              className="w-full py-2.5 bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-600/30 text-indigo-400 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors">
              <Sparkles className="w-4 h-4"/> Suggest Skills with AI
            </button>
          </div>
        </div>
      );

      case 'projects': return (
        <div>
          <SectionHeader section="projects" enabled={enabled.projects} onToggle={() => toggleSection('projects')}
            onAI={() => aiImproveSection('projects')} aiLoading={aiModal.loading} />
          <div className="space-y-4">
            {data.projects.map((proj, i) => (
              <div key={i} className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                <div className="flex justify-between mb-3">
                  <span className="text-xs text-gray-400">Project {i+1}</span>
                  <button onClick={() => removeListItem('projects',i)} className="text-gray-600 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5"/></button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Project Name"  value={proj.name}        onChange={e=>updateListItem('projects',i,'name',e.target.value)}        placeholder="My Awesome App" className="col-span-2"/>
                  <Input label="Live Link"     value={proj.link}        onChange={e=>updateListItem('projects',i,'link',e.target.value)}        placeholder="https://myapp.com"/>
                  <Input label="GitHub"        value={proj.github}      onChange={e=>updateListItem('projects',i,'github',e.target.value)}      placeholder="github.com/user/repo"/>
                  <Input label="Start"         value={proj.startDate}   onChange={e=>updateListItem('projects',i,'startDate',e.target.value)}   placeholder="Mar 2023"/>
                  <Input label="End"           value={proj.endDate}     onChange={e=>updateListItem('projects',i,'endDate',e.target.value)}     placeholder="Oct 2023"/>
                  <div className="col-span-2">
                    <label className="text-xs text-gray-400">Technologies (comma-separated)</label>
                    <input value={(proj.technologies||[]).join(', ')}
                      onChange={e => updateListItem('projects',i,'technologies', e.target.value.split(',').map(s=>s.trim()).filter(Boolean))}
                      placeholder="React, Node.js, MongoDB"
                      className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"/>
                  </div>
                </div>
                <div className="mt-2">
                  <Textarea label="Description" value={proj.description} onChange={e=>updateListItem('projects',i,'description',e.target.value)} placeholder="What does it do? What problem does it solve?" rows={3}/>
                </div>
              </div>
            ))}
            <button onClick={() => addListItem('projects', { name:'', description:'', technologies:[], link:'', github:'', startDate:'', endDate:'' })}
              className="w-full py-2.5 border border-dashed border-gray-700 hover:border-indigo-500 text-gray-500 hover:text-indigo-400 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors">
              <Plus className="w-4 h-4"/> Add Project
            </button>
          </div>
        </div>
      );

      default: return null;
    }
  };

  return (
    <div className="h-screen bg-gray-950 flex flex-col overflow-hidden">
      {/* Top Navbar */}
      <header className="flex-shrink-0 border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm z-40">
        <div className="px-4 py-3 flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
            <ArrowLeft className="w-4 h-4"/>
          </button>
          <input value={resumeTitle} onChange={e => setResumeTitle(e.target.value)}
            className="flex-1 bg-transparent text-white font-semibold focus:outline-none placeholder-gray-500 max-w-xs"
            placeholder="Resume title..."/>

          <div className="flex items-center gap-2 ml-auto">
            {saving && <span className="text-xs text-gray-500 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin"/>Saving…</span>}

            {/* Cover Letter bonus button */}
            <button onClick={aiCoverLetter}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 rounded-lg text-xs transition-colors">
              <Sparkles className="w-3.5 h-3.5"/> Cover Letter
            </button>

            <button onClick={manualSave} disabled={saving}
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors">
              <Save className="w-4 h-4"/> Save
            </button>

            <button onClick={downloadPDF} disabled={pdfLoading}
              className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 text-white rounded-lg text-sm transition-opacity disabled:opacity-50">
              {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Download className="w-4 h-4"/>}
              PDF
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── LEFT PANEL ───────────────────────────────────────────────────── */}
        <div className="w-[380px] flex-shrink-0 flex flex-col border-r border-gray-800 bg-gray-900 overflow-hidden">
          {/* Section tabs */}
          <div className="flex-shrink-0 border-b border-gray-800 px-4 py-3">
            <div className="flex gap-1 flex-wrap">
              {sectionOrder.map(sec => {
                const meta = SECTION_META[sec];
                const Icon = meta?.icon || FileText;
                return (
                  <button key={sec} onClick={() => setActiveSection(sec)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      activeSection===sec ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                    } ${!enabled[sec] ? 'opacity-40' : ''}`}>
                    <Icon className="w-3 h-3"/>
                    {meta?.label?.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Template selector */}
          <div className="flex-shrink-0 border-b border-gray-800 px-4 py-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-400 font-medium">Template</span>
              <button onClick={() => setShowCustomize(p => !p)} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
                <Palette className="w-3 h-3"/> Customize
              </button>
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {TEMPLATES.map(t => (
                <button key={t} onClick={() => setTemplate(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs capitalize transition-all ${
                    template===t ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                  }`}>
                  {t}
                </button>
              ))}
            </div>
            {showCustomize && (
              <div className="mt-3 space-y-3 animate-fade-in">
                {/* Color */}
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Primary Color</label>
                  <div className="flex items-center gap-2">
                    {COLORS.map(c => (
                      <button key={c} onClick={() => setCustomization(p => ({ ...p, primaryColor: c }))}
                        className={`w-6 h-6 rounded-full border-2 transition-all ${customization.primaryColor===c ? 'border-white scale-110' : 'border-transparent'}`}
                        style={{ backgroundColor: c }} />
                    ))}
                    <input type="color" value={customization.primaryColor}
                      onChange={e => setCustomization(p => ({ ...p, primaryColor: e.target.value }))}
                      className="w-6 h-6 rounded-full border-2 border-transparent cursor-pointer" />
                  </div>
                </div>
                {/* Font */}
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Font — Size: {customization.fontSize}px</label>
                  <div className="flex items-center gap-2">
                    <input type="range" min={10} max={16} value={customization.fontSize}
                      onChange={e => setCustomization(p => ({ ...p, fontSize: Number(e.target.value) }))}
                      className="flex-1 accent-indigo-500"/>
                  </div>
                </div>
                {/* Spacing */}
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Spacing: {customization.spacing}x</label>
                  <input type="range" min={0.8} max={1.4} step={0.1} value={customization.spacing}
                    onChange={e => setCustomization(p => ({ ...p, spacing: Number(e.target.value) }))}
                    className="w-full accent-indigo-500"/>
                </div>
              </div>
            )}
          </div>

          {/* Drag reorder */}
          <div className="flex-shrink-0 border-b border-gray-800 px-4 py-3">
            <span className="text-xs text-gray-500 mb-2 block">Drag to reorder sections</span>
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="sections" direction="horizontal">
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className="flex gap-1 flex-wrap">
                    {sectionOrder.map((sec, idx) => {
                      const meta = SECTION_META[sec];
                      return (
                        <Draggable key={sec} draggableId={sec} index={idx}>
                          {(prov, snap) => (
                            <div ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps}
                              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-grab border transition-colors ${
                                snap.isDragging ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-gray-800 text-gray-400 border-gray-700'
                              }`}>
                              <GripVertical className="w-3 h-3"/> {meta?.label?.split(' ')[0]}
                            </div>
                          )}
                        </Draggable>
                      );
                    })}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>

          {/* Active Section Form */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            {renderSection(activeSection)}
          </div>
        </div>

        {/* ── RIGHT PANEL — LIVE PREVIEW ───────────────────────────────────── */}
        <div className="flex-1 bg-gray-100 overflow-auto">
          <div className="min-h-full p-8 flex items-start justify-center">
            <div ref={previewRef}
              className="resume-preview w-[210mm] min-h-[297mm] bg-white shadow-2xl"
              style={{ maxWidth: '210mm' }}>
              <TemplateRenderer
                template={template}
                data={{
                  personal:   enabled.personal   ? data.personal   : { fullName:'', title:'', email:'', phone:'', location:'', linkedin:'', website:'', summary:'' },
                  education:  enabled.education   ? data.education  : [],
                  experience: enabled.experience  ? data.experience : [],
                  skills:     enabled.skills      ? data.skills     : [],
                  projects:   enabled.projects    ? data.projects   : [],
                }}
                customization={customization}
              />
            </div>
          </div>
        </div>
      </div>

      {/* AI Modal */}
      {aiModal.open && (
        <AIModal
          suggestion={aiModal.suggestion}
          loading={aiModal.loading}
          onApply={aiModal.onApply}
          onClose={closeAiModal}
        />
      )}
    </div>
  );
}
