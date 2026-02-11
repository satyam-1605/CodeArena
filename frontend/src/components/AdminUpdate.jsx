import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../utils/axiosClient';
import { useNavigate, useParams } from 'react-router';
import { useEffect, useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { 
  Input 
} from "@/components/ui/input";
import { 
  Label 
} from "@/components/ui/label";
import { 
  Textarea 
} from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { 
  Button 
} from "@/components/ui/button";
import { 
  Separator 
} from "@/components/ui/separator";
import { 
  Badge 
} from "@/components/ui/badge";
import { 
  Plus, 
  Trash2, 
  Code2, 
  FileText, 
  Settings, 
  Play, 
  ChevronRight,
  AlertCircle,
  CheckCircle,
  X,
  Eye,
  EyeOff,
  Hash,
  Tag,
  Clock,
  Cpu,
  Send,
  Sparkles,
  Zap,
  Layers,
  Terminal,
  Brain,
  TestTube,
  FileCode,
  Server,
  Loader2,
  Save,
  RefreshCw,
  ArrowLeft
} from "lucide-react";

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
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800/50 backdrop-blur-sm">
            <div className="h-12 w-12 mx-auto mb-6 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Terminal className="h-6 w-6 text-white animate-pulse" />
            </div>
            <div className="space-y-4">
              <div className="h-3 w-48 bg-slate-800 rounded-full animate-pulse mx-auto" />
              <div className="h-3 w-32 bg-slate-800 rounded-full animate-pulse mx-auto" />
              <div className="pt-6">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent mx-auto" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(to right, rgba(120, 119, 198, 0.1) 1px, transparent 1px),
                           linear-gradient(to bottom, rgba(120, 119, 198, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-amber-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-800/50 bg-[#121212]/95 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/20">
                <RefreshCw className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                  Update Problem
                </h1>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-400">Editing:</span>
                  <Badge variant="outline" className="bg-slate-900/50 border-slate-700 text-xs font-mono">
                    ID: {id}
                  </Badge>
                  {!initialLoad && (
                    <Badge className={`${isDirty ? 'bg-amber-900/50 text-amber-300' : 'bg-emerald-900/50 text-emerald-300'} text-xs`}>
                      {isDirty ? 'Unsaved Changes' : 'Synced'}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('/admin')}
                className="gap-2 text-slate-300 hover:text-white hover:bg-slate-800/50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Admin
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 max-w-6xl relative z-10">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-1 w-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" />
            <h2 className="text-3xl font-bold text-white">Problem Editor</h2>
          </div>
          <p className="text-slate-400">Update an existing coding challenge with new details</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information */}
          <Card className="bg-slate-900/50 border-slate-800/50 shadow-2xl shadow-amber-500/5 backdrop-blur-sm">
            <CardHeader className="border-b border-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-white">Basic Information</CardTitle>
                  <CardDescription className="text-slate-400">
                    Update the core problem details
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Title */}
                <div className="space-y-3">
                  <Label htmlFor="title" className="text-slate-300 flex items-center gap-2">
                    <Hash className="h-4 w-4 text-amber-400" />
                    Problem Title
                  </Label>
                  <div className="relative">
                    <Input
                      id="title"
                      {...register('title')}
                      placeholder="e.g., Two Sum"
                      className={`bg-slate-900 border-2 ${errors.title ? 'border-red-500/50' : 'border-slate-700'} text-white placeholder:text-slate-500 h-12 rounded-xl focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20`}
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
                  <Label className="text-slate-300 flex items-center gap-2">
                    <Brain className="h-4 w-4 text-amber-400" />
                    Difficulty
                  </Label>
                  <Select 
                    value={difficultyValue} 
                    onValueChange={(value) => setValue('difficulty', value)}
                  >
                    <SelectTrigger className={`bg-slate-900 border-2 ${errors.difficulty ? 'border-red-500/50' : 'border-slate-700'} text-white h-12 rounded-xl`}>
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700 text-white">
                      <SelectItem value="easy" className="hover:bg-slate-800 focus:bg-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                          <div>
                            <span className="text-emerald-400">Easy</span>
                            <p className="text-xs text-slate-400">Beginner-friendly problems</p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="medium" className="hover:bg-slate-800 focus:bg-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                          <div>
                            <span className="text-amber-400">Medium</span>
                            <p className="text-xs text-slate-400">Moderate complexity</p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="hard" className="hover:bg-slate-800 focus:bg-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                          <div>
                            <span className="text-rose-400">Hard</span>
                            <p className="text-xs text-slate-400">Advanced algorithms</p>
                          </div>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Category */}
              <div className="space-y-3">
                <Label className="text-slate-300 flex items-center gap-2">
                  <Tag className="h-4 w-4 text-amber-400" />
                  Category
                </Label>
                <Select 
                  value={tagsValue} 
                  onValueChange={(value) => setValue('tags', value)}
                >
                  <SelectTrigger className={`bg-slate-900 border-2 ${errors.tags ? 'border-red-500/50' : 'border-slate-700'} text-white h-12 rounded-xl`}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700 text-white">
                    <SelectItem value="array" className="hover:bg-slate-800 focus:bg-slate-800">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                        <span>Array</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="linkedList" className="hover:bg-slate-800 focus:bg-slate-800">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-purple-500" />
                        <span>Linked List</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="graph" className="hover:bg-slate-800 focus:bg-slate-800">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span>Graph</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="dp" className="hover:bg-slate-800 focus:bg-slate-800">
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
                <Label htmlFor="description" className="text-slate-300 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-amber-400" />
                  Description
                  <Badge variant="outline" className="ml-2 bg-slate-800/50 border-slate-700 text-xs">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Markdown
                  </Badge>
                </Label>
                <div className="relative">
                  <Textarea
                    id="description"
                    {...register('description')}
                    placeholder="Describe the problem statement, constraints, and examples..."
                    className={`bg-slate-900 border-2 ${errors.description ? 'border-red-500/50' : 'border-slate-700'} text-white placeholder:text-slate-500 min-h-[180px] rounded-xl resize-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20`}
                  />
                  {errors.description && (
                    <div className="absolute -bottom-6 left-0 flex items-center gap-1.5 text-red-400 text-sm">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.description.message}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Test Cases */}
          <Card className="bg-slate-900/50 border-slate-800/50 shadow-2xl shadow-amber-500/5 backdrop-blur-sm">
            <CardHeader className="border-b border-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
                  <TestTube className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-white">Test Cases</CardTitle>
                  <CardDescription className="text-slate-400">
                    Update visible and hidden test cases
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {/* Visible Test Cases */}
              <div className="space-y-6 mb-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-900/30 border border-blue-800/50">
                      <Eye className="h-4 w-4 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Visible Test Cases</h3>
                      <p className="text-sm text-slate-400">Shown to users as examples</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-lg shadow-blue-500/25"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Case
                  </Button>
                </div>
                
                <div className="grid gap-4">
                  {visibleFields.map((field, index) => (
                    <div key={field.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <Badge className="bg-blue-900/50 text-blue-300 border-blue-800">
                            Case {index + 1}
                          </Badge>
                          {index === 0 && (
                            <Badge className="bg-emerald-900/30 text-emerald-300 border-emerald-800 text-xs">
                              Example
                            </Badge>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeVisible(index)}
                          className="text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                          disabled={visibleFields.length === 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-slate-300">Input</Label>
                          <Input
                            {...register(`visibleTestCases.${index}.input`)}
                            placeholder="e.g., nums = [2,7,11,15], target = 9"
                            className="bg-slate-800 border-slate-700 text-white rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-slate-300">Output</Label>
                          <Input
                            {...register(`visibleTestCases.${index}.output`)}
                            placeholder="e.g., [0,1]"
                            className="bg-slate-800 border-slate-700 text-white rounded-lg"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label className="text-slate-300">Explanation (Optional)</Label>
                        <Textarea
                          {...register(`visibleTestCases.${index}.explanation`)}
                          placeholder="Explain the reasoning..."
                          className="bg-slate-800 border-slate-700 text-white rounded-lg resize-none"
                          rows={2}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator className="my-8 bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

              {/* Hidden Test Cases */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-900/30 border border-purple-800/50">
                      <EyeOff className="h-4 w-4 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Hidden Test Cases</h3>
                      <p className="text-sm text-slate-400">Used for evaluation only</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={() => appendHidden({ input: '', output: '' })}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg shadow-purple-500/25"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Case
                  </Button>
                </div>
                
                <div className="grid gap-4">
                  {hiddenFields.map((field, index) => (
                    <div key={field.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                      <div className="flex justify-between items-center">
                        <Badge className="bg-purple-900/50 text-purple-300 border-purple-800">
                          Hidden Case {index + 1}
                        </Badge>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeHidden(index)}
                          className="text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                          disabled={hiddenFields.length === 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-slate-300">Input</Label>
                          <Input
                            {...register(`hiddenTestCases.${index}.input`)}
                            placeholder="Hidden test input"
                            className="bg-slate-800 border-slate-700 text-white rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-slate-300">Output</Label>
                          <Input
                            {...register(`hiddenTestCases.${index}.output`)}
                            placeholder="Expected output"
                            className="bg-slate-800 border-slate-700 text-white rounded-lg"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Code Templates */}
          <Card className="bg-slate-900/50 border-slate-800/50 shadow-2xl shadow-amber-500/5 backdrop-blur-sm">
            <CardHeader className="border-b border-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500">
                  <FileCode className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-white">Code Templates</CardTitle>
                  <CardDescription className="text-slate-400">
                    Update starter code and solutions for each language
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-8">
                {/* C++ */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-900/30 border border-blue-800/50">
                      <Cpu className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">C++</h3>
                      <p className="text-sm text-slate-400">Update starter code and solution</p>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="text-slate-300">Starter Code</Label>
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                        <Textarea
                          {...register(`startCode.0.initialCode`)}
                          className="w-full bg-transparent font-mono text-sm text-slate-300 border-0 focus:ring-0 p-0 min-h-[150px] resize-none"
                          rows={8}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <Label className="text-slate-300">Reference Solution</Label>
                      <div className="bg-emerald-900/10 border border-emerald-800/30 rounded-xl p-4">
                        <Textarea
                          {...register(`referenceSolution.0.completeCode`)}
                          className="w-full bg-transparent font-mono text-sm text-emerald-300 border-0 focus:ring-0 p-0 min-h-[150px] resize-none"
                          rows={8}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Separator className="bg-slate-800/50" />

                {/* Java */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-orange-900/30 border border-orange-800/50">
                      <Server className="h-5 w-5 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Java</h3>
                      <p className="text-sm text-slate-400">Update starter code and solution</p>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="text-slate-300">Starter Code</Label>
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                        <Textarea
                          {...register(`startCode.1.initialCode`)}
                          className="w-full bg-transparent font-mono text-sm text-slate-300 border-0 focus:ring-0 p-0 min-h-[150px] resize-none"
                          rows={8}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <Label className="text-slate-300">Reference Solution</Label>
                      <div className="bg-emerald-900/10 border border-emerald-800/30 rounded-xl p-4">
                        <Textarea
                          {...register(`referenceSolution.1.completeCode`)}
                          className="w-full bg-transparent font-mono text-sm text-emerald-300 border-0 focus:ring-0 p-0 min-h-[150px] resize-none"
                          rows={8}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Separator className="bg-slate-800/50" />

                {/* JavaScript */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-yellow-900/30 border border-yellow-800/50">
                      <Code2 className="h-5 w-5 text-yellow-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">JavaScript</h3>
                      <p className="text-sm text-slate-400">Update starter code and solution</p>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="text-slate-300">Starter Code</Label>
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                        <Textarea
                          {...register(`startCode.2.initialCode`)}
                          className="w-full bg-transparent font-mono text-sm text-slate-300 border-0 focus:ring-0 p-0 min-h-[150px] resize-none"
                          rows={8}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <Label className="text-slate-300">Reference Solution</Label>
                      <div className="bg-emerald-900/10 border border-emerald-800/30 rounded-xl p-4">
                        <Textarea
                          {...register(`referenceSolution.2.completeCode`)}
                          className="w-full bg-transparent font-mono text-sm text-emerald-300 border-0 focus:ring-0 p-0 min-h-[150px] resize-none"
                          rows={8}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-8 border-t border-slate-800/50">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                disabled={!isDirty || isSubmitting}
                className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white px-6 py-5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset Changes
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/admin')}
                className="border-red-800/50 text-red-300 hover:bg-red-900/30 hover:text-red-200 px-6 py-5 rounded-xl"
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
            
            <Button
              type="submit"
              disabled={isSubmitting || !isDirty}
              className="bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 hover:from-amber-600 hover:via-orange-600 hover:to-red-600 text-white shadow-lg shadow-amber-500/25 px-10 py-6 rounded-xl text-lg font-semibold hover:shadow-xl hover:shadow-amber-500/35 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-amber-500/25"
            >
              {isSubmitting ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent mr-3" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="h-5 w-5 mr-3" />
                  Update Problem
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Validation Summary */}
        {(errors.visibleTestCases || errors.hiddenTestCases || errors.startCode || errors.referenceSolution) && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 max-w-md animate-slide-up z-50">
            <Card className="bg-gradient-to-r from-red-900/30 to-rose-900/30 border-red-800/50 backdrop-blur-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-red-900/50 border border-red-800">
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
              </CardContent>
            </Card>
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
        
        ::-webkit-scrollbar {
          width: 10px;
        }
        
        ::-webkit-scrollbar-track {
          background: #1e293b;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #475569;
          border-radius: 5px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
        
        body {
          background: #121212;
          color: #f1f5f9;
        }
        
        [data-radix-popper-content-wrapper] {
          z-index: 9999 !important;
        }
      `}</style>
    </div>
  );
}

export default AdminUpdate;