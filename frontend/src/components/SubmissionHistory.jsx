import { useState, useEffect } from 'react';
import axiosClient from '../utils/axiosClient';
import {
  Code2, Clock, MemoryStick, CheckCircle2, XCircle,
  AlertTriangle, RefreshCw, Eye, Copy, Check, Download,
  X, Loader2, FileCode, Terminal
} from 'lucide-react';

const STATUS_MAP = {
  accepted: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', icon: CheckCircle2, label: 'Accepted' },
  wrong: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: XCircle, label: 'Wrong Answer' },
  error: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: AlertTriangle, label: 'Error' },
  pending: { color: '#6366f1', bg: 'rgba(99,102,241,0.1)', icon: Clock, label: 'Pending' },
};

const SubmissionHistory = ({ problemId }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [copied, setCopied] = useState(false);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get(`/problem/submittedProblem/${problemId}`);
      setSubmissions((data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch { setSubmissions([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSubmissions(); }, [problemId]);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCode = (code, lang) => {
    const ext = lang === 'c++' ? 'cpp' : lang === 'javascript' ? 'js' : 'java';
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `solution.${ext}`;
    a.click(); URL.revokeObjectURL(url);
  };

  const formatTime = (d) => {
    const diff = Date.now() - new Date(d).getTime();
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) return (
    <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#6366f1]" /></div>
  );

  if (submissions.length === 0) return (
    <div className="text-center py-12">
      <Terminal className="w-10 h-10 text-[#555566] mx-auto mb-3" />
      <p className="text-sm text-[#8888a0]">No submissions yet</p>
      <p className="text-xs text-[#555566] mt-1">Submit your solution to see history here.</p>
    </div>
  );

  return (
    <div className="space-y-3 font-inter">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-[#555566]">{submissions.length} submissions</span>
        <button onClick={fetchSubmissions} className="flex items-center gap-1 text-xs text-[#6366f1] hover:text-[#8b5cf6] transition-colors">
          <RefreshCw size={12} /> Refresh
        </button>
      </div>

      {/* Rows */}
      {submissions.map(sub => {
        const st = STATUS_MAP[sub.status] || STATUS_MAP.pending;
        const Icon = st.icon;
        return (
          <div key={sub._id}
            className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all hover:bg-white/[0.03]"
            style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.06)' }}
            onClick={() => setSelected(sub)}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: st.bg }}>
              <Icon size={14} style={{ color: st.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold" style={{ color: st.color }}>{st.label}</span>
                <span className="text-[10px] text-[#555566]">{sub.language}</span>
              </div>
              <div className="flex items-center gap-3 mt-0.5 text-[10px] text-[#555566]">
                <span>{sub.testCasesPassed}/{sub.testCasesTotal} passed</span>
                {sub.runtime > 0 && <span>{sub.runtime.toFixed(3)}s</span>}
                {sub.memory > 0 && <span>{sub.memory}KB</span>}
              </div>
            </div>
            <span className="text-[10px] text-[#555566] shrink-0">{formatTime(sub.createdAt)}</span>
          </div>
        );
      })}

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }} onClick={() => setSelected(null)}>
          <div className="glass rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden" style={{ background: '#121218' }} onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-2.5">
                {(() => { const st = STATUS_MAP[selected.status] || STATUS_MAP.pending; return (
                  <span className="text-sm font-bold" style={{ color: st.color }}>{st.label}</span>
                ); })()}
                <span className="text-xs text-[#555566]">{selected.language}</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => copyCode(selected.code)} className="p-2 rounded-lg text-[#8888a0] hover:text-[#f0f0f5] transition-colors" style={{ background: 'rgba(255,255,255,0.04)' }}>
                  {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                </button>
                <button onClick={() => downloadCode(selected.code, selected.language)} className="p-2 rounded-lg text-[#8888a0] hover:text-[#f0f0f5] transition-colors" style={{ background: 'rgba(255,255,255,0.04)' }}>
                  <Download size={14} />
                </button>
                <button onClick={() => setSelected(null)} className="p-2 rounded-lg text-[#8888a0] hover:text-[#f0f0f5] transition-colors">
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Metrics */}
            <div className="flex gap-4 px-4 py-3 text-xs" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <span className="text-[#8888a0]">Tests: <strong className="text-[#f0f0f5]">{selected.testCasesPassed}/{selected.testCasesTotal}</strong></span>
              {selected.runtime > 0 && <span className="text-[#8888a0]">Runtime: <strong className="text-[#22c55e]">{selected.runtime.toFixed(3)}s</strong></span>}
              {selected.memory > 0 && <span className="text-[#8888a0]">Memory: <strong className="text-[#f0f0f5]">{selected.memory}KB</strong></span>}
              <span className="text-[#555566] ml-auto">{formatTime(selected.createdAt)}</span>
            </div>

            {/* Code */}
            <div className="overflow-auto max-h-[60vh]">
              <pre className="p-4 text-xs font-jetbrains text-[#c8c8d0] leading-5 whitespace-pre-wrap" style={{ background: 'rgba(255,255,255,0.01)' }}>
                <code>{selected.code}</code>
              </pre>
            </div>

            {/* Error */}
            {selected.errorMessage && (
              <div className="px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(239,68,68,0.05)' }}>
                <span className="text-xs font-semibold text-red-400 block mb-1">Error</span>
                <pre className="text-xs font-jetbrains text-red-300 whitespace-pre-wrap">{selected.errorMessage}</pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionHistory;
