import React, { useState, useEffect, useCallback, useRef } from 'react';
import MonacoEditor from 'react-monaco-editor';
import D3Canvas from '../components/dsa/D3Canvas';
import Navbar from '../components/Navbar';
import {
  Play, Pause, RotateCcw, SkipBack, SkipForward, RefreshCw,
  Loader2, Info, ChevronDown, Terminal, Zap, Code2, Eye
} from 'lucide-react';
import axiosClient from '../utils/axiosClient';
import { toast } from 'sonner';
import { generateSteps } from '../utils/algorithmSteps';

/* ── Code templates ── */
const CODE_TEMPLATES = {
  bubbleSort: `function bubbleSort(arr) {
  let n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        let temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
      }
    }
  }
  return arr;
}`,
  selectionSort: `function selectionSort(arr) {
  let n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
  }
  return arr;
}`,
  insertionSort: `function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    let key = arr[i], j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}`,
  mergeSort: `function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}

function merge(left, right) {
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }
  return [...result, ...left.slice(i), ...right.slice(j)];
}`,
  quickSort: `function quickSort(arr, low = 0, high = arr.length - 1) {
  if (low < high) {
    const pi = partition(arr, low, high);
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }
  return arr;
}

function partition(arr, low, high) {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] < pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}`,
  heapSort: `function heapSort(arr) {
  const n = arr.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--)
    heapify(arr, n, i);
  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    heapify(arr, i, 0);
  }
  return arr;
}

function heapify(arr, n, i) {
  let largest = i;
  const l = 2 * i + 1, r = 2 * i + 2;
  if (l < n && arr[l] > arr[largest]) largest = l;
  if (r < n && arr[r] > arr[largest]) largest = r;
  if (largest !== i) {
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    heapify(arr, n, largest);
  }
}`,
  linearSearch: `function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}`,
  binarySearch: `function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,
  bfs: `function bfs(graph, start) {
  const visited = new Set();
  const queue = [start];
  visited.add(start);

  while (queue.length > 0) {
    const node = queue.shift();
    for (const neighbor of graph[node] || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  return visited;
}`,
  dfs: `function dfs(graph, start, visited = new Set()) {
  visited.add(start);
  for (const neighbor of graph[start] || []) {
    if (!visited.has(neighbor)) {
      dfs(graph, neighbor, visited);
    }
  }
  return visited;
}`,
  dijkstra: `function dijkstra(graph, nodes, start) {
  const dist = {};
  const visited = new Set();
  nodes.forEach(n => dist[n.id] = Infinity);
  dist[start] = 0;

  while (visited.size < nodes.length) {
    let u = null;
    for (const n of nodes) {
      if (!visited.has(n.id) && (u === null || dist[n.id] < dist[u]))
        u = n.id;
    }
    if (u === null || dist[u] === Infinity) break;
    visited.add(u);
    // relax neighbors...
  }
  return dist;
}`,
  bstInsert: `function bstInsert(root, val) {
  if (!root) return { value: val, left: null, right: null };
  if (val < root.value)
    root.left = bstInsert(root.left, val);
  else
    root.right = bstInsert(root.right, val);
  return root;
}`,
  bstSearch: `function bstSearch(root, target) {
  if (!root) return null;
  if (root.value === target) return root;
  if (target < root.value)
    return bstSearch(root.left, target);
  return bstSearch(root.right, target);
}`,
  inorderTraversal: `function inorder(root, result = []) {
  if (!root) return result;
  inorder(root.left, result);
  result.push(root.value);
  inorder(root.right, result);
  return result;
}`,
  preorderTraversal: `function preorder(root, result = []) {
  if (!root) return result;
  result.push(root.value);
  preorder(root.left, result);
  preorder(root.right, result);
  return result;
}`,
  bfsGrid: `function bfsGrid(grid, start, end) {
  const rows = grid.length, cols = grid[0].length;
  const dirs = [[0,1],[1,0],[0,-1],[-1,0]];
  const visited = new Set();
  const queue = [start];
  visited.add(start.row + ',' + start.col);

  while (queue.length > 0) {
    const { row, col } = queue.shift();
    if (row === end.row && col === end.col) return true;
    for (const [dr, dc] of dirs) {
      const nr = row + dr, nc = col + dc;
      const key = nr + ',' + nc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols
          && !visited.has(key) && grid[nr][nc] === 0) {
        visited.add(key);
        queue.push({ row: nr, col: nc });
      }
    }
  }
  return false;
}`
};

const CATEGORIES = ['sorting', 'searching', 'graph', 'tree', 'pathfinding'];

const CATEGORY_LABELS = {
  sorting: 'Sorting',
  searching: 'Searching',
  graph: 'Graph',
  tree: 'Tree',
  pathfinding: 'Pathfinding'
};

const CATEGORY_COLORS = {
  sorting: '#3b82f6',
  searching: '#22c55e',
  graph: '#8b5cf6',
  tree: '#f59e0b',
  pathfinding: '#ef4444'
};

const SPEED_OPTIONS = [
  { value: 1000, label: '0.5x' },
  { value: 500, label: '1x' },
  { value: 200, label: '2x' },
  { value: 50, label: '5x' }
];

/* ── Sub-components ── */

function CategoryChip({ category, active, onClick }) {
  const color = CATEGORY_COLORS[category];
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all duration-200 whitespace-nowrap"
      style={active ? {
        background: `${color}18`,
        color: color,
        border: `1px solid ${color}35`,
        boxShadow: `0 0 12px ${color}15`
      } : {
        background: 'rgba(255,255,255,0.03)',
        color: '#8888a0',
        border: '1px solid rgba(255,255,255,0.06)'
      }}
    >
      {CATEGORY_LABELS[category]}
    </button>
  );
}

function ControlButton({ onClick, disabled, title, children, variant }) {
  const base = "flex items-center justify-center rounded-xl transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed";
  if (variant === 'primary') {
    return (
      <button onClick={onClick} disabled={disabled} title={title}
        className={`${base} gap-2 px-5 py-2.5 text-sm font-semibold text-white btn-shimmer shadow-lg shadow-blue-500/20`}
        style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
        {children}
      </button>
    );
  }
  return (
    <button onClick={onClick} disabled={disabled} title={title}
      className={`${base} w-10 h-10 text-[#8888a0] hover:text-[#f0f0f5] hover:bg-white/[0.06]`}
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
      {children}
    </button>
  );
}

function AlgoInfoBar({ info }) {
  if (!info) return null;
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 text-xs shrink-0 overflow-x-auto"
      style={{ background: 'rgba(99,102,241,0.04)', borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
      <Info size={14} className="text-[#6366f1] shrink-0" />
      <span className="text-[#c8c8d0] min-w-0">{info.description}</span>
      <div className="ml-auto flex items-center gap-3 shrink-0 text-[#555566]">
        <span>Time: <strong className="text-[#8888a0]">{info.timeComplexity?.average}</strong></span>
        <span className="w-px h-3" style={{ background: 'rgba(255,255,255,0.1)' }} />
        <span>Space: <strong className="text-[#8888a0]">{info.spaceComplexity}</strong></span>
      </div>
    </div>
  );
}

function LogPanel({ logs }) {
  const logEndRef = useRef(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="glass rounded-xl overflow-hidden shrink-0" style={{ minHeight: '120px', maxHeight: '140px' }}>
      <div className="flex items-center gap-2 px-4 py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Terminal size={13} className="text-[#6366f1]" />
        <span className="text-xs font-semibold text-[#8888a0]">Execution Log</span>
        <span className="ml-auto text-[10px] text-[#555566]">{logs.length} entries</span>
      </div>
      <div className="px-4 py-2 overflow-y-auto font-jetbrains text-[11px] leading-5 text-[#8888a0]"
        style={{ height: 'calc(100% - 32px)', maxHeight: '100px' }}>
        {logs.length === 0 ? (
          <span className="text-[#555566]">&gt; Ready. Press play to start visualization.</span>
        ) : (
          logs.slice(-30).map((log, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-[#555566] select-none shrink-0">&gt;</span>
              <span>{log}</span>
            </div>
          ))
        )}
        <div ref={logEndRef} />
      </div>
    </div>
  );
}

/* ── Main Component ── */

const DSAVisualizerPage = () => {
  const [catalog, setCatalog] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('sorting');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('bubbleSort');
  const [code, setCode] = useState(CODE_TEMPLATES.bubbleSort);
  const [visualData, setVisualData] = useState(null);
  const [steps, setSteps] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);
  const [speed, setSpeed] = useState(500);
  const [dataSize, setDataSize] = useState(15);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  // Lock scroll at top until Monaco finishes mounting
  useEffect(() => {
    window.scrollTo(0, 0);

    const lockScroll = () => window.scrollTo(0, 0);
    window.addEventListener('scroll', lockScroll);

    // Release the lock after Monaco has fully mounted (~500ms is safe)
    const timer = setTimeout(() => {
      window.removeEventListener('scroll', lockScroll);
    }, 800);

    return () => {
      window.removeEventListener('scroll', lockScroll);
      clearTimeout(timer);
    };
  }, []);

  // Fetch algorithm catalog from backend
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await axiosClient.get('/api/dsa/algorithms');
        setCatalog(res.data);
      } catch {
        toast.error('Failed to load algorithm catalog');
      }
    };
    fetchCatalog();
  }, []);

  // Fetch raw input data from backend
  const generateData = useCallback(async () => {
    setLoading(true);
    setPlaying(false);
    setStepIndex(-1);
    setSteps([]);
    setLogs([]);
    try {
      const params = { type: selectedCategory, size: dataSize, nodeCount: Math.min(dataSize, 12) };
      const res = await axiosClient.get('/api/dsa/generate', { params });
      setVisualData(res.data.data);
      setLogs([`Generated ${selectedCategory} data (size: ${dataSize})`]);
    } catch {
      toast.error('Failed to generate data');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, dataSize]);

  useEffect(() => {
    generateData();
  }, [selectedCategory, dataSize]);

  // Generate algorithm steps whenever data or algorithm changes
  useEffect(() => {
    if (!visualData) return;
    setPlaying(false);
    setStepIndex(-1);
    try {
      const newSteps = generateSteps(selectedAlgorithm, visualData);
      setSteps(newSteps);
      setLogs([`Generated ${newSteps.length} steps for ${selectedAlgorithm}`]);
    } catch (e) {
      console.error('Step generation error:', e);
      setSteps([]);
      setLogs(['Failed to generate algorithm steps']);
    }
  }, [visualData, selectedAlgorithm]);

  const handleAlgorithmChange = (algoKey) => {
    setSelectedAlgorithm(algoKey);
    setPlaying(false);
    setStepIndex(-1);
    if (CODE_TEMPLATES[algoKey]) setCode(CODE_TEMPLATES[algoKey]);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setPlaying(false);
    setStepIndex(-1);
    if (catalog?.[category]) {
      const firstAlgo = Object.keys(catalog[category].algorithms)[0];
      setSelectedAlgorithm(firstAlgo);
      if (CODE_TEMPLATES[firstAlgo]) setCode(CODE_TEMPLATES[firstAlgo]);
    }
  };

  const maxSteps = steps.length;

  // Playback timer — steps through real algorithm frames
  useEffect(() => {
    let timer;
    if (playing && stepIndex < maxSteps - 1) {
      timer = setInterval(() => {
        setStepIndex(prev => {
          const next = prev + 1;
          const frame = steps[next];
          if (frame?.desc) setLogs(l => [...l, frame.desc]);
          if (next >= maxSteps - 1) setPlaying(false);
          return next;
        });
      }, speed);
    }
    return () => clearInterval(timer);
  }, [playing, speed, maxSteps, stepIndex, steps]);

  const handlePlayPause = () => {
    if (stepIndex >= maxSteps - 1) {
      setStepIndex(0);
      setLogs(prev => [...prev, 'Restarting visualization']);
    }
    setPlaying(!playing);
  };

  const handleReset = () => {
    setPlaying(false);
    setStepIndex(-1);
    setLogs(prev => [...prev, 'Reset to initial state']);
  };

  const handleStepBack = () => {
    setPlaying(false);
    setStepIndex(prev => Math.max(-1, prev - 1));
  };

  const handleStepForward = () => {
    setPlaying(false);
    setStepIndex(prev => {
      const next = Math.min(maxSteps - 1, prev + 1);
      const frame = steps[next];
      if (frame?.desc) setLogs(l => [...l, frame.desc]);
      return next;
    });
  };

  const currentAlgorithms = catalog?.[selectedCategory]?.algorithms || {};
  const selectedAlgoInfo = currentAlgorithms[selectedAlgorithm];
  const progress = maxSteps > 0 ? ((stepIndex + 1) / maxSteps) * 100 : 0;
  const currentFrame = stepIndex >= 0 && stepIndex < steps.length ? steps[stepIndex] : steps[0] || null;

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />

      {/* Background — covers full page, sits behind everything */}
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] -top-40 -right-40" style={{ background: '#6366f1' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#3b82f6' }} />
      </div>

      {/* ── Page content wrapper — pushed below the fixed navbar ── */}
      <div style={{ paddingTop: '64px' }}>

        {/* ── Category bar (sticky below navbar) ── */}
        <div className="sticky z-20 px-4 lg:px-6 py-3 flex items-center gap-3 overflow-x-auto"
          style={{ top: '64px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(12px)' }}>
          <div className="flex items-center gap-2 mr-2 shrink-0">
            <Zap size={16} className="text-[#6366f1]" />
            <span className="text-sm font-bold text-[#f0f0f5] hidden sm:block">DSA Visualizer</span>
          </div>
          <div className="flex items-center gap-2">
            {CATEGORIES.map(cat => (
              <CategoryChip key={cat} category={cat} active={selectedCategory === cat} onClick={() => handleCategoryChange(cat)} />
            ))}
          </div>
        </div>

        {/* ── Split layout ── */}
        <div className="flex flex-col lg:flex-row">

          {/* ════ LEFT PANEL: Code Editor ════ */}
          <div className="w-full lg:w-[45%] flex flex-col"
            style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>

            {/* Editor toolbar */}
            <div className="px-4 py-3 flex flex-wrap items-center gap-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(10,10,15,0.5)' }}>
              <div className="flex items-center gap-2 shrink-0">
                <Code2 size={16} className="text-[#6366f1]" />
                <span className="text-sm font-semibold text-[#f0f0f5]">Reference Code</span>
              </div>

              {/* Algorithm selector */}
              <div className="relative">
                <select
                  value={selectedAlgorithm}
                  onChange={(e) => handleAlgorithmChange(e.target.value)}
                  className="appearance-none pl-3 pr-8 py-1.5 rounded-lg text-xs font-medium text-[#f0f0f5] outline-none cursor-pointer"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  {Object.entries(currentAlgorithms).map(([key, algo]) => (
                    <option key={key} value={key} style={{ background: '#0a0a0f' }}>{algo.name}</option>
                  ))}
                </select>
                <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#555566] pointer-events-none" />
              </div>

              {/* Data controls */}
              <div className="ml-auto flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-[#555566] font-semibold hidden sm:block">Size</span>
                  <input
                    type="range"
                    min="5"
                    max={selectedCategory === 'graph' || selectedCategory === 'tree' ? 20 : 50}
                    value={dataSize}
                    onChange={(e) => setDataSize(parseInt(e.target.value))}
                    className="w-16 sm:w-20 accent-[#6366f1]"
                  />
                  <span className="text-xs font-bold text-[#8888a0] w-5 text-center">{dataSize}</span>
                </div>
                <button onClick={generateData} disabled={loading}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#8888a0] hover:text-[#f0f0f5] transition-colors"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {loading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                  <span className="hidden sm:block">New</span>
                </button>
              </div>
            </div>

            {/* Algorithm info */}
            <AlgoInfoBar info={selectedAlgoInfo} />

            {/* Monaco editor */}
            <div style={{ height: '450px' }}>
              <MonacoEditor
                width="100%"
                height="100%"
                language="javascript"
                theme="vs-dark"
                value={code}
                editorDidMount={(editor) => {
                  // Monaco auto-focuses on create, which scrolls the page down.
                  // Blur it immediately and reset scroll after all microtasks.
                  const dom = editor.getDomNode();
                  if (dom) dom.style.outline = 'none';
                  editor.updateOptions({ tabIndex: -1 });

                  // Blur any focused element inside Monaco
                  const focused = dom?.querySelector('textarea');
                  if (focused) focused.setAttribute('tabindex', '-1');

                  // Reset scroll after Monaco finishes its internal layout
                  requestAnimationFrame(() => {
                    document.activeElement?.blur();
                    window.scrollTo(0, 0);
                    requestAnimationFrame(() => {
                      window.scrollTo(0, 0);
                    });
                  });
                }}
                options={{
                  readOnly: true,
                  selectOnLineNumbers: true,
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbersMinChars: 3,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 12 },
                  wordWrap: 'on',
                  renderLineHighlight: 'none',
                  domReadOnly: true,
                  tabIndex: -1
                }}
              />
            </div>
          </div>

          {/* ════ RIGHT PANEL: Visualization ════ */}
          <div className="w-full lg:w-[55%] flex flex-col">

            {/* Viz header + speed */}
            <div className="px-4 lg:px-5 py-3 flex items-center justify-between"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(10,10,15,0.5)' }}>
              <div className="flex items-center gap-2">
                <Eye size={16} className="text-[#6366f1]" />
                <span className="text-sm font-semibold text-[#f0f0f5]">Visualization</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider text-[#555566] font-semibold">Speed</span>
                <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
                  {SPEED_OPTIONS.map(opt => (
                    <button key={opt.value} onClick={() => setSpeed(opt.value)}
                      className="px-2.5 py-1 text-[10px] font-bold transition-colors"
                      style={speed === opt.value
                        ? { background: 'rgba(99,102,241,0.15)', color: '#818cf8' }
                        : { background: 'rgba(255,255,255,0.02)', color: '#555566' }
                      }>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Playback controls */}
            <div className="px-4 lg:px-5 py-3 flex items-center gap-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <ControlButton onClick={handleReset} title="Reset"><RotateCcw size={16} /></ControlButton>
              <ControlButton onClick={handleStepBack} disabled={stepIndex <= -1} title="Step Back"><SkipBack size={16} /></ControlButton>
              <ControlButton onClick={handlePlayPause} variant="primary" title={playing ? 'Pause' : 'Play'}>
                {playing ? <Pause size={16} /> : <Play size={16} />}
                <span className="hidden sm:block">{playing ? 'Pause' : 'Play'}</span>
              </ControlButton>
              <ControlButton onClick={handleStepForward} disabled={stepIndex >= maxSteps - 1} title="Step Forward"><SkipForward size={16} /></ControlButton>

              {/* Progress indicator */}
              <div className="flex-1 flex items-center gap-3 ml-2">
                <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #3b82f6, #6366f1)' }} />
                </div>
                <span className="text-xs font-jetbrains text-[#555566] tabular-nums whitespace-nowrap">
                  {stepIndex + 1} / {maxSteps}
                </span>
              </div>
            </div>

            {/* Visualization canvas */}
            <div className="flex flex-col items-center justify-center p-4 lg:p-6">
              {currentFrame?.desc && (
                <div className="mb-3 px-4 py-2 rounded-lg text-xs font-medium text-[#c8c8d0] text-center max-w-xl"
                  style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
                  {currentFrame.desc}
                </div>
              )}
              <div className="w-full max-w-[720px] mx-auto" style={{ height: '360px' }}>
                {currentFrame ? (
                  <D3Canvas
                    frame={currentFrame}
                    algorithmType={selectedCategory}
                  />
                ) : (
                  <div className="w-full h-full rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '2px dashed rgba(255,255,255,0.06)' }}>
                    <div className="text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-[#6366f1] mx-auto mb-3" />
                      <p className="text-sm text-[#555566]">Generating data...</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Execution log */}
            <div className="px-4 lg:px-5 pb-6">
              <LogPanel logs={logs} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DSAVisualizerPage;
