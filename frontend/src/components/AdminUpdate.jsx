import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../utils/axiosClient';
import { useNavigate, useParams } from 'react-router';
import { useEffect, useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Plus,
  Trash2,
  Code2,
  FileText,
  ChevronRight,
  AlertCircle,
  X,
  Eye,
  EyeOff,
  Hash,
  Tag,
  Cpu,
  Sparkles,
  Terminal,
  Brain,
  TestTube,
  FileCode,
  Server,
  Save,
  RefreshCw,
  ArrowLeft
} from "lucide-react";
import Navbar from '../components/Navbar';

// Updated Zod schema - matches your create page schema
const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.enum(['array', 'linkedList', 'graph', 'dp']),
  visibleTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required'),
      explanation: z.string().optional()
    })
  ).min(1, 'At least one visible test case required'),
  hiddenTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required')
    })
  ).min(1, 'At least one hidden test case required'),
  startCode: z.array(
    z.object({
      language: z.enum(['C++', 'Java', 'JavaScript']),
      initialCode: z.string().min(1, 'Initial code is required')
    })
  ).length(3, 'All three languages required'),
  referenceSolution: z.array(
    z.object({
      language: z.enum(['C++', 'Java', 'JavaScript']),
      completeCode: z.string().min(1, 'Complete code is required')
    })
  ).length(3, 'All three languages required')
});

function AdminUpdate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    setValue,
    watch,
    reset,
    trigger
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      title: '',
      description: '',
      difficulty: 'medium',
      tags: 'array',
      visibleTestCases: [{ input: '', output: '', explanation: '' }],
      hiddenTestCases: [{ input: '', output: '' }],
      startCode: [
        { language: 'C++', initialCode: '' },
        { language: 'Java', initialCode: '' },
        { language: 'JavaScript', initialCode: '' }
      ],
      referenceSolution: [
        { language: 'C++', completeCode: '' },
        { language: 'Java', completeCode: '' },
        { language: 'JavaScript', completeCode: '' }
      ]
    }
  });

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible
  } = useFieldArray({
    control,
    name: 'visibleTestCases'
  });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden
  } = useFieldArray({
    control,
    name: 'hiddenTestCases'
  });

  // Fetch existing problem data
  useEffect(() => {
    const fetchProblem = async () => {
      if (!id) {
        navigate('/admin');
        return;
      }

      try {
        setIsLoading(true);
        const response = await axiosClient.get(`/problem/problemById/${id}`);
        const problem = response.data;

        console.log('Fetched problem:', problem);

        // Map backend data to form structure
        const formData = {
          title: problem.title || '',
          description: problem.description || '',
          difficulty: problem.difficulty || 'medium',
          tags: problem.tags || 'array',
          visibleTestCases: problem.visibleTestCases?.length > 0
            ? problem.visibleTestCases
            : [{ input: '', output: '', explanation: '' }],
          hiddenTestCases: problem.hiddenTestCases?.length > 0
            ? problem.hiddenTestCases
            : [{ input: '', output: '' }],
          startCode: problem.startCode?.length > 0
            ? problem.startCode
            : [
                { language: 'C++', initialCode: '' },
                { language: 'Java', initialCode: '' },
                { language: 'JavaScript', initialCode: '' }
              ],
          referenceSolution: problem.referenceSolution?.length > 0
            ? problem.referenceSolution
            : [
                { language: 'C++', completeCode: '' },
                { language: 'Java', completeCode: '' },
                { language: 'JavaScript', completeCode: '' }
              ]
        };

        reset(formData);
        setInitialLoad(false);
      } catch (error) {
        console.error('Fetch error:', error);
        alert(`Error loading problem: ${error.response?.data?.message || error.message}`);
        navigate('/admin');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProblem();
  }, [id, reset, navigate]);

  const onSubmit = async (data) => {
    try {
      console.log('Updating problem:', data);
      await axiosClient.put(`/problem/update/${id}`, data);
      alert('Problem updated successfully!');
      navigate('/admin');
    } catch (error) {
      console.error('Update error:', error);
      alert(`Error: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all changes?')) {
      reset();
    }
  };

  // Watch form values
  const difficultyValue = watch('difficulty');
  const tagsValue = watch('tags');

  if (isLoading) {
    return (
      <div className="min-h-screen font-inter flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <Navbar className="font-inter" />
        <div className="text-center">
          <div className="p-6 rounded-2xl glass">
            <div className="h-12 w-12 mx-auto mb-6 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
              <Terminal className="h-6 w-6 text-white animate-pulse" />
            </div>
            <div className="space-y-4">
              <div className="h-3 w-48 rounded-full animate-pulse mx-auto" style={{ background: 'rgba(255,255,255,0.06)' }} />
              <div className="h-3 w-32 rounded-full animate-pulse mx-auto" style={{ background: 'rgba(255,255,255,0.06)' }} />
              <div className="pt-6">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#6366f1] border-t-transparent mx-auto" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-inter relative overflow-hidden" style={{ background: '#0a0a0f' }}>
      <Navbar className="font-inter" />
      {/* Animated Background */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(to right, rgba(99, 102, 241, 0.07) 1px, transparent 1px),
                           linear-gradient(to bottom, rgba(99, 102, 241, 0.07) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-[#6366f1]/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-[#3b82f6]/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-xl" style={{ background: 'rgba(10,10,15,0.95)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                <RefreshCw className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6366f1] via-[#818cf8] to-[#3b82f6] bg-clip-text text-transparent">
                  Update Problem
                </h1>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-[#8888a0]">Editing:</span>
                  <span className="px-2 py-0.5 rounded text-xs font-mono text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    ID: {id}
                  </span>
                  {!initialLoad && (
                    <span className={`px-2 py-0.5 rounded text-xs ${isDirty ? 'text-amber-300' : 'text-emerald-300'}`}
                      style={isDirty
                        ? { background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }
                        : { background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }
                      }
                    >
                      {isDirty ? 'Unsaved Changes' : 'Synced'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="flex items-center gap-2 px-4 py-2 text-[#8888a0] hover:text-[#f0f0f5] rounded-xl transition-colors"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Admin
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-6xl relative z-10">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-1 w-12 rounded-full" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }} />
            <h2 className="text-3xl font-bold text-[#f0f0f5]">Problem Editor</h2>
          </div>
          <p className="text-[#8888a0]">Update an existing coding challenge with new details</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information */}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="flex items-center gap-3 p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="p-2.5 rounded-lg" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-[#f0f0f5] font-semibold">Basic Information</h3>
                <p className="text-sm text-[#8888a0]">Update the core problem details</p>
              </div>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Title */}
                <div className="space-y-3">
                  <label htmlFor="title" className="text-xs font-medium text-[#8888a0] mb-1.5 block">
                    <span className="flex items-center gap-2">
                      <Hash className="h-4 w-4 text-[#6366f1]" />
                      Problem Title
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      id="title"
                      {...register('title')}
                      placeholder="e.g., Two Sum"
                      className="w-full px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                      style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${errors.title ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.08)'}` }}
                    />
                    {errors.title && (
                      <div className="absolute -bottom-6 left-0 flex items-center gap-1.5 text-red-400 text-sm">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.title.message}
                      </div>
                    )}
                  </div>
                </div>

                {/* Difficulty */}
                <div className="space-y-3">
                  <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">
                    <span className="flex items-center gap-2">
                      <Brain className="h-4 w-4 text-[#6366f1]" />
                      Difficulty
                    </span>
                  </label>
                  <Select
                    value={difficultyValue}
                    onValueChange={(value) => setValue('difficulty', value)}
                  >
                    <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-[#f0f0f5] h-10 rounded-xl">
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#16161e] border-white/[0.08] text-[#f0f0f5]">
                      <SelectItem value="easy">
                        <div className="flex items-center gap-3">
                          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                          <div>
                            <span className="text-emerald-400">Easy</span>
                            <p className="text-xs text-[#555566]">Beginner-friendly problems</p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="medium">
                        <div className="flex items-center gap-3">
                          <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                          <div>
                            <span className="text-amber-400">Medium</span>
                            <p className="text-xs text-[#555566]">Moderate complexity</p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="hard">
                        <div className="flex items-center gap-3">
                          <div className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                          <div>
                            <span className="text-rose-400">Hard</span>
                            <p className="text-xs text-[#555566]">Advanced algorithms</p>
                          </div>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Category */}
              <div className="space-y-3">
                <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">
                  <span className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-[#6366f1]" />
                    Category
                  </span>
                </label>
                <Select
                  value={tagsValue}
                  onValueChange={(value) => setValue('tags', value)}
                >
                  <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-[#f0f0f5] h-10 rounded-xl">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#16161e] border-white/[0.08] text-[#f0f0f5]">
                    <SelectItem value="array">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                        <span>Array</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="linkedList">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-purple-500" />
                        <span>Linked List</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="graph">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span>Graph</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="dp">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-orange-500" />
                        <span>Dynamic Programming</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Description */}
              <div className="space-y-3">
                <label htmlFor="description" className="text-xs font-medium text-[#8888a0] mb-1.5 block">
                  <span className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#6366f1]" />
                    Description
                    <span className="ml-2 px-2 py-0.5 rounded text-xs text-[#555566]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <Sparkles className="h-3 w-3 mr-1 inline" />
                      Markdown
                    </span>
                  </span>
                </label>
                <div className="relative">
                  <textarea
                    id="description"
                    {...register('description')}
                    placeholder="Describe the problem statement, constraints, and examples..."
                    className="w-full px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40 min-h-[180px] resize-none"
                    style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${errors.description ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.08)'}` }}
                  />
                  {errors.description && (
                    <div className="absolute -bottom-6 left-0 flex items-center gap-1.5 text-red-400 text-sm">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.description.message}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Test Cases */}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="flex items-center gap-3 p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="p-2.5 rounded-lg" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                <TestTube className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-[#f0f0f5] font-semibold">Test Cases</h3>
                <p className="text-sm text-[#8888a0]">Update visible and hidden test cases</p>
              </div>
            </div>
            <div className="p-6">
              {/* Visible Test Cases */}
              <div className="space-y-6 mb-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                      <Eye className="h-4 w-4 text-[#6366f1]" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#f0f0f5]">Visible Test Cases</h3>
                      <p className="text-sm text-[#8888a0]">Shown to users as examples</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
                    className="flex items-center gap-2 px-4 py-2 text-white rounded-xl text-sm"
                    style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
                  >
                    <Plus className="h-4 w-4" />
                    Add Case
                  </button>
                </div>

                <div className="grid gap-4">
                  {visibleFields.map((field, index) => (
                    <div key={field.id} className="rounded-xl p-5 space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <span className="px-2 py-1 rounded text-xs font-medium text-[#818cf8]" style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)' }}>
                            Case {index + 1}
                          </span>
                          {index === 0 && (
                            <span className="px-2 py-1 rounded text-xs font-medium text-emerald-300" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                              Example
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeVisible(index)}
                          className="p-1.5 text-[#555566] hover:text-red-400 rounded-lg transition-colors"
                          style={{ background: 'rgba(255,255,255,0.02)' }}
                          disabled={visibleFields.length === 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Input</label>
                          <input
                            {...register(`visibleTestCases.${index}.input`)}
                            placeholder="e.g., nums = [2,7,11,15], target = 9"
                            className="w-full px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Output</label>
                          <input
                            {...register(`visibleTestCases.${index}.output`)}
                            placeholder="e.g., [0,1]"
                            className="w-full px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Explanation (Optional)</label>
                        <textarea
                          {...register(`visibleTestCases.${index}.explanation`)}
                          placeholder="Explain the reasoning..."
                          className="w-full px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40 resize-none"
                          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                          rows={2}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="my-8" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }} />

              {/* Hidden Test Cases */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg" style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.2)' }}>
                      <EyeOff className="h-4 w-4 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#f0f0f5]">Hidden Test Cases</h3>
                      <p className="text-sm text-[#8888a0]">Used for evaluation only</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => appendHidden({ input: '', output: '' })}
                    className="flex items-center gap-2 px-4 py-2 text-white rounded-xl text-sm"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
                  >
                    <Plus className="h-4 w-4" />
                    Add Case
                  </button>
                </div>

                <div className="grid gap-4">
                  {hiddenFields.map((field, index) => (
                    <div key={field.id} className="rounded-xl p-5 space-y-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="flex justify-between items-center">
                        <span className="px-2 py-1 rounded text-xs font-medium text-purple-300" style={{ background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.3)' }}>
                          Hidden Case {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeHidden(index)}
                          className="p-1.5 text-[#555566] hover:text-red-400 rounded-lg transition-colors"
                          style={{ background: 'rgba(255,255,255,0.02)' }}
                          disabled={hiddenFields.length === 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Input</label>
                          <input
                            {...register(`hiddenTestCases.${index}.input`)}
                            placeholder="Hidden test input"
                            className="w-full px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Output</label>
                          <input
                            {...register(`hiddenTestCases.${index}.output`)}
                            placeholder="Expected output"
                            className="w-full px-3 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none focus:ring-2 focus:ring-[#6366f1]/40"
                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Code Templates */}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="flex items-center gap-3 p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="p-2.5 rounded-lg" style={{ background: 'linear-gradient(135deg, #10b981, #14b8a6)' }}>
                <FileCode className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-[#f0f0f5] font-semibold">Code Templates</h3>
                <p className="text-sm text-[#8888a0]">Update starter code and solutions for each language</p>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-8">
                {/* C++ */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}>
                      <Cpu className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#f0f0f5]">C++</h3>
                      <p className="text-sm text-[#8888a0]">Update starter code and solution</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Starter Code</label>
                      <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <textarea
                          {...register(`startCode.0.initialCode`)}
                          className="w-full bg-transparent font-mono text-sm text-[#8888a0] border-0 focus:ring-0 p-0 min-h-[150px] resize-none outline-none"
                          rows={8}
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Reference Solution</label>
                      <div className="rounded-xl p-4" style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.15)' }}>
                        <textarea
                          {...register(`referenceSolution.0.completeCode`)}
                          className="w-full bg-transparent font-mono text-sm text-emerald-300 border-0 focus:ring-0 p-0 min-h-[150px] resize-none outline-none"
                          rows={8}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }} />

                {/* Java */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg" style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.2)' }}>
                      <Server className="h-5 w-5 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#f0f0f5]">Java</h3>
                      <p className="text-sm text-[#8888a0]">Update starter code and solution</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Starter Code</label>
                      <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <textarea
                          {...register(`startCode.1.initialCode`)}
                          className="w-full bg-transparent font-mono text-sm text-[#8888a0] border-0 focus:ring-0 p-0 min-h-[150px] resize-none outline-none"
                          rows={8}
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Reference Solution</label>
                      <div className="rounded-xl p-4" style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.15)' }}>
                        <textarea
                          {...register(`referenceSolution.1.completeCode`)}
                          className="w-full bg-transparent font-mono text-sm text-emerald-300 border-0 focus:ring-0 p-0 min-h-[150px] resize-none outline-none"
                          rows={8}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }} />

                {/* JavaScript */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg" style={{ background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.2)' }}>
                      <Code2 className="h-5 w-5 text-yellow-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#f0f0f5]">JavaScript</h3>
                      <p className="text-sm text-[#8888a0]">Update starter code and solution</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Starter Code</label>
                      <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <textarea
                          {...register(`startCode.2.initialCode`)}
                          className="w-full bg-transparent font-mono text-sm text-[#8888a0] border-0 focus:ring-0 p-0 min-h-[150px] resize-none outline-none"
                          rows={8}
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-xs font-medium text-[#8888a0] mb-1.5 block">Reference Solution</label>
                      <div className="rounded-xl p-4" style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.15)' }}>
                        <textarea
                          {...register(`referenceSolution.2.completeCode`)}
                          className="w-full bg-transparent font-mono text-sm text-emerald-300 border-0 focus:ring-0 p-0 min-h-[150px] resize-none outline-none"
                          rows={8}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-8" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                disabled={!isDirty || isSubmitting}
                className="flex items-center gap-2 px-6 py-3 text-[#8888a0] rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <RefreshCw className="h-4 w-4" />
                Reset Changes
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="flex items-center gap-2 px-6 py-3 text-red-400 rounded-xl transition-colors"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !isDirty}
              className="flex items-center gap-3 px-10 py-3 text-white rounded-xl text-lg font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
            >
              {isSubmitting ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  Update Problem
                </>
              )}
            </button>
          </div>
        </form>

        {/* Validation Summary */}
        {(errors.visibleTestCases || errors.hiddenTestCases || errors.startCode || errors.referenceSolution) && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 max-w-md animate-slide-up z-50">
            <div className="glass rounded-2xl p-5" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
                  <AlertCircle className="h-5 w-5 text-red-400" />
                </div>
                <h4 className="font-bold text-red-300 text-lg">Validation Required</h4>
              </div>
              <div className="space-y-2">
                {errors.visibleTestCases && (
                  <div className="flex items-center gap-2 text-red-400">
                    <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                    {errors.visibleTestCases.message}
                  </div>
                )}
                {errors.hiddenTestCases && (
                  <div className="flex items-center gap-2 text-red-400">
                    <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                    {errors.hiddenTestCases.message}
                  </div>
                )}
                {errors.startCode && (
                  <div className="flex items-center gap-2 text-red-400">
                    <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                    {errors.startCode.message}
                  </div>
                )}
                {errors.referenceSolution && (
                  <div className="flex items-center gap-2 text-red-400">
                    <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                    {errors.referenceSolution.message}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translate(-50%, 20px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }

        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }

        .glass {
          background: rgba(255,255,255,0.03);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.06);
        }

        ::-webkit-scrollbar {
          width: 10px;
        }

        ::-webkit-scrollbar-track {
          background: #0a0a0f;
        }

        ::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 5px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.15);
        }

        body {
          background: #0a0a0f;
          color: #f0f0f5;
        }

        [data-radix-popper-content-wrapper] {
          z-index: 9999 !important;
        }
      `}</style>
    </div>
  );
}

export default AdminUpdate;
