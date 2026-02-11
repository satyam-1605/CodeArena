
import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import Editor from '@monaco-editor/react';
import { useParams } from 'react-router';
import axiosClient from "../utils/axiosClient"
import SubmissionHistory from "../components/SubmissionHistory"
import ChatAi from '../components/ChatAi';
import Editorial from '../components/Editorial';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {  Tag,
  CheckCircle2, 
  XCircle, 
  Play, 
  Send, 
  Code2, 
  FileText, 
  BookOpen,
  MessageSquare,
  Clock,
  Cpu,
  MemoryStick,
  ChevronRight,
  Terminal,
  BarChart3,
  Zap,
  Sparkles,
  ChevronDown,
  Search,
  Filter,
  Eye,
  CheckCircle,
  Target,
  TrendingUp,
  Cloud,
  Shield,
  Lightbulb,
  Brain,
  Cpu as Chip,
  Globe,
  Users,
  Rocket,
  Award,
  Flag,
  Star,
  Target as TargetIcon,
  GitBranch,
  Puzzle
} from 'lucide-react';

const langMap = {
  cpp: 'C++',
  java: 'Java',
  javascript: 'JavaScript'
};

const ProblemPage = () => {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('code');
  const editorRef = useRef(null);
  let { problemId } = useParams();

  const { handleSubmit } = useForm();

  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {
        const response = await axiosClient.get(`/problem/problemById/${problemId}`);
        const initialCode = response.data.startCode.find(sc => sc.language === langMap[selectedLanguage])?.initialCode || '';

        setProblem(response.data);
        setCode(initialCode);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching problem:', error);
        setLoading(false);
      }
    };

    fetchProblem();
  }, [problemId]);

  useEffect(() => {
    if (problem) {
      const initialCode = problem.startCode.find(sc => sc.language === langMap[selectedLanguage])?.initialCode || '';
      setCode(initialCode);
    }
  }, [selectedLanguage, problem]);

  const handleEditorChange = (value) => {
    setCode(value || '');
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
  };

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    
    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage
      });

      setRunResult(response.data);
      setLoading(false);
      setActiveRightTab('testcase');
    } catch (error) {
      console.error('Error running code:', error);
      setRunResult({
        success: false,
        error: 'Internal server error'
      });
      setLoading(false);
      setActiveRightTab('testcase');
    }
  };

  const handleSubmitCode = async () => {
    setLoading(true);
    setSubmitResult(null);
    
    try {
      const response = await axiosClient.post(`/submission/submit/${problemId}`, {
        code: code,
        language: selectedLanguage
      });

      setSubmitResult(response.data);
      setLoading(false);
      setActiveRightTab('result');
    } catch (error) {
      console.error('Error submitting code:', error);
      setSubmitResult(null);
      setLoading(false);
      setActiveRightTab('result');
    }
  };

  const getLanguageForMonaco = (lang) => {
    switch (lang) {
      case 'javascript': return 'javascript';
      case 'java': return 'java';
      case 'cpp': return 'cpp';
      default: return 'javascript';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'text-emerald-400 bg-emerald-900/30 border-emerald-800';
      case 'medium': return 'text-amber-400 bg-amber-900/30 border-amber-800';
      case 'hard': return 'text-rose-400 bg-rose-900/30 border-rose-800';
      default: return 'text-slate-400 bg-slate-800/50 border-slate-700';
    }
  };

  if (loading && !problem) {
    return (
      <div className="min-h-screen bg-[#121212] relative overflow-hidden">
        <div className="fixed inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0" style={{
            backgroundImage: `linear-gradient(to right, rgba(120, 119, 198, 0.1) 1px, transparent 1px),
                             linear-gradient(to bottom, rgba(120, 119, 198, 0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }} />
        </div>
        
        <div className="container mx-auto px-6 py-8 flex flex-col items-center justify-center min-h-screen">
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-xl opacity-20 animate-pulse" />
            <Spinner className="h-16 w-16 text-blue-400 relative z-10" />
          </div>
          <p className="mt-6 text-slate-400 text-lg">Loading problem...</p>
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
        <div className="absolute top-1/4 -left-10 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-10 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="flex flex-col lg:flex-row min-h-screen relative z-10">
        {/* Left Panel */}
        <div className="lg:w-1/2 flex flex-col border-r border-slate-800/50 min-h-screen lg:min-h-0 lg:h-screen">
          <div className="flex-1 flex flex-col min-h-0">
            <Tabs value={activeLeftTab} onValueChange={setActiveLeftTab} className="flex-1 flex flex-col h-full min-h-0">
              {/* Header */}
              <div className="sticky top-0 z-30 bg-[#121212]/95 backdrop-blur-xl border-b border-slate-800/50 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20">
                      <Puzzle className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-white">
                        {problem?.title || 'Problem Details'}
                      </h1>
                      <p className="text-sm text-slate-400">
                        Solve coding challenges
                      </p>
                    </div>
                  </div>
                  {problem && (
                    <Badge className={getDifficultyColor(problem.difficulty) + " font-medium"}>
                      {problem.difficulty?.charAt(0).toUpperCase() + problem.difficulty?.slice(1) || 'N/A'}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Tabs Navigation */}
              <div className="border-b border-slate-800/50 px-6 bg-[#121212]/80">
                <TabsList className="w-full justify-start bg-transparent p-0 h-12 gap-1">
                  <TabsTrigger 
                    value="description" 
                    className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:text-white data-[state=active]:border data-[state=active]:border-blue-500/30 px-4 py-2 rounded-lg border border-transparent hover:bg-slate-800/50 transition-all text-slate-300"
                  >
                    <FileText size={16} />
                    Description
                  </TabsTrigger>
                  <TabsTrigger 
                    value="editorial" 
                    className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:text-white data-[state=active]:border data-[state=active]:border-blue-500/30 px-4 py-2 rounded-lg border border-transparent hover:bg-slate-800/50 transition-all text-slate-300"
                  >
                    <BookOpen size={16} />
                    Editorial
                  </TabsTrigger>
                  <TabsTrigger 
                    value="solutions" 
                    className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:text-white data-[state=active]:border data-[state=active]:border-blue-500/30 px-4 py-2 rounded-lg border border-transparent hover:bg-slate-800/50 transition-all text-slate-300"
                  >
                    <Code2 size={16} />
                    Solutions
                  </TabsTrigger>
                  <TabsTrigger 
                    value="submissions" 
                    className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:text-white data-[state=active]:border data-[state=active]:border-blue-500/30 px-4 py-2 rounded-lg border border-transparent hover:bg-slate-800/50 transition-all text-slate-300"
                  >
                    <BarChart3 size={16} />
                    Submissions
                  </TabsTrigger>
                  <TabsTrigger 
                    value="chatAI" 
                    className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:text-white data-[state=active]:border data-[state=active]:border-blue-500/30 px-4 py-2 rounded-lg border border-transparent hover:bg-slate-800/50 transition-all text-slate-300"
                  >
                    <Brain size={16} />
                    AI Assistant
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Content Area */}
              <div className="flex-1 min-h-0 overflow-hidden relative"> 
                <div className="absolute inset-0 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                  {problem && (
                    <>
                      <TabsContent value="description" className="m-0 space-y-6">
                        {/* Problem Description */}
                        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-blue-500/5 backdrop-blur-sm">
                          <CardHeader className="pb-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30">
                                <TargetIcon className="h-5 w-5 text-blue-400" />
                              </div>
                              <div>
                                <CardTitle className="text-white">Problem Statement</CardTitle>
                                <CardDescription className="text-slate-400">
                                  Understand the challenge requirements
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="text-slate-300 leading-relaxed space-y-4 prose prose-invert max-w-none">
                              {problem.description}
                            </div>
                          </CardContent>
                        </Card>

                        {/* Tags */}
                        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-blue-500/5 backdrop-blur-sm">
                          <CardHeader className="pb-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30">
                                <Tag className="h-5 w-5 text-amber-400" />
                              </div>
                              <div>
                                <CardTitle className="text-white">Categories</CardTitle>
                                <CardDescription className="text-slate-400">
                                  Problem tags and topics
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="flex flex-wrap gap-2">
                              {problem.tags?.split(',').map((tag, index) => (
                                <Badge 
                                  key={index} 
                                  variant="outline" 
                                  className="border-slate-700 text-slate-300 bg-slate-800/30"
                                >
                                  {tag.trim()}
                                </Badge>
                              ))}
                            </div>
                          </CardContent>
                        </Card>

                        {/* Examples */}
                        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-blue-500/5 backdrop-blur-sm">
                          <CardHeader className="pb-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30">
                                <Lightbulb className="h-5 w-5 text-emerald-400" />
                              </div>
                              <div>
                                <CardTitle className="text-white">Examples</CardTitle>
                                <CardDescription className="text-slate-400">
                                  Test cases to understand the problem
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-6">
                            {problem.visibleTestCases?.map((example, index) => (
                              <Card 
                                key={index} 
                                className="bg-slate-800/30 border-slate-800/50"
                              >
                                <CardHeader className="py-3">
                                  <div className="flex items-center justify-between">
                                    <CardTitle className="text-sm font-medium text-slate-300">
                                      Example {index + 1}
                                    </CardTitle>
                                    <Badge variant="outline" className="border-blue-800 text-blue-300">
                                      Sample
                                    </Badge>
                                  </div>
                                </CardHeader>
                                <CardContent className="space-y-4 pt-0">
                                  <div>
                                    <p className="text-xs text-slate-500 mb-2 font-medium">Input</p>
                                    <div className="bg-slate-900/50 p-3 rounded-lg font-mono text-sm border border-slate-800 text-slate-200">
                                      {example.input}
                                    </div>
                                  </div>
                                  <div>
                                    <p className="text-xs text-slate-500 mb-2 font-medium">Output</p>
                                    <div className="bg-slate-900/50 p-3 rounded-lg font-mono text-sm border border-slate-800 text-slate-200">
                                      {example.output}
                                    </div>
                                  </div>
                                  {example.explanation && (
                                    <div>
                                      <p className="text-xs text-slate-500 mb-2 font-medium">Explanation</p>
                                      <div className="bg-slate-900/30 p-4 rounded-lg text-sm border border-slate-800/50 text-slate-300">
                                        <div className="flex items-center gap-2 mb-2">
                                          <Zap size={14} className="text-amber-400" />
                                          <span className="font-medium text-amber-300">Hint</span>
                                        </div>
                                        {example.explanation}
                                      </div>
                                    </div>
                                  )}
                                </CardContent>
                              </Card>
                            ))}
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="editorial" className="m-0">
                        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-blue-500/5 backdrop-blur-sm">
                          <CardHeader className="pb-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                                <BookOpen size={20} className="text-purple-400" />
                              </div>
                              <div>
                                <CardTitle className="text-white">Editorial</CardTitle>
                                <CardDescription className="text-slate-400">
                                  Detailed explanation and approach
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <Editorial 
                              secureUrl={problem.secureUrl} 
                              thumbnailUrl={problem.thumbnailUrl} 
                              duration={problem.duration}
                            />
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="solutions" className="m-0">
                        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-blue-500/5 backdrop-blur-sm">
                          <CardHeader className="pb-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30">
                                <Code2 size={20} className="text-green-400" />
                              </div>
                              <div>
                                <CardTitle className="text-white">Solutions</CardTitle>
                                <CardDescription className="text-slate-400">
                                  Reference implementations
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-6">
                              {problem.referenceSolution?.map((solution, index) => (
                                <Card 
                                  key={index} 
                                  className="bg-slate-800/30 border-slate-800/50"
                                >
                                  <CardHeader className="py-3">
                                    <div className="flex items-center justify-between">
                                      <CardTitle className="text-sm font-medium text-slate-300">
                                        {solution?.language} Solution
                                      </CardTitle>
                                      <Badge className="bg-blue-900/30 text-blue-300 border-blue-800">
                                        Reference
                                      </Badge>
                                    </div>
                                  </CardHeader>
                                  <CardContent>
                                    <div className="h-75 overflow-auto">
                                      <pre className="bg-slate-900/50 p-4 rounded-lg text-sm font-mono overflow-x-auto border border-slate-800 text-slate-200">
                                        <code>{solution?.completeCode}</code>
                                      </pre>
                                    </div>
                                  </CardContent>
                                </Card>
                              )) || (
                                <div className="text-center py-12">
                                  <div className="inline-flex p-4 bg-slate-800/50 rounded-full mb-4">
                                    <Code2 size={48} className="text-slate-500" />
                                  </div>
                                  <p className="text-slate-400 font-medium">Solutions will be available after you solve the problem.</p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="submissions" className="m-0">
                        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-blue-500/5 backdrop-blur-sm">
                          <CardHeader className="pb-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30">
                                <BarChart3 size={20} className="text-amber-400" />
                              </div>
                              <div>
                                <CardTitle className="text-white">My Submissions</CardTitle>
                                <CardDescription className="text-slate-400">
                                  History of your attempts
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <SubmissionHistory problemId={problemId} />
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="chatAI" className="m-0">
                        <Card className="bg-slate-900/50 border-slate-800/50 shadow-xl shadow-blue-500/5 backdrop-blur-sm">
                          <CardHeader className="pb-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-gradient-to-br from-rose-500/20 to-pink-500/20 border border-rose-500/30">
                                <Brain size={20} className="text-rose-400" />
                              </div>
                              <div>
                                <CardTitle className="text-white">AI Assistant</CardTitle>
                                <CardDescription className="text-slate-400">
                                  Get help and explanations
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <ChatAi problem={problem} />
                          </CardContent>
                        </Card>
                      </TabsContent>
                    </>
                  )}
                </div>
              </div>
            </Tabs>
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:w-1/2 flex flex-col border-l border-slate-800/50 min-h-screen lg:min-h-0 lg:h-screen">
          <div className="flex-1 flex flex-col min-h-0">
            <Tabs value={activeRightTab} onValueChange={setActiveRightTab} className="flex-1 flex flex-col h-full min-h-0">
              {/* Right Panel Header */}
              <div className="sticky top-0 z-30 bg-[#121212]/95 backdrop-blur-xl border-b border-slate-800/50 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 shadow-lg shadow-emerald-500/20">
                      <Terminal className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-white">Code Editor</h1>
                      <p className="text-sm text-slate-400">
                        Write and test your solution
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-300 border-emerald-800">
                    <Code2 className="h-3 w-3 mr-1" />
                    {selectedLanguage === 'cpp' ? 'C++' : selectedLanguage === 'javascript' ? 'JavaScript' : 'Java'}
                  </Badge>
                </div>
              </div>

              {/* Tabs Navigation */}
              <div className="border-b border-slate-800/50 px-6 bg-[#121212]/80">
                <TabsList className="w-full justify-start bg-transparent p-0 h-12 gap-1">
                  <TabsTrigger 
                    value="code" 
                    className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500/20 data-[state=active]:to-cyan-500/20 data-[state=active]:text-white data-[state=active]:border data-[state=active]:border-emerald-500/30 px-4 py-2 rounded-lg border border-transparent hover:bg-slate-800/50 transition-all text-slate-300"
                  >
                    <Code2 size={16} />
                    Code
                  </TabsTrigger>
                  <TabsTrigger 
                    value="testcase" 
                    className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500/20 data-[state=active]:to-orange-500/20 data-[state=active]:text-white data-[state=active]:border data-[state=active]:border-amber-500/30 px-4 py-2 rounded-lg border border-transparent hover:bg-slate-800/50 transition-all text-slate-300"
                  >
                    <Terminal size={16} />
                    Test Results
                  </TabsTrigger>
                  <TabsTrigger 
                    value="result" 
                    className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:text-white data-[state=active]:border data-[state=active]:border-blue-500/30 px-4 py-2 rounded-lg border border-transparent hover:bg-slate-800/50 transition-all text-slate-300"
                  >
                    <BarChart3 size={16} />
                    Result
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1 flex flex-col min-h-0">
                {/* Code Tab */}
                <TabsContent value="code" className="flex-1 flex flex-col m-0 p-0 min-h-0">
                  {/* Language Selector */}
                  <div className="flex justify-between items-center p-4 border-b border-slate-800/50 bg-[#121212]/80">
                    <div className="flex gap-2">
                      {['javascript', 'java', 'cpp'].map((lang) => (
                        <Button
                          key={lang}
                          variant={selectedLanguage === lang ? "secondary" : "ghost"}
                          size="sm"
                          onClick={() => handleLanguageChange(lang)}
                          className={`gap-2 ${
                            selectedLanguage === lang 
                              ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white border-0 shadow-lg shadow-emerald-500/25' 
                              : 'hover:bg-slate-800/50 text-slate-300 border-slate-700'
                          }`}
                        >
                          <Code2 size={14} />
                          {lang === 'cpp' ? 'C++' : lang === 'javascript' ? 'JavaScript' : 'Java'}
                        </Button>
                      ))}
                    </div>
                    <div className="text-sm text-slate-400">
                      Theme: <span className="text-emerald-300">VS Dark</span>
                    </div>
                  </div>

                  {/* Monaco Editor */}
                  <div className="flex-1 min-h-0">
                    <Editor
                      height="100%"
                      language={getLanguageForMonaco(selectedLanguage)}
                      value={code}
                      onChange={handleEditorChange}
                      onMount={handleEditorDidMount}
                      theme="vs-dark"
                      options={{
                        fontSize: 14,
                        minimap: { enabled: true },
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        tabSize: 2,
                        insertSpaces: true,
                        wordWrap: 'on',
                        lineNumbers: 'on',
                        glyphMargin: false,
                        folding: true,
                        lineDecorationsWidth: 10,
                        lineNumbersMinChars: 3,
                        renderLineHighlight: 'all',
                        selectOnLineNumbers: true,
                        roundedSelection: false,
                        readOnly: false,
                        cursorStyle: 'line',
                        mouseWheelZoom: true,
                        padding: { top: 16 },
                      }}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="p-4 border-t border-slate-800/50 bg-[#121212]/80 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => setActiveRightTab('testcase')}
                      className="w-full sm:w-auto gap-2 hover:bg-slate-800/50 border-slate-700 text-slate-300 hover:text-white"
                    >
                      <Terminal size={16} />
                      Open Console
                    </Button>
                    <div className="flex gap-3 w-full sm:w-auto">
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={handleRun}
                        disabled={loading}
                        className="flex-1 sm:flex-none gap-2 bg-slate-800/50 hover:bg-slate-800 border-slate-700 text-slate-300"
                      >
                        {loading ? (
                          <Spinner size="sm" />
                        ) : (
                          <>
                            <Play size={16} />
                            Run
                          </>
                        )}
                      </Button>
                      <Button
                        size="lg"
                        onClick={handleSubmitCode}
                        disabled={loading}
                        className="flex-1 sm:flex-none gap-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white shadow-lg shadow-emerald-500/25"
                      >
                        {loading ? (
                          <Spinner size="sm" />
                        ) : (
                          <>
                            <Send size={16} />
                            Submit
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                {/* Test Results Tab */}
                <TabsContent value="testcase" className="flex-1 m-0 min-h-0">
                  <div className="h-full overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30">
                        <Terminal size={20} className="text-amber-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-white">Test Results</h3>
                        <p className="text-sm text-slate-400">Execution output and test case details</p>
                      </div>
                    </div>
                    {runResult ? (
                      <Alert className={`mb-6 ${runResult.success ? 'bg-gradient-to-r from-emerald-900/30 to-green-900/30 border-emerald-800/50' : 'bg-gradient-to-r from-rose-900/30 to-red-900/30 border-rose-800/50'} backdrop-blur-sm`}>
                        <div className="w-full">
                          {runResult.success ? (
                            <>
                              <div className="flex items-center gap-4 mb-6">
                                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-full flex items-center justify-center border border-emerald-500/30">
                                  <CheckCircle2 size={28} className="text-emerald-400" />
                                </div>
                                <div>
                                  <AlertTitle className="text-2xl font-bold text-white">All test cases passed!</AlertTitle>
                                  <AlertDescription className="text-slate-300">
                                    Your code executed successfully against all test cases.
                                  </AlertDescription>
                                </div>
                              </div>
                              <AlertDescription>
                                <div className="space-y-6">
                                  <div className="flex gap-6 text-sm">
                                    <Badge className="bg-slate-800/50 border-slate-700 text-slate-300 px-4 py-2">
                                      <Clock size={14} className="mr-2" />
                                      Runtime: <strong className="text-emerald-400 ml-1">{runResult.runtime} sec</strong>
                                    </Badge>
                                    <Badge className="bg-slate-800/50 border-slate-700 text-slate-300 px-4 py-2">
                                      <MemoryStick size={14} className="mr-2" />
                                      Memory: <strong className="text-slate-200 ml-1">{runResult.memory} KB</strong>
                                    </Badge>
                                  </div>
                                  
                                  <div className="space-y-4">
                                    <h4 className="font-medium text-sm text-slate-300">Test Case Details:</h4>
                                    {runResult.testCases?.map((tc, i) => (
                                      <Card key={i} className="bg-slate-800/30 border-slate-800/50">
                                        <CardHeader className="py-3">
                                          <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-slate-300">Test Case {i + 1}</span>
                                            <Badge className="bg-emerald-900/30 text-emerald-300 border-emerald-800">
                                              <CheckCircle2 size={12} className="mr-1" />
                                              Passed
                                            </Badge>
                                          </div>
                                        </CardHeader>
                                        <CardContent className="space-y-3 pt-0">
                                          <div>
                                            <p className="text-xs text-slate-500 mb-2">Input</p>
                                            <code className="bg-slate-900/50 px-3 py-2 rounded text-sm font-mono block border border-slate-800 text-slate-200">
                                              {tc.stdin}
                                            </code>
                                          </div>
                                          <div>
                                            <p className="text-xs text-slate-500 mb-2">Output</p>
                                            <code className="bg-slate-900/50 px-3 py-2 rounded text-sm font-mono block border border-slate-800 text-slate-200">
                                              {tc.stdout}
                                            </code>
                                          </div>
                                        </CardContent>
                                      </Card>
                                    ))}
                                  </div>
                                </div>
                              </AlertDescription>
                            </>
                          ) : (
                            <>
                              <div className="flex items-center gap-4 mb-6">
                                <div className="w-14 h-14 bg-gradient-to-br from-rose-500/20 to-red-500/20 rounded-full flex items-center justify-center border border-rose-500/30">
                                  <XCircle size={28} className="text-rose-400" />
                                </div>
                                <div>
                                  <AlertTitle className="text-2xl font-bold text-white">Test Cases Failed</AlertTitle>
                                  <AlertDescription className="text-slate-300">
                                    Some test cases didn't pass.
                                  </AlertDescription>
                                </div>
                              </div>
                              <AlertDescription>
                                <div className="space-y-6">
                                  <div className="space-y-4">
                                    {runResult.testCases?.map((tc, i) => (
                                      <Card key={i} className="bg-slate-800/30 border-slate-800/50">
                                        <CardHeader className="py-3">
                                          <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-slate-300">Test Case {i + 1}</span>
                                            <Badge className={
                                              tc.status_id == 3 
                                                ? 'bg-emerald-900/30 text-emerald-300 border-emerald-800'
                                                : 'bg-rose-900/30 text-rose-300 border-rose-800'
                                            }>
                                              {tc.status_id == 3 ? (
                                                <>
                                                  <CheckCircle2 size={12} className="mr-1" />
                                                  Passed
                                                </>
                                              ) : (
                                                <>
                                                  <XCircle size={12} className="mr-1" />
                                                  Failed
                                                </>
                                              )}
                                            </Badge>
                                          </div>
                                        </CardHeader>
                                        <CardContent className="space-y-3 pt-0">
                                          <div>
                                            <p className="text-xs text-slate-500 mb-2">Input</p>
                                            <code className="bg-slate-900/50 px-3 py-2 rounded text-sm font-mono block border border-slate-800 text-slate-200">
                                              {tc.stdin}
                                            </code>
                                          </div>
                                          <div>
                                            <p className="text-xs text-slate-500 mb-2">Expected</p>
                                            <code className="bg-emerald-900/20 px-3 py-2 rounded text-sm font-mono block border border-emerald-800/30 text-emerald-300">
                                              {tc.expected_output}
                                            </code>
                                          </div>
                                          <div>
                                            <p className="text-xs text-slate-500 mb-2">Your Output</p>
                                            <code className="bg-rose-900/20 px-3 py-2 rounded text-sm font-mono block border border-rose-800/30 text-rose-300">
                                              {tc.stdout}
                                            </code>
                                          </div>
                                        </CardContent>
                                      </Card>
                                    ))}
                                  </div>
                                </div>
                              </AlertDescription>
                            </>
                          )}
                        </div>
                      </Alert>
                    ) : (
                      <div className="text-center py-16">
                        <div className="inline-flex p-4 bg-slate-800/50 rounded-full mb-4">
                          <Terminal size={48} className="text-slate-500" />
                        </div>
                        <p className="text-slate-400 font-medium mb-2">Run your code to see test results here</p>
                        <p className="text-sm text-slate-500">Click "Run" to test your code with the example test cases</p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Result Tab */}
                <TabsContent value="result" className="flex-1 m-0 min-h-0">
                  <div className="h-full overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30">
                        <BarChart3 size={20} className="text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-white">Submission Result</h3>
                        <p className="text-sm text-slate-400">Final evaluation and performance metrics</p>
                      </div>
                    </div>
                    {submitResult ? (
                      <Alert className={`mb-6 ${submitResult.accepted ? 'bg-gradient-to-r from-emerald-900/30 to-green-900/30 border-emerald-800/50' : 'bg-gradient-to-r from-rose-900/30 to-red-900/30 border-rose-800/50'} backdrop-blur-sm`}>
                        <div className="w-full">
                          {submitResult.accepted ? (
                            <>
                              <div className="flex items-center gap-4 mb-8">
                                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-full flex items-center justify-center border border-emerald-500/30">
                                  <CheckCircle2 size={32} className="text-emerald-400" />
                                </div>
                                <div>
                                  <AlertTitle className="text-3xl font-bold text-white">Accepted!</AlertTitle>
                                  <AlertDescription className="text-slate-300">
                                    Your solution passed all test cases
                                  </AlertDescription>
                                </div>
                              </div>
                              
                              <div className="space-y-6">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                  <Card className="bg-slate-800/30 border-slate-800/50">
                                    <CardContent className="pt-6">
                                      <div className="text-center">
                                        <p className="text-sm text-slate-400 mb-2">Test Cases</p>
                                        <p className="text-3xl font-bold text-white">
                                          {submitResult.passedTestCases}/{submitResult.totalTestCases}
                                        </p>
                                      </div>
                                    </CardContent>
                                  </Card>
                                  <Card className="bg-slate-800/30 border-slate-800/50">
                                    <CardContent className="pt-6">
                                      <div className="text-center">
                                        <p className="text-sm text-slate-400 mb-2 flex items-center justify-center gap-1">
                                          <Clock size={14} />
                                          Runtime
                                        </p>
                                        <p className="text-3xl font-bold text-emerald-400">
                                          {submitResult.runtime} sec
                                        </p>
                                      </div>
                                    </CardContent>
                                  </Card>
                                  <Card className="bg-slate-800/30 border-slate-800/50">
                                    <CardContent className="pt-6">
                                      <div className="text-center">
                                        <p className="text-sm text-slate-400 mb-2 flex items-center justify-center gap-1">
                                          <MemoryStick size={14} />
                                          Memory
                                        </p>
                                        <p className="text-3xl font-bold text-slate-200">
                                          {submitResult.memory} KB
                                        </p>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </div>
                                
                                <Card className="bg-gradient-to-r from-emerald-500/10 to-green-500/10 border-emerald-800/20">
                                  <CardContent className="pt-6">
                                    <div className="text-center">
                                      <p className="text-sm text-emerald-300 mb-3 font-medium">
                                        🎉 Congratulations! You've solved this problem.
                                      </p>
                                      <div className="flex gap-3 justify-center">
                                        <Button 
                                          variant="outline" 
                                          size="sm" 
                                          onClick={() => setActiveLeftTab('solutions')}
                                          className="hover:bg-slate-800/50 border-slate-700 text-slate-300"
                                        >
                                          View Solutions
                                        </Button>
                                        <Button 
                                          variant="outline" 
                                          size="sm" 
                                          onClick={() => setActiveLeftTab('editorial')}
                                          className="hover:bg-slate-800/50 border-slate-700 text-slate-300"
                                        >
                                          Read Editorial
                                        </Button>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex items-center gap-4 mb-8">
                                <div className="w-16 h-16 bg-gradient-to-br from-rose-500/20 to-red-500/20 rounded-full flex items-center justify-center border border-rose-500/30">
                                  <XCircle size={32} className="text-rose-400" />
                                </div>
                                <div>
                                  <AlertTitle className="text-3xl font-bold text-white">Submission Failed</AlertTitle>
                                  <AlertDescription className="text-slate-300">
                                    {submitResult.error || 'Some test cases failed'}
                                  </AlertDescription>
                                </div>
                              </div>
                              
                              <div className="space-y-6">
                                <Card className="bg-slate-800/30 border-slate-800/50">
                                  <CardContent className="pt-6">
                                    <div className="text-center">
                                      <p className="text-sm text-slate-400 mb-2">Test Cases Passed</p>
                                      <p className="text-3xl font-bold text-rose-400">
                                        {submitResult.passedTestCases}/{submitResult.totalTestCases}
                                      </p>
                                    </div>
                                  </CardContent>
                                </Card>
                                
                                <div className="text-center py-6">
                                  <p className="text-slate-400 mb-4 font-medium">Try fixing your solution and submit again</p>
                                  <div className="flex gap-3 justify-center">
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      onClick={() => setActiveRightTab('testcase')}
                                      className="hover:bg-slate-800/50 border-slate-700 text-slate-300"
                                    >
                                      View Test Results
                                    </Button>
                                    <Button 
                                      variant="outline" 
                                      size="sm" 
                                      onClick={() => setActiveRightTab('code')}
                                      className="hover:bg-slate-800/50 border-slate-700 text-slate-300"
                                    >
                                      Edit Code
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </Alert>
                    ) : (
                      <div className="text-center py-16">
                        <div className="inline-flex p-4 bg-slate-800/50 rounded-full mb-4">
                          <Send size={48} className="text-slate-500" />
                        </div>
                        <p className="text-slate-400 font-medium mb-2">Submit your solution to see the results</p>
                        <p className="text-sm text-slate-500">Click "Submit" to evaluate your solution against all test cases</p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemPage;



