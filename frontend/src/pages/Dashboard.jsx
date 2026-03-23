import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Plus, FileText, Edit3, Trash2, Copy, LogOut, Sparkles, Clock, Layout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const TEMPLATE_COLORS = {
  classic:   { bg: 'from-blue-600/20 to-blue-800/10',   badge: 'bg-blue-600/20 text-blue-300',   dot: 'bg-blue-500' },
  modern:    { bg: 'from-purple-600/20 to-purple-800/10', badge: 'bg-purple-600/20 text-purple-300', dot: 'bg-purple-500' },
  minimal:   { bg: 'from-gray-600/20 to-gray-800/10',   badge: 'bg-gray-600/20 text-gray-300',   dot: 'bg-gray-400' },
  executive: { bg: 'from-amber-600/20 to-amber-800/10', badge: 'bg-amber-600/20 text-amber-300', dot: 'bg-amber-500' },
  creative:  { bg: 'from-pink-600/20 to-pink-800/10',   badge: 'bg-pink-600/20 text-pink-300',   dot: 'bg-pink-500' },
};

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function Dashboard() {
  const [resumes,   setResumes]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [creating,  setCreating]  = useState(false);
  const [deleteId,  setDeleteId]  = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fetchResumes = useCallback(async () => {
    try {
      const { data } = await api.get('/resumes');
      setResumes(data.resumes);
    } catch { toast.error('Failed to load resumes.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchResumes(); }, [fetchResumes]);

  const createResume = async () => {
    setCreating(true);
    try {
      const { data } = await api.post('/resumes', {
        title: 'New Resume',
        data: {
          personal: { fullName: '', title: '', email: '', phone: '', location: '', website: '', linkedin: '', summary: '' },
          education: [], experience: [], skills: [], projects: []
        }
      });
      navigate(`/editor/${data.resume._id}`);
    } catch { toast.error('Failed to create resume.'); }
    finally { setCreating(false); }
  };

  const duplicateResume = async (id) => {
    try {
      const { data } = await api.post(`/resumes/${id}/duplicate`);
      setResumes(p => [data.resume, ...p]);
      toast.success('Resume duplicated!');
    } catch { toast.error('Failed to duplicate.'); }
  };

  const deleteResume = async (id) => {
    try {
      await api.delete(`/resumes/${id}`);
      setResumes(p => p.filter(r => r._id !== id));
      toast.success('Resume deleted.');
      setDeleteId(null);
    } catch { toast.error('Failed to delete.'); }
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Navbar */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-white"/>
            </div>
            <span className="font-bold text-white text-lg">ResumeAI</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-400 text-sm hidden sm:block">
              {user?.name}
            </span>
            <button onClick={() => { logout(); }} className="flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors text-sm">
              <LogOut className="w-4 h-4"/> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white">My Resumes</h1>
            <p className="text-gray-400 mt-1">{resumes.length} resume{resumes.length !== 1 ? 's' : ''} · powered by <span className="text-indigo-400">Gemini 2.5 Pro</span></p>
          </div>
          <button onClick={createResume} disabled={creating}
            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 shadow-lg shadow-indigo-900/30">
            {creating ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/> : <Plus className="w-4 h-4"/>}
            New Resume
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="h-52 bg-gray-800/50 rounded-2xl shimmer"/>
            ))}
          </div>
        ) : resumes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-20 h-20 bg-gray-800 rounded-2xl flex items-center justify-center mb-6">
              <FileText className="w-10 h-10 text-gray-600"/>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">No resumes yet</h2>
            <p className="text-gray-400 mb-8">Create your first AI-powered resume to get started</p>
            <button onClick={createResume} disabled={creating}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity">
              <Sparkles className="w-4 h-4"/> Create with AI
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Create new card */}
            <button onClick={createResume} disabled={creating}
              className="h-52 border-2 border-dashed border-gray-700 rounded-2xl flex flex-col items-center justify-center gap-3 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-gray-800 group-hover:bg-indigo-500/20 flex items-center justify-center transition-colors">
                <Plus className="w-6 h-6 text-gray-400 group-hover:text-indigo-400 transition-colors"/>
              </div>
              <span className="text-gray-400 group-hover:text-indigo-400 font-medium transition-colors">New Resume</span>
            </button>

            {resumes.map((resume) => {
              const colors = TEMPLATE_COLORS[resume.template] || TEMPLATE_COLORS.classic;
              return (
                <div key={resume._id} className={`relative group bg-gradient-to-br ${colors.bg} border border-gray-800 rounded-2xl p-6 hover:border-gray-600 transition-all duration-200 cursor-pointer`}
                  onClick={() => navigate(`/editor/${resume._id}`)}>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`flex items-center gap-2 text-xs px-2.5 py-1 rounded-full ${colors.badge}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${colors.dot}`}/>
                      {resume.template.charAt(0).toUpperCase() + resume.template.slice(1)}
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                      <button onClick={() => duplicateResume(resume._id)} title="Duplicate"
                        className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
                        <Copy className="w-3.5 h-3.5"/>
                      </button>
                      <button onClick={() => setDeleteId(resume._id)} title="Delete"
                        className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                        <Trash2 className="w-3.5 h-3.5"/>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gray-800/50 rounded-xl flex items-center justify-center">
                      <FileText className="w-5 h-5 text-gray-400"/>
                    </div>
                    <div>
                      <h3 className="font-semibold text-white truncate max-w-[180px]">{resume.title}</h3>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                      <Clock className="w-3 h-3"/>
                      {formatDate(resume.updatedAt)}
                    </div>
                    <button className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors">
                      <Edit3 className="w-3 h-3"/> Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Delete confirmation modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setDeleteId(null)}>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-sm w-full animate-fade-in-up" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 bg-red-500/15 rounded-xl flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 text-red-400"/>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Delete resume?</h3>
            <p className="text-gray-400 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-colors">
                Cancel
              </button>
              <button onClick={() => deleteResume(deleteId)} className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl transition-colors font-medium">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
