import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../utils/axiosClient';
import { useNavigate, useParams } from 'react-router';
import { useEffect, useState } from 'react';
import {
  Plus, Trash2, Code2, FileText, ArrowLeft, ArrowRight, AlertCircle,
  Eye, EyeOff, Hash, Tag, Save, Brain, TestTube, FileCode, Check, ChevronDown, Loader2, RotateCcw
} from "lucide-react";
import Navbar from '../components/Navbar';
import { toast } from 'sonner';

const LANGUAGES = [
  { name: 'C++', color: '#3b82f6', starter: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}' },
  { name: 'C', color: '#6366f1', starter: '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}' },
  { name: 'Java', color: '#f97316', starter: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        \n    }\n}' },
  { name: 'JavaScript', color: '#eab308', starter: '// JavaScript solution here\n' },
  { name: 'Python', color: '#22c55e', starter: '# Python solution here\n' },
  { name: 'Go', color: '#06b6d4', starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n    \n}' },
  { name: 'Rust', color: '#ef4444', starter: 'use std::io;\n\nfn main() {\n    \n}' },
  { name: 'TypeScript', color: '#3b82f6', starter: '// TypeScript solution here\n' },
];

const STEPS = [
  { id: 'basic', label: 'Details', icon: FileText },
  { id: 'tests', label: 'Test Cases', icon: TestTube },
  { id: 'code', label: 'Code', icon: FileCode },
  { id: 'review', label: 'Review', icon: Check },
];

const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.enum(['array', 'linkedList', 'graph', 'dp']),
  visibleTestCases: z.array(z.object({
    input: z.string().min(1, 'Input is required'),
    output: z.string().min(1, 'Output is required'),
    explanation: z.string().optional()
  })).min(1, 'At least one visible test case'),
  hiddenTestCases: z.array(z.object({
    input: z.string().min(1, 'Input is required'),
    output: z.string().min(1, 'Output is required')
  })).min(1, 'At least one hidden test case'),
  startCode: z.array(z.object({
    language: z.string(),
    initialCode: z.string().min(1, 'Initial code is required')
  })).min(1, 'At least 1 language required'),
  referenceSolution: z.array(z.object({
    language: z.string(),
    completeCode: z.string().min(1, 'Complete code is required')
  })).min(1, 'At least 1 language required')
});

const inputCls = "w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40";
const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' };
const inputStyleErr = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(239,68,68,0.4)' };

const DIFF_MAP = { easy: { color: '#22c55e', label: 'Easy' }, medium: { color: '#f59e0b', label: 'Medium' }, hard: { color: '#ef4444', label: 'Hard' } };
const TAG_MAP = { array: 'Array', linkedList: 'Linked List', graph: 'Graph', dp: 'Dynamic Programming' };

function AdminUpdate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [activeLangTab, setActiveLangTab] = useState(0);

  const { register, control, handleSubmit, formState: { errors, isSubmitting, isDirty }, setValue, watch, reset, trigger } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      title: '', description: '', difficulty: 'medium', tags: 'array',
      visibleTestCases: [{ input: '', output: '', explanation: '' }],
      hiddenTestCases: [{ input: '', output: '' }],
      startCode: LANGUAGES.map(l => ({ language: l.name, initialCode: l.starter })),
      referenceSolution: LANGUAGES.map(l => ({ language: l.name, completeCode: l.starter }))
    }
  });

  const { fields: visibleFields, append: appendVisible, remove: removeVisible } = useFieldArray({ control, name: 'visibleTestCases' });
  const { fields: hiddenFields, append: appendHidden, remove: removeHidden } = useFieldArray({ control, name: 'hiddenTestCases' });

  // Fetch existing problem
  useEffect(() => {
    const fetchProblem = async () => {
      if (!id) { navigate('/admin'); return; }
      try {
        setIsLoading(true);
        const { data: problem } = await axiosClient.get(`/problem/problemById/${id}`);

        // Merge fetched languages with our LANGUAGES list — add missing ones
        const fetchedStartCodeMap = {};
        (problem.startCode || []).forEach(sc => { fetchedStartCodeMap[sc.language] = sc.initialCode; });
        const fetchedSolMap = {};
        (problem.referenceSolution || []).forEach(rs => { fetchedSolMap[rs.language] = rs.completeCode; });

        const formData = {
          title: problem.title || '',
          description: problem.description || '',
          difficulty: problem.difficulty || 'medium',
          tags: problem.tags || 'array',
          visibleTestCases: problem.visibleTestCases?.length > 0 ? problem.visibleTestCases : [{ input: '', output: '', explanation: '' }],
          hiddenTestCases: problem.hiddenTestCases?.length > 0 ? problem.hiddenTestCases : [{ input: '', output: '' }],
          startCode: LANGUAGES.map(l => ({ language: l.name, initialCode: fetchedStartCodeMap[l.name] ?? '' })),
          referenceSolution: LANGUAGES.map(l => ({ language: l.name, completeCode: fetchedSolMap[l.name] ?? '' }))
        };
        reset(formData);
      } catch (error) {
        toast.error(`Failed to load problem: ${error.response?.data?.message || error.message}`);
        navigate('/admin');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProblem();
  }, [id, reset, navigate]);

  const onSubmit = async (data) => {
    try {
      await axiosClient.put(`/problem/update/${id}`, data);
      toast.success('Problem updated successfully!');
      navigate('/admin');
    } catch (error) {
      toast.error(`Update failed: ${error.response?.data || error.message}`);
    }
  };

  const handleResetForm = () => {
    if (window.confirm('Reset all unsaved changes?')) {
      window.location.reload();
    }
  };

  const nextStep = async () => {
    let valid = true;
    if (step === 0) valid = await trigger(['title', 'description', 'difficulty', 'tags']);
    if (step === 1) valid = await trigger(['visibleTestCases', 'hiddenTestCases']);
    if (step === 2) valid = await trigger(['startCode', 'referenceSolution']);
    if (valid) setStep(s => Math.min(s + 1, STEPS.length - 1));
  };

  const prevStep = () => setStep(s => Math.max(s - 1, 0));

  const difficultyValue = watch('difficulty');
  const tagsValue = watch('tags');
  const formValues = watch();

  if (isLoading) {
    return (
      <div className="min-h-screen font-inter flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <Navbar />
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#6366f1] mx-auto mb-3" />
          <p className="text-sm text-[#8888a0]">Loading problem...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] -top-40 -right-40" style={{ background: '#f59e0b' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#3b82f6' }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
          <div>
            <button onClick={() => navigate('/admin/update')} className="flex items-center gap-1.5 text-sm text-[#8888a0] hover:text-[#f0f0f5] transition-colors mb-3">
              <ArrowLeft size={16} /> Back to Problems
            </button>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f0f0f5]">Edit Problem</h1>
              {isDirty && (
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider"
                  style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' }}>
                  Unsaved
                </span>
              )}
            </div>
            <p className="text-sm text-[#555566] mt-1">Step {step + 1} of {STEPS.length}</p>
          </div>

          <button onClick={handleResetForm}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#8888a0] hover:text-[#f0f0f5] transition-colors"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <RotateCcw size={13} /> Discard Changes
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            const Icon = s.icon;
            return (
              <div key={s.id} className="flex items-center gap-2 shrink-0">
                {i > 0 && <div className="w-8 h-px" style={{ background: done ? '#6366f1' : 'rgba(255,255,255,0.08)' }} />}
                <button type="button" onClick={() => i <= step && setStep(i)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all"
                  style={active ? { background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)' }
                    : done ? { background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)' }
                    : { background: 'rgba(255,255,255,0.03)', color: '#555566', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {done ? <Check size={14} /> : <Icon size={14} />}
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>

          {/* STEP 1: Basic Details */}
          {step === 0 && (
            <SectionCard icon={FileText} title="Problem Details" subtitle="Title, difficulty, category, and description">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <Label icon={Hash}>Title</Label>
                  <input {...register('title')} placeholder="e.g., Two Sum" className={inputCls}
                    style={errors.title ? inputStyleErr : inputStyle} />
                  <ErrorMsg error={errors.title} />
                </div>
                <div>
                  <Label icon={Brain}>Difficulty</Label>
                  <div className="relative">
                    <select value={difficultyValue} onChange={e => setValue('difficulty', e.target.value, { shouldDirty: true })}
                      className={`${inputCls} appearance-none pr-10 cursor-pointer h-12`} style={inputStyle}>
                      {['easy', 'medium', 'hard'].map(d => (
                        <option key={d} value={d} style={{ background: '#0a0a0f' }}>{DIFF_MAP[d].label}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555566] pointer-events-none" />
                  </div>
                </div>
              </div>

              <div>
                <Label icon={Tag}>Category</Label>
                <div className="relative">
                  <select value={tagsValue} onChange={e => setValue('tags', e.target.value, { shouldDirty: true })}
                    className={`${inputCls} appearance-none pr-10 cursor-pointer h-12`} style={inputStyle}>
                    {Object.entries(TAG_MAP).map(([k, v]) => (
                      <option key={k} value={k} style={{ background: '#0a0a0f' }}>{v}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555566] pointer-events-none" />
                </div>
              </div>

              <div>
                <Label icon={FileText}>Description</Label>
                <textarea {...register('description')} placeholder="Problem statement, constraints..."
                  rows={8} className={`${inputCls} resize-none`}
                  style={errors.description ? inputStyleErr : inputStyle} />
                <ErrorMsg error={errors.description} />
              </div>
            </SectionCard>
          )}

          {/* STEP 2: Test Cases */}
          {step === 1 && (
            <div className="space-y-6">
              <SectionCard icon={Eye} title="Visible Test Cases" subtitle="Shown to users as examples" color="#6366f1"
                action={<AddBtn onClick={() => appendVisible({ input: '', output: '', explanation: '' })} />}>
                <div className="space-y-4">
                  {visibleFields.map((field, i) => (
                    <div key={field.id} className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-[#818cf8]">Case {i + 1}</span>
                        <button type="button" onClick={() => removeVisible(i)} disabled={visibleFields.length === 1}
                          className="p-1 text-[#555566] hover:text-red-400 disabled:opacity-30"><Trash2 size={14} /></button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3 mb-3">
                        <div>
                          <span className="text-[10px] text-[#555566] uppercase tracking-wider block mb-1">Input</span>
                          <textarea {...register(`visibleTestCases.${i}.input`)} rows={2}
                            className={`${inputCls} resize-none text-xs font-mono`} style={inputStyle} />
                        </div>
                        <div>
                          <span className="text-[10px] text-[#555566] uppercase tracking-wider block mb-1">Expected Output</span>
                          <textarea {...register(`visibleTestCases.${i}.output`)} rows={2}
                            className={`${inputCls} resize-none text-xs font-mono`} style={inputStyle} />
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#555566] uppercase tracking-wider block mb-1">Explanation (optional)</span>
                        <input {...register(`visibleTestCases.${i}.explanation`)}
                          className={`${inputCls} text-xs`} style={inputStyle} />
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard icon={EyeOff} title="Hidden Test Cases" subtitle="Used for evaluation only" color="#a855f7"
                action={<AddBtn onClick={() => appendHidden({ input: '', output: '' })} color="#a855f7" />}>
                <div className="space-y-4">
                  {hiddenFields.map((field, i) => (
                    <div key={field.id} className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-purple-400">Hidden {i + 1}</span>
                        <button type="button" onClick={() => removeHidden(i)} disabled={hiddenFields.length === 1}
                          className="p-1 text-[#555566] hover:text-red-400 disabled:opacity-30"><Trash2 size={14} /></button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <span className="text-[10px] text-[#555566] uppercase tracking-wider block mb-1">Input</span>
                          <textarea {...register(`hiddenTestCases.${i}.input`)} rows={2}
                            className={`${inputCls} resize-none text-xs font-mono`} style={inputStyle} />
                        </div>
                        <div>
                          <span className="text-[10px] text-[#555566] uppercase tracking-wider block mb-1">Expected Output</span>
                          <textarea {...register(`hiddenTestCases.${i}.output`)} rows={2}
                            className={`${inputCls} resize-none text-xs font-mono`} style={inputStyle} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          )}

          {/* STEP 3: Code Templates */}
          {step === 2 && (
            <SectionCard icon={Code2} title="Code Templates" subtitle="Starter code and reference solutions" color="#22c55e">
              <div className="flex gap-1.5 overflow-x-auto pb-2 mb-4">
                {LANGUAGES.map((lang, i) => (
                  <button key={lang.name} type="button" onClick={() => setActiveLangTab(i)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap"
                    style={activeLangTab === i ? {
                      background: `${lang.color}18`, color: lang.color, border: `1px solid ${lang.color}35`
                    } : {
                      background: 'rgba(255,255,255,0.03)', color: '#555566', border: '1px solid rgba(255,255,255,0.06)'
                    }}>
                    {lang.name}
                  </button>
                ))}
              </div>

              {LANGUAGES.map((lang, i) => (
                <div key={lang.name} className={activeLangTab === i ? '' : 'hidden'}>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs font-medium text-[#8888a0] block mb-2">Starter Code</span>
                      <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <textarea {...register(`startCode.${i}.initialCode`)} rows={12}
                          placeholder={`Write ${lang.name} starter code for users...`}
                          className="w-full bg-transparent font-mono text-xs text-[#8888a0] placeholder:text-[#3a3a45] border-0 p-0 resize-none outline-none leading-5" />
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-[#8888a0] block mb-2">Reference Solution</span>
                      <div className="rounded-xl p-3" style={{ background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.12)' }}>
                        <textarea {...register(`referenceSolution.${i}.completeCode`)} rows={12}
                          placeholder={`Write the complete ${lang.name} solution...`}
                          className="w-full bg-transparent font-mono text-xs text-emerald-300 placeholder:text-emerald-900/50 border-0 p-0 resize-none outline-none leading-5" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </SectionCard>
          )}

          {/* STEP 4: Review */}
          {step === 3 && (
            <SectionCard icon={Check} title="Review Changes" subtitle="Verify your edits before saving" color="#22c55e">
              <div className="grid sm:grid-cols-2 gap-4">
                <ReviewItem label="Title" value={formValues.title || '—'} />
                <ReviewItem label="Difficulty">
                  <span className="text-xs font-bold capitalize" style={{ color: DIFF_MAP[formValues.difficulty]?.color }}>
                    {formValues.difficulty}
                  </span>
                </ReviewItem>
                <ReviewItem label="Category" value={TAG_MAP[formValues.tags] || formValues.tags} />
                <ReviewItem label="Visible Tests" value={`${formValues.visibleTestCases?.length || 0} case(s)`} />
                <ReviewItem label="Hidden Tests" value={`${formValues.hiddenTestCases?.length || 0} case(s)`} />
                <ReviewItem label="Languages" value={`${LANGUAGES.length} languages`} />
              </div>
              <div className="mt-4">
                <span className="text-xs font-medium text-[#555566] block mb-2">Description Preview</span>
                <div className="rounded-xl p-4 text-sm text-[#8888a0] leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  {formValues.description || 'No description provided.'}
                </div>
              </div>
            </SectionCard>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <button type="button" onClick={step === 0 ? () => navigate('/admin/update') : prevStep}
              className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-[#8888a0] transition-colors hover:text-[#f0f0f5]"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <ArrowLeft size={16} /> {step === 0 ? 'Cancel' : 'Back'}
            </button>

            {step < STEPS.length - 1 ? (
              <button type="button" onClick={nextStep}
                className="btn-shimmer flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button type="submit" disabled={isSubmitting}
                className="btn-shimmer flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-semibold text-white shadow-lg shadow-green-500/20 disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #22c55e, #06b6d4)' }}>
                {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : <><Save size={16} /> Save Changes</>}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Helpers ── */

function SectionCard({ icon: Icon, title, subtitle, color = '#6366f1', action, children }) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl" style={{ background: `${color}15` }}>
            <Icon size={16} style={{ color }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#f0f0f5]">{title}</h3>
            {subtitle && <p className="text-xs text-[#555566]">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className="p-5 space-y-5">{children}</div>
    </div>
  );
}

function Label({ icon: Icon, children }) {
  return (
    <label className="flex items-center gap-2 text-xs font-medium text-[#8888a0] mb-2">
      {Icon && <Icon size={13} className="text-[#6366f1]" />} {children}
    </label>
  );
}

function ErrorMsg({ error }) {
  if (!error) return null;
  return (
    <div className="flex items-center gap-1.5 text-red-400 text-xs mt-1.5">
      <AlertCircle size={12} /> {error.message || 'Required'}
    </div>
  );
}

function AddBtn({ onClick, color = '#6366f1' }) {
  return (
    <button type="button" onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white"
      style={{ background: `${color}` }}>
      <Plus size={14} /> Add
    </button>
  );
}

function ReviewItem({ label, value, children }) {
  return (
    <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
      <span className="text-[10px] text-[#555566] uppercase tracking-wider block mb-1">{label}</span>
      {children || <span className="text-sm font-medium text-[#f0f0f5]">{value}</span>}
    </div>
  );
}

export default AdminUpdate;
