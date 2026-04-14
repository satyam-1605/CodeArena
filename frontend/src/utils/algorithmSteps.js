/**
 * Algorithm Step Generators
 * Each function takes input data and returns an array of frames.
 * Each frame captures the full state needed to render that moment of the algorithm.
 */

// ─────────────────────────── SORTING ───────────────────────────

function bubbleSortSteps(inputArray) {
  const arr = [...inputArray];
  const steps = [];
  const n = arr.length;
  const sorted = new Set();

  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(), desc: 'Initial array' });

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ array: [...arr], comparing: [j, j + 1], swapped: [], sorted: new Set(sorted), desc: `Comparing index ${j} (${arr[j]}) and ${j + 1} (${arr[j + 1]})` });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        steps.push({ array: [...arr], comparing: [], swapped: [j, j + 1], sorted: new Set(sorted), desc: `Swapped ${arr[j]} and ${arr[j + 1]}` });
      }
    }
    sorted.add(n - 1 - i);
  }
  sorted.add(0);
  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(Array.from({ length: n }, (_, i) => i)), desc: 'Sorted!' });
  return steps;
}

function selectionSortSteps(inputArray) {
  const arr = [...inputArray];
  const steps = [];
  const n = arr.length;
  const sorted = new Set();

  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(), minIdx: null, scanRange: null, desc: 'Initial array' });

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(sorted), minIdx: i, scanRange: [i, n - 1], desc: `Finding minimum in range [${i}..${n - 1}]` });

    for (let j = i + 1; j < n; j++) {
      steps.push({ array: [...arr], comparing: [minIdx, j], swapped: [], sorted: new Set(sorted), minIdx, scanRange: [i, n - 1], desc: `Comparing min (${arr[minIdx]}) with index ${j} (${arr[j]})` });
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(sorted), minIdx, scanRange: [i, n - 1], desc: `New minimum found: ${arr[minIdx]} at index ${minIdx}` });
      }
    }

    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      steps.push({ array: [...arr], comparing: [], swapped: [i, minIdx], sorted: new Set(sorted), minIdx: null, scanRange: null, desc: `Swapped index ${i} and ${minIdx}` });
    }
    sorted.add(i);
  }
  sorted.add(n - 1);
  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(Array.from({ length: n }, (_, i) => i)), minIdx: null, scanRange: null, desc: 'Sorted!' });
  return steps;
}

function insertionSortSteps(inputArray) {
  const arr = [...inputArray];
  const steps = [];
  const n = arr.length;
  const sorted = new Set([0]);

  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(sorted), key: null, keyIdx: null, desc: 'Initial array — first element is trivially sorted' });

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(sorted), key, keyIdx: i, desc: `Pick key = ${key} at index ${i}` });

    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      steps.push({ array: [...arr], comparing: [j, j + 1], swapped: [], sorted: new Set(sorted), key, keyIdx: i, desc: `${arr[j]} > ${key}, shift right` });
      arr[j + 1] = arr[j];
      steps.push({ array: [...arr], comparing: [], swapped: [j, j + 1], sorted: new Set(sorted), key, keyIdx: i, desc: `Shifted ${arr[j]} to index ${j + 1}` });
      j--;
    }
    arr[j + 1] = key;
    sorted.add(i);
    steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(sorted), key: null, keyIdx: null, desc: `Inserted ${key} at index ${j + 1}` });
  }
  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(Array.from({ length: n }, (_, i) => i)), key: null, keyIdx: null, desc: 'Sorted!' });
  return steps;
}

function mergeSortSteps(inputArray) {
  const arr = [...inputArray];
  const steps = [];
  const n = arr.length;

  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(), range: null, merging: null, desc: 'Initial array' });

  function mergeSort(left, right) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(), range: [left, right], merging: null, desc: `Divide [${left}..${right}], mid=${mid}` });
    mergeSort(left, mid);
    mergeSort(mid + 1, right);
    merge(left, mid, right);
  }

  function merge(left, mid, right) {
    const temp = [];
    let i = left, j = mid + 1;
    steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(), range: [left, right], merging: [left, mid, right], desc: `Merging [${left}..${mid}] and [${mid + 1}..${right}]` });

    while (i <= mid && j <= right) {
      steps.push({ array: [...arr], comparing: [i, j], swapped: [], sorted: new Set(), range: [left, right], merging: [left, mid, right], desc: `Comparing ${arr[i]} and ${arr[j]}` });
      if (arr[i] <= arr[j]) { temp.push(arr[i++]); }
      else { temp.push(arr[j++]); }
    }
    while (i <= mid) temp.push(arr[i++]);
    while (j <= right) temp.push(arr[j++]);

    for (let k = 0; k < temp.length; k++) {
      arr[left + k] = temp[k];
    }
    steps.push({ array: [...arr], comparing: [], swapped: Array.from({ length: right - left + 1 }, (_, k) => left + k), sorted: new Set(), range: [left, right], merging: null, desc: `Merged [${left}..${right}]` });
  }

  mergeSort(0, n - 1);
  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(Array.from({ length: n }, (_, i) => i)), range: null, merging: null, desc: 'Sorted!' });
  return steps;
}

function quickSortSteps(inputArray) {
  const arr = [...inputArray];
  const steps = [];
  const n = arr.length;
  const sorted = new Set();

  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(), pivot: null, range: null, desc: 'Initial array' });

  function qs(low, high) {
    if (low >= high) {
      if (low === high) sorted.add(low);
      return;
    }
    const pivotVal = arr[high];
    steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(sorted), pivot: high, range: [low, high], desc: `Pivot = ${pivotVal} at index ${high}, partition [${low}..${high}]` });

    let i = low - 1;
    for (let j = low; j < high; j++) {
      steps.push({ array: [...arr], comparing: [j, high], swapped: [], sorted: new Set(sorted), pivot: high, range: [low, high], desc: `Comparing ${arr[j]} with pivot ${pivotVal}` });
      if (arr[j] < pivotVal) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          steps.push({ array: [...arr], comparing: [], swapped: [i, j], sorted: new Set(sorted), pivot: high, range: [low, high], desc: `Swapped ${arr[i]} and ${arr[j]}` });
        }
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    const pi = i + 1;
    sorted.add(pi);
    steps.push({ array: [...arr], comparing: [], swapped: [pi, high], sorted: new Set(sorted), pivot: pi, range: [low, high], desc: `Pivot ${pivotVal} placed at index ${pi}` });

    qs(low, pi - 1);
    qs(pi + 1, high);
  }

  qs(0, n - 1);
  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(Array.from({ length: n }, (_, i) => i)), pivot: null, range: null, desc: 'Sorted!' });
  return steps;
}

function heapSortSteps(inputArray) {
  const arr = [...inputArray];
  const steps = [];
  const n = arr.length;
  const sorted = new Set();

  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(), desc: 'Initial array — building max-heap' });

  function heapify(size, i) {
    let largest = i;
    const l = 2 * i + 1, r = 2 * i + 2;
    if (l < size && arr[l] > arr[largest]) largest = l;
    if (r < size && arr[r] > arr[largest]) largest = r;
    if (largest !== i) {
      steps.push({ array: [...arr], comparing: [i, largest], swapped: [], sorted: new Set(sorted), desc: `Heapify: comparing ${arr[i]} and ${arr[largest]}` });
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      steps.push({ array: [...arr], comparing: [], swapped: [i, largest], sorted: new Set(sorted), desc: `Swapped ${arr[i]} and ${arr[largest]}` });
      heapify(size, largest);
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(sorted), desc: 'Max-heap built — extracting elements' });

  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    sorted.add(i);
    steps.push({ array: [...arr], comparing: [], swapped: [0, i], sorted: new Set(sorted), desc: `Extracted max ${arr[i]}, placed at index ${i}` });
    heapify(i, 0);
  }
  sorted.add(0);
  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: new Set(Array.from({ length: n }, (_, i) => i)), desc: 'Sorted!' });
  return steps;
}

// ─────────────────────────── SEARCHING ───────────────────────────

function linearSearchSteps(inputArray, target) {
  const arr = [...inputArray];
  const steps = [];
  const checked = new Set();

  steps.push({ array: arr, target, current: null, checked: new Set(), found: null, desc: `Searching for ${target}` });

  for (let i = 0; i < arr.length; i++) {
    steps.push({ array: arr, target, current: i, checked: new Set(checked), found: null, desc: `Checking index ${i}: ${arr[i]} === ${target}?` });
    checked.add(i);
    if (arr[i] === target) {
      steps.push({ array: arr, target, current: i, checked: new Set(checked), found: i, desc: `Found ${target} at index ${i}!` });
      return steps;
    }
  }
  steps.push({ array: arr, target, current: null, checked: new Set(checked), found: -1, desc: `${target} not found in array` });
  return steps;
}

function binarySearchSteps(inputArray, target) {
  const arr = [...inputArray];
  const steps = [];
  let left = 0, right = arr.length - 1;
  const eliminated = new Set();

  steps.push({ array: arr, target, left, right, mid: null, eliminated: new Set(), found: null, desc: `Binary search for ${target} in sorted array` });

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    steps.push({ array: arr, target, left, right, mid, eliminated: new Set(eliminated), found: null, desc: `left=${left}, right=${right}, mid=${mid} → arr[${mid}]=${arr[mid]}` });

    if (arr[mid] === target) {
      steps.push({ array: arr, target, left, right, mid, eliminated: new Set(eliminated), found: mid, desc: `Found ${target} at index ${mid}!` });
      return steps;
    } else if (arr[mid] < target) {
      for (let i = left; i <= mid; i++) eliminated.add(i);
      left = mid + 1;
      steps.push({ array: arr, target, left, right, mid: null, eliminated: new Set(eliminated), found: null, desc: `${arr[mid]} < ${target}, eliminate left half → search [${left}..${right}]` });
    } else {
      for (let i = mid; i <= right; i++) eliminated.add(i);
      right = mid - 1;
      steps.push({ array: arr, target, left, right, mid: null, eliminated: new Set(eliminated), found: null, desc: `${arr[mid]} > ${target}, eliminate right half → search [${left}..${right}]` });
    }
  }
  steps.push({ array: arr, target, left, right, mid: null, eliminated: new Set(eliminated), found: -1, desc: `${target} not found` });
  return steps;
}

// ─────────────────────────── GRAPH ───────────────────────────

function bfsGraphSteps(nodes, edges, startNode) {
  const steps = [];
  const adj = buildAdjList(nodes, edges);
  const visited = new Set();
  const queue = [startNode];
  visited.add(startNode);

  steps.push({ nodes, edges, visited: new Set(), current: null, frontier: [...queue], currentEdge: null, desc: `BFS starting from node ${startNode}` });

  while (queue.length > 0) {
    const node = queue.shift();
    steps.push({ nodes, edges, visited: new Set(visited), current: node, frontier: [...queue], currentEdge: null, desc: `Dequeue node ${node} — processing neighbors` });

    for (const neighbor of (adj[node] || [])) {
      steps.push({ nodes, edges, visited: new Set(visited), current: node, frontier: [...queue], currentEdge: [node, neighbor], desc: `Exploring edge ${node} → ${neighbor}` });
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
        steps.push({ nodes, edges, visited: new Set(visited), current: node, frontier: [...queue], currentEdge: [node, neighbor], desc: `Discovered node ${neighbor}, added to queue` });
      }
    }
  }
  steps.push({ nodes, edges, visited: new Set(visited), current: null, frontier: [], currentEdge: null, desc: `BFS complete — visited ${visited.size} nodes` });
  return steps;
}

function dfsGraphSteps(nodes, edges, startNode) {
  const steps = [];
  const adj = buildAdjList(nodes, edges);
  const visited = new Set();
  const stack = [startNode];

  steps.push({ nodes, edges, visited: new Set(), current: null, frontier: [...stack], currentEdge: null, desc: `DFS starting from node ${startNode}` });

  while (stack.length > 0) {
    const node = stack.pop();
    if (visited.has(node)) continue;
    visited.add(node);

    steps.push({ nodes, edges, visited: new Set(visited), current: node, frontier: [...stack], currentEdge: null, desc: `Visit node ${node}` });

    const neighbors = (adj[node] || []).slice().reverse();
    for (const neighbor of neighbors) {
      steps.push({ nodes, edges, visited: new Set(visited), current: node, frontier: [...stack], currentEdge: [node, neighbor], desc: `Check edge ${node} → ${neighbor}` });
      if (!visited.has(neighbor)) {
        stack.push(neighbor);
        steps.push({ nodes, edges, visited: new Set(visited), current: node, frontier: [...stack], currentEdge: [node, neighbor], desc: `Push node ${neighbor} to stack` });
      }
    }
  }
  steps.push({ nodes, edges, visited: new Set(visited), current: null, frontier: [], currentEdge: null, desc: `DFS complete — visited ${visited.size} nodes` });
  return steps;
}

function dijkstraSteps(nodes, edges, startNode) {
  const steps = [];
  const adj = {};
  for (const n of nodes) adj[n.id] = [];
  for (const e of edges) {
    adj[e.source]?.push({ node: e.target, weight: e.weight || 1 });
    adj[e.target]?.push({ node: e.source, weight: e.weight || 1 });
  }

  const dist = {};
  const visited = new Set();
  for (const n of nodes) dist[n.id] = Infinity;
  dist[startNode] = 0;

  steps.push({ nodes, edges, visited: new Set(), current: null, frontier: [], currentEdge: null, distances: { ...dist }, desc: `Dijkstra from node ${startNode}, all distances = ∞` });

  while (visited.size < nodes.length) {
    let u = null;
    for (const n of nodes) {
      if (!visited.has(n.id) && (u === null || dist[n.id] < dist[u])) u = n.id;
    }
    if (u === null || dist[u] === Infinity) break;
    visited.add(u);

    steps.push({ nodes, edges, visited: new Set(visited), current: u, frontier: [], currentEdge: null, distances: { ...dist }, desc: `Process node ${u} (dist=${dist[u]})` });

    for (const { node: v, weight } of (adj[u] || [])) {
      const alt = dist[u] + weight;
      steps.push({ nodes, edges, visited: new Set(visited), current: u, frontier: [], currentEdge: [u, v], distances: { ...dist }, desc: `Relax edge ${u}→${v}: ${dist[u]}+${weight}=${alt} vs current ${dist[v] === Infinity ? '∞' : dist[v]}` });
      if (alt < dist[v]) {
        dist[v] = alt;
        steps.push({ nodes, edges, visited: new Set(visited), current: u, frontier: [], currentEdge: [u, v], distances: { ...dist }, desc: `Updated dist[${v}] = ${alt}` });
      }
    }
  }
  steps.push({ nodes, edges, visited: new Set(visited), current: null, frontier: [], currentEdge: null, distances: { ...dist }, desc: 'Dijkstra complete' });
  return steps;
}

// ─────────────────────────── TREE ───────────────────────────

function inorderSteps(nodes, edges) {
  const steps = [];
  const childrenMap = {};
  for (const e of edges) {
    if (!childrenMap[e.source]) childrenMap[e.source] = [];
    childrenMap[e.source].push(e.target);
  }
  const visited = [];

  steps.push({ nodes, edges, visited: [], current: null, desc: 'Inorder traversal: Left → Root → Right' });

  function inorder(id) {
    const children = childrenMap[id] || [];
    const leftChild = children[0];
    const rightChild = children[1];

    if (leftChild !== undefined) {
      steps.push({ nodes, edges, visited: [...visited], current: id, desc: `At node ${nodeVal(nodes, id)}, go left` });
      inorder(leftChild);
    }

    visited.push(id);
    steps.push({ nodes, edges, visited: [...visited], current: id, desc: `Visit node ${nodeVal(nodes, id)}` });

    if (rightChild !== undefined) {
      steps.push({ nodes, edges, visited: [...visited], current: id, desc: `At node ${nodeVal(nodes, id)}, go right` });
      inorder(rightChild);
    }
  }

  if (nodes.length > 0) inorder(nodes[0].id);
  steps.push({ nodes, edges, visited: [...visited], current: null, desc: `Inorder complete: [${visited.map(id => nodeVal(nodes, id)).join(', ')}]` });
  return steps;
}

function preorderSteps(nodes, edges) {
  const steps = [];
  const childrenMap = {};
  for (const e of edges) {
    if (!childrenMap[e.source]) childrenMap[e.source] = [];
    childrenMap[e.source].push(e.target);
  }
  const visited = [];

  steps.push({ nodes, edges, visited: [], current: null, desc: 'Preorder traversal: Root → Left → Right' });

  function preorder(id) {
    visited.push(id);
    steps.push({ nodes, edges, visited: [...visited], current: id, desc: `Visit node ${nodeVal(nodes, id)}` });

    const children = childrenMap[id] || [];
    if (children[0] !== undefined) {
      steps.push({ nodes, edges, visited: [...visited], current: id, desc: `At node ${nodeVal(nodes, id)}, go left` });
      preorder(children[0]);
    }
    if (children[1] !== undefined) {
      steps.push({ nodes, edges, visited: [...visited], current: id, desc: `At node ${nodeVal(nodes, id)}, go right` });
      preorder(children[1]);
    }
  }

  if (nodes.length > 0) preorder(nodes[0].id);
  steps.push({ nodes, edges, visited: [...visited], current: null, desc: `Preorder complete: [${visited.map(id => nodeVal(nodes, id)).join(', ')}]` });
  return steps;
}

function bstInsertSteps(nodes, edges) {
  const steps = [];
  const childrenMap = {};
  for (const e of edges) {
    if (!childrenMap[e.source]) childrenMap[e.source] = [];
    childrenMap[e.source].push(e.target);
  }
  const visited = [];
  const newVal = Math.floor(Math.random() * 100) + 1;

  steps.push({ nodes, edges, visited: [], current: null, desc: `BST Insert: inserting value ${newVal}` });

  function find(id) {
    visited.push(id);
    const val = nodeVal(nodes, id);
    steps.push({ nodes, edges, visited: [...visited], current: id, desc: `At node ${val}: ${newVal} ${newVal < val ? '<' : '>='} ${val}, go ${newVal < val ? 'left' : 'right'}` });

    const children = childrenMap[id] || [];
    const next = newVal < val ? children[0] : children[1];
    if (next !== undefined) {
      find(next);
    } else {
      steps.push({ nodes, edges, visited: [...visited], current: id, desc: `Insert ${newVal} as ${newVal < val ? 'left' : 'right'} child of ${val}` });
    }
  }

  if (nodes.length > 0) find(nodes[0].id);
  return steps;
}

function bstSearchSteps(nodes, edges) {
  const steps = [];
  const childrenMap = {};
  for (const e of edges) {
    if (!childrenMap[e.source]) childrenMap[e.source] = [];
    childrenMap[e.source].push(e.target);
  }
  const visited = [];
  // Pick a random existing value to search for
  const targetNode = nodes[Math.floor(Math.random() * nodes.length)];
  const target = targetNode?.value ?? 0;

  steps.push({ nodes, edges, visited: [], current: null, desc: `BST Search: looking for value ${target}` });

  function find(id) {
    if (id === undefined) return;
    visited.push(id);
    const val = nodeVal(nodes, id);
    steps.push({ nodes, edges, visited: [...visited], current: id, desc: `At node ${val}: comparing with ${target}` });

    if (val === target) {
      steps.push({ nodes, edges, visited: [...visited], current: id, desc: `Found ${target} at this node!` });
      return;
    }
    const children = childrenMap[id] || [];
    if (target < val) {
      steps.push({ nodes, edges, visited: [...visited], current: id, desc: `${target} < ${val}, go left` });
      find(children[0]);
    } else {
      steps.push({ nodes, edges, visited: [...visited], current: id, desc: `${target} > ${val}, go right` });
      find(children[1]);
    }
  }

  if (nodes.length > 0) find(nodes[0].id);
  return steps;
}

// ─────────────────────────── PATHFINDING ───────────────────────────

function bfsGridSteps(grid, start, end) {
  if (!grid || grid.length === 0 || !Array.isArray(grid[0])) {
    return [];
  }
  const steps = [];
  const rows = grid.length, cols = grid[0].length;
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const visited = new Set();
  const parent = {};
  const queue = [start];
  const key = (r, c) => `${r},${c}`;
  visited.add(key(start.row, start.col));

  steps.push({ grid, start, end, visited: new Set(), current: null, frontier: queue.map(c => ({ ...c })), path: [], desc: `BFS pathfinding from (${start.row},${start.col}) to (${end.row},${end.col})` });

  let found = false;

  while (queue.length > 0 && !found) {
    const { row, col } = queue.shift();
    steps.push({ grid, start, end, visited: new Set(visited), current: { row, col }, frontier: queue.map(c => ({ ...c })), path: [], desc: `Processing cell (${row}, ${col})` });

    if (row === end.row && col === end.col) {
      found = true;
      // Trace path
      const path = [];
      let cur = key(row, col);
      while (cur) {
        const [r, c] = cur.split(',').map(Number);
        path.unshift({ row: r, col: c });
        cur = parent[cur];
      }
      steps.push({ grid, start, end, visited: new Set(visited), current: { row, col }, frontier: [], path, desc: `Path found! Length = ${path.length}` });
      break;
    }

    for (const [dr, dc] of dirs) {
      const nr = row + dr, nc = col + dc;
      const k = key(nr, nc);
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited.has(k) && grid[nr][nc] === 0) {
        visited.add(k);
        parent[k] = key(row, col);
        queue.push({ row: nr, col: nc });
      }
    }
    steps.push({ grid, start, end, visited: new Set(visited), current: { row, col }, frontier: queue.map(c => ({ ...c })), path: [], desc: `Expanded (${row},${col}), frontier size: ${queue.length}` });
  }

  if (!found) {
    steps.push({ grid, start, end, visited: new Set(visited), current: null, frontier: [], path: [], desc: 'No path exists!' });
  }
  return steps;
}

// ─────────────────────────── HELPERS ───────────────────────────

function buildAdjList(nodes, edges) {
  const adj = {};
  for (const n of nodes) adj[n.id] = [];
  for (const e of edges) {
    const src = typeof e.source === 'object' ? e.source.id : e.source;
    const tgt = typeof e.target === 'object' ? e.target.id : e.target;
    adj[src]?.push(tgt);
    adj[tgt]?.push(src);
  }
  return adj;
}

function nodeVal(nodes, id) {
  return nodes.find(n => n.id === id)?.value ?? id;
}

// ─────────────────────────── DISPATCHER ───────────────────────────

export function generateSteps(algorithm, data) {
  const arr = data?.array;
  const target = data?.target;
  const nodes = data?.nodes;
  const edges = data?.edges;
  const grid = data?.grid;
  const start = data?.start;
  const end = data?.end;
  const startNode = data?.startNode ?? 0;

  switch (algorithm) {
    // Sorting
    case 'bubbleSort':      return bubbleSortSteps(arr || []);
    case 'selectionSort':   return selectionSortSteps(arr || []);
    case 'insertionSort':   return insertionSortSteps(arr || []);
    case 'mergeSort':       return mergeSortSteps(arr || []);
    case 'quickSort':       return quickSortSteps(arr || []);
    case 'heapSort':        return heapSortSteps(arr || []);
    // Searching
    case 'linearSearch':    return linearSearchSteps(arr || [], target);
    case 'binarySearch':    return binarySearchSteps(arr || [], target);
    // Graph
    case 'bfs':             return bfsGraphSteps(nodes || [], edges || [], startNode);
    case 'dfs':             return dfsGraphSteps(nodes || [], edges || [], startNode);
    case 'dijkstra':        return dijkstraSteps(nodes || [], edges || [], startNode);
    // Tree
    case 'inorderTraversal':  return inorderSteps(nodes || [], edges || []);
    case 'preorderTraversal': return preorderSteps(nodes || [], edges || []);
    case 'bstInsert':         return bstInsertSteps(nodes || [], edges || []);
    case 'bstSearch':         return bstSearchSteps(nodes || [], edges || []);
    // Pathfinding
    case 'bfsGrid':         return bfsGridSteps(grid || [[]], start || { row: 0, col: 0 }, end || { row: 0, col: 0 });
    default:                return [{ desc: 'Unknown algorithm' }];
  }
}
