import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import PropTypes from 'prop-types';

const COLORS = {
  default: '#4b5563',
  comparing: '#f59e0b',
  swapped: '#ef4444',
  sorted: '#22c55e',
  pivot: '#ec4899',
  range: '#6366f1',
  key: '#06b6d4',
  // Searching
  current: '#3b82f6',
  checked: '#555566',
  found: '#22c55e',
  eliminated: '#2a2a35',
  left: '#22c55e',
  right: '#ef4444',
  mid: '#f59e0b',
  // Graph / Tree
  nodeDefault: '#4b5563',
  nodeVisited: '#22c55e',
  nodeCurrent: '#f59e0b',
  nodeFrontier: '#6366f1',
  edgeDefault: '#555566',
  edgeActive: '#f59e0b',
  // Grid
  cellOpen: '#1e293b',
  cellWall: '#0f172a',
  cellVisited: '#1e40af',
  cellCurrent: '#f59e0b',
  cellFrontier: '#6366f1',
  cellStart: '#22c55e',
  cellEnd: '#ef4444',
  cellPath: '#a855f7',
  // Text
  label: '#94a3b8',
  labelBright: '#e2e8f0',
};

const D3Canvas = ({ frame, algorithmType }) => {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!frame) return;
    const svg = d3.select(svgRef.current);
    const width = 620;
    const height = 360;
    const margin = { top: 25, right: 25, bottom: 35, left: 25 };
    svg.selectAll('*').remove();

    switch (algorithmType) {
      case 'sorting':   renderSorting(svg, frame, width, height, margin); break;
      case 'searching': renderSearching(svg, frame, width, height, margin); break;
      case 'graph':     renderGraph(svg, frame, width, height); break;
      case 'tree':      renderTree(svg, frame, width, height, margin); break;
      case 'pathfinding': renderPathfinding(svg, frame, width, height, margin); break;
    }
  }, [frame, algorithmType]);

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      viewBox="0 0 620 360"
      preserveAspectRatio="xMidYMid meet"
      className="rounded-xl"
      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
    />
  );
};

// ─────────────────── SORTING ───────────────────

function renderSorting(svg, frame, width, height, margin) {
  const { array = [], comparing = [], swapped = [], sorted = new Set(), pivot, range } = frame;
  if (array.length === 0) return;

  const iW = width - margin.left - margin.right;
  const iH = height - margin.top - margin.bottom;
  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand().domain(array.map((_, i) => i)).range([0, iW]).padding(0.12);
  const y = d3.scaleLinear().domain([0, d3.max(array) * 1.15]).range([iH, 0]);

  const comparingSet = new Set(comparing);
  const swappedSet = new Set(swapped);

  g.selectAll('rect')
    .data(array)
    .enter().append('rect')
    .attr('x', (_, i) => x(i))
    .attr('y', d => y(d))
    .attr('width', x.bandwidth())
    .attr('height', d => iH - y(d))
    .attr('rx', 3)
    .attr('fill', (_, i) => {
      if (sorted.has(i)) return COLORS.sorted;
      if (pivot !== null && pivot !== undefined && i === pivot) return COLORS.pivot;
      if (swappedSet.has(i)) return COLORS.swapped;
      if (comparingSet.has(i)) return COLORS.comparing;
      if (range && i >= range[0] && i <= range[1]) return COLORS.range;
      return COLORS.default;
    })
    .attr('opacity', (_, i) => {
      if (range && (i < range[0] || i > range[1]) && !sorted.has(i)) return 0.3;
      return 0.9;
    });

  // Value labels
  g.selectAll('.val')
    .data(array)
    .enter().append('text')
    .attr('x', (_, i) => x(i) + x.bandwidth() / 2)
    .attr('y', d => y(d) - 6)
    .attr('text-anchor', 'middle')
    .attr('fill', COLORS.label)
    .attr('font-size', array.length > 25 ? '7px' : array.length > 15 ? '9px' : '11px')
    .attr('font-family', 'monospace')
    .text(d => d);

  // Index labels
  g.selectAll('.idx')
    .data(array)
    .enter().append('text')
    .attr('x', (_, i) => x(i) + x.bandwidth() / 2)
    .attr('y', iH + 16)
    .attr('text-anchor', 'middle')
    .attr('fill', (_, i) => {
      if (comparingSet.has(i)) return COLORS.comparing;
      if (swappedSet.has(i)) return COLORS.swapped;
      return '#555566';
    })
    .attr('font-size', '8px')
    .attr('font-family', 'monospace')
    .text((_, i) => i);
}

// ─────────────────── SEARCHING ───────────────────

function renderSearching(svg, frame, width, height, margin) {
  const { array = [], target } = frame;
  if (array.length === 0) return;

  // Detect binary vs linear by checking for left/right fields
  const isBinary = frame.left !== undefined && frame.left !== null;

  const iW = width - margin.left - margin.right;
  const iH = height - margin.top - margin.bottom;
  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand().domain(array.map((_, i) => i)).range([0, iW]).padding(0.12);
  const y = d3.scaleLinear().domain([0, d3.max(array) * 1.15]).range([iH, 0]);

  if (isBinary) {
    const { left, right, mid, eliminated = new Set(), found } = frame;

    g.selectAll('rect')
      .data(array)
      .enter().append('rect')
      .attr('x', (_, i) => x(i))
      .attr('y', d => y(d))
      .attr('width', x.bandwidth())
      .attr('height', d => iH - y(d))
      .attr('rx', 3)
      .attr('fill', (_, i) => {
        if (found !== null && found !== undefined && found >= 0 && i === found) return COLORS.found;
        if (mid !== null && mid !== undefined && i === mid) return COLORS.mid;
        if (i === left) return COLORS.left;
        if (i === right) return COLORS.right;
        if (eliminated.has(i)) return COLORS.eliminated;
        return COLORS.default;
      })
      .attr('opacity', (_, i) => eliminated.has(i) ? 0.3 : 0.9);

    // Pointer labels (L, M, R)
    const pointers = [];
    if (left !== null && left !== undefined && left >= 0 && left < array.length) pointers.push({ idx: left, label: 'L', color: COLORS.left });
    if (right !== null && right !== undefined && right >= 0 && right < array.length) pointers.push({ idx: right, label: 'R', color: COLORS.right });
    if (mid !== null && mid !== undefined && mid >= 0 && mid < array.length) pointers.push({ idx: mid, label: 'M', color: COLORS.mid });

    g.selectAll('.pointer')
      .data(pointers)
      .enter().append('text')
      .attr('x', d => x(d.idx) + x.bandwidth() / 2)
      .attr('y', iH + 28)
      .attr('text-anchor', 'middle')
      .attr('fill', d => d.color)
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace')
      .text(d => d.label);

  } else {
    // Linear search
    const { current, checked = new Set(), found } = frame;

    g.selectAll('rect')
      .data(array)
      .enter().append('rect')
      .attr('x', (_, i) => x(i))
      .attr('y', d => y(d))
      .attr('width', x.bandwidth())
      .attr('height', d => iH - y(d))
      .attr('rx', 3)
      .attr('fill', (_, i) => {
        if (found !== null && found !== undefined && found >= 0 && i === found) return COLORS.found;
        if (i === current) return COLORS.current;
        if (checked.has(i)) return COLORS.checked;
        return COLORS.default;
      })
      .attr('opacity', (_, i) => checked.has(i) && i !== current ? 0.4 : 0.9);
  }

  // Value labels
  g.selectAll('.val')
    .data(array)
    .enter().append('text')
    .attr('x', (_, i) => x(i) + x.bandwidth() / 2)
    .attr('y', d => y(d) - 6)
    .attr('text-anchor', 'middle')
    .attr('fill', COLORS.label)
    .attr('font-size', array.length > 25 ? '7px' : array.length > 15 ? '9px' : '11px')
    .attr('font-family', 'monospace')
    .text(d => d);

  // Target indicator
  if (target !== undefined) {
    g.append('text')
      .attr('x', iW)
      .attr('y', -8)
      .attr('text-anchor', 'end')
      .attr('fill', COLORS.mid)
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace')
      .text(`Target: ${target}`);
  }

  // Index labels
  g.selectAll('.idx')
    .data(array)
    .enter().append('text')
    .attr('x', (_, i) => x(i) + x.bandwidth() / 2)
    .attr('y', iH + 16)
    .attr('text-anchor', 'middle')
    .attr('fill', '#555566')
    .attr('font-size', '8px')
    .attr('font-family', 'monospace')
    .text((_, i) => i);
}

// ─────────────────── GRAPH ───────────────────

function renderGraph(svg, frame, width, height) {
  const { nodes = [], edges = [], visited = new Set(), current, frontier = [], currentEdge, distances } = frame;
  if (nodes.length === 0) return;

  const g = svg.append('g');
  const frontierSet = new Set(frontier);

  // Deep-copy nodes so force simulation doesn't mutate state
  const simNodes = nodes.map(n => ({ ...n }));
  const simEdges = edges.map(e => ({
    source: typeof e.source === 'object' ? e.source.id : e.source,
    target: typeof e.target === 'object' ? e.target.id : e.target,
    weight: e.weight
  }));

  const simulation = d3.forceSimulation(simNodes)
    .force('link', d3.forceLink(simEdges).id(d => d.id).distance(90))
    .force('charge', d3.forceManyBody().strength(-250))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius(28))
    .stop();

  for (let i = 0; i < 120; i++) simulation.tick();

  // Edges
  g.selectAll('line')
    .data(simEdges)
    .enter().append('line')
    .attr('x1', d => d.source.x)
    .attr('y1', d => d.source.y)
    .attr('x2', d => d.target.x)
    .attr('y2', d => d.target.y)
    .attr('stroke', d => {
      if (currentEdge) {
        const [a, b] = currentEdge;
        const srcId = typeof d.source === 'object' ? d.source.id : d.source;
        const tgtId = typeof d.target === 'object' ? d.target.id : d.target;
        if ((srcId === a && tgtId === b) || (srcId === b && tgtId === a)) return COLORS.edgeActive;
      }
      return COLORS.edgeDefault;
    })
    .attr('stroke-width', d => {
      if (currentEdge) {
        const [a, b] = currentEdge;
        const srcId = typeof d.source === 'object' ? d.source.id : d.source;
        const tgtId = typeof d.target === 'object' ? d.target.id : d.target;
        if ((srcId === a && tgtId === b) || (srcId === b && tgtId === a)) return 3;
      }
      return 1.5;
    })
    .attr('stroke-opacity', 0.6);

  // Edge weights
  g.selectAll('.edge-wt')
    .data(simEdges.filter(e => e.weight))
    .enter().append('text')
    .attr('x', d => (d.source.x + d.target.x) / 2)
    .attr('y', d => (d.source.y + d.target.y) / 2 - 8)
    .attr('text-anchor', 'middle')
    .attr('fill', '#94a3b8')
    .attr('font-size', '10px')
    .attr('font-family', 'monospace')
    .text(d => d.weight);

  // Nodes
  g.selectAll('circle')
    .data(simNodes)
    .enter().append('circle')
    .attr('cx', d => d.x)
    .attr('cy', d => d.y)
    .attr('r', 20)
    .attr('fill', d => {
      if (d.id === current) return COLORS.nodeCurrent;
      if (visited.has(d.id)) return COLORS.nodeVisited;
      if (frontierSet.has(d.id)) return COLORS.nodeFrontier;
      return COLORS.nodeDefault;
    })
    .attr('stroke', d => {
      if (d.id === current) return '#b45309';
      if (visited.has(d.id)) return '#15803d';
      if (frontierSet.has(d.id)) return '#4338ca';
      return '#374151';
    })
    .attr('stroke-width', d => d.id === current ? 3 : 2)
    .attr('opacity', 0.92);

  // Node labels
  g.selectAll('.node-lbl')
    .data(simNodes)
    .enter().append('text')
    .attr('x', d => d.x)
    .attr('y', d => d.y)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'central')
    .attr('fill', 'white')
    .attr('font-size', '12px')
    .attr('font-weight', 'bold')
    .attr('font-family', 'monospace')
    .text(d => d.label ?? d.id);

  // Distance labels for Dijkstra
  if (distances) {
    g.selectAll('.dist-lbl')
      .data(simNodes)
      .enter().append('text')
      .attr('x', d => d.x)
      .attr('y', d => d.y + 30)
      .attr('text-anchor', 'middle')
      .attr('fill', '#6366f1')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace')
      .text(d => {
        const dist = distances[d.id];
        return dist === Infinity ? '∞' : dist;
      });
  }
}

// ─────────────────── TREE ───────────────────

function renderTree(svg, frame, width, height, margin) {
  const { nodes = [], edges = [], visited = [], current } = frame;
  if (nodes.length === 0) return;

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);
  const iW = width - margin.left - margin.right;
  const iH = height - margin.top - margin.bottom;

  const visitedSet = new Set(visited);

  const childrenMap = {};
  for (const e of edges) {
    if (!childrenMap[e.source]) childrenMap[e.source] = [];
    childrenMap[e.source].push(e.target);
  }

  function buildHierarchy(id) {
    const node = nodes.find(n => n.id === id);
    if (!node) return { id, value: id };
    const children = (childrenMap[id] || []).map(buildHierarchy);
    return { ...node, children: children.length > 0 ? children : undefined };
  }

  const root = d3.hierarchy(buildHierarchy(nodes[0].id));
  const treeLayout = d3.tree().size([iW, iH - 50]);
  treeLayout(root);

  // Edges
  g.selectAll('.tree-edge')
    .data(root.links())
    .enter().append('line')
    .attr('x1', d => d.source.x)
    .attr('y1', d => d.source.y + 20)
    .attr('x2', d => d.target.x)
    .attr('y2', d => d.target.y + 20)
    .attr('stroke', d => {
      const srcVisited = visitedSet.has(d.source.data.id);
      const tgtVisited = visitedSet.has(d.target.data.id);
      return (srcVisited && tgtVisited) ? COLORS.nodeVisited : COLORS.edgeDefault;
    })
    .attr('stroke-width', 2);

  // Nodes
  g.selectAll('circle')
    .data(root.descendants())
    .enter().append('circle')
    .attr('cx', d => d.x)
    .attr('cy', d => d.y + 20)
    .attr('r', 20)
    .attr('fill', d => {
      if (d.data.id === current) return COLORS.nodeCurrent;
      if (visitedSet.has(d.data.id)) return COLORS.nodeVisited;
      return COLORS.nodeDefault;
    })
    .attr('stroke', d => {
      if (d.data.id === current) return '#b45309';
      if (visitedSet.has(d.data.id)) return '#15803d';
      return '#374151';
    })
    .attr('stroke-width', d => d.data.id === current ? 3 : 2);

  // Value labels
  g.selectAll('.tree-lbl')
    .data(root.descendants())
    .enter().append('text')
    .attr('x', d => d.x)
    .attr('y', d => d.y + 20)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'central')
    .attr('fill', 'white')
    .attr('font-size', '11px')
    .attr('font-weight', 'bold')
    .attr('font-family', 'monospace')
    .text(d => d.data.value ?? d.data.id);

  // Visit order numbers
  visited.forEach((id, idx) => {
    const node = root.descendants().find(d => d.data.id === id);
    if (node) {
      g.append('text')
        .attr('x', node.x + 18)
        .attr('y', node.y + 6)
        .attr('fill', '#6366f1')
        .attr('font-size', '9px')
        .attr('font-weight', 'bold')
        .attr('font-family', 'monospace')
        .text(idx + 1);
    }
  });
}

// ─────────────────── PATHFINDING ───────────────────

function renderPathfinding(svg, frame, width, height, margin) {
  const { grid = [[]], start, end, visited = new Set(), current, frontier = [], path = [] } = frame;
  if (grid.length === 0) return;

  const rows = grid.length;
  const cols = grid[0].length;
  const iW = width - margin.left - margin.right;
  const iH = height - margin.top - margin.bottom;
  const cellSize = Math.min(iW / cols, iH / rows);
  const offsetX = margin.left + (iW - cellSize * cols) / 2;
  const offsetY = margin.top + (iH - cellSize * rows) / 2;
  const g = svg.append('g').attr('transform', `translate(${offsetX},${offsetY})`);

  const key = (r, c) => `${r},${c}`;
  const frontierSet = new Set(frontier.map(f => key(f.row, f.col)));
  const pathSet = new Set(path.map(f => key(f.row, f.col)));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = key(r, c);
      const isStart = r === start?.row && c === start?.col;
      const isEnd = r === end?.row && c === end?.col;
      const isWall = grid[r][c] === 1;
      const isCurrent = current && r === current.row && c === current.col;
      const isPath = pathSet.has(k);
      const isVisited = visited.has(k);
      const isFrontier = frontierSet.has(k);

      let fill = COLORS.cellOpen;
      if (isWall) fill = COLORS.cellWall;
      else if (isStart) fill = COLORS.cellStart;
      else if (isEnd) fill = COLORS.cellEnd;
      else if (isCurrent) fill = COLORS.cellCurrent;
      else if (isPath) fill = COLORS.cellPath;
      else if (isFrontier) fill = COLORS.cellFrontier;
      else if (isVisited) fill = COLORS.cellVisited;

      g.append('rect')
        .attr('x', c * cellSize + 0.5)
        .attr('y', r * cellSize + 0.5)
        .attr('width', cellSize - 1)
        .attr('height', cellSize - 1)
        .attr('fill', fill)
        .attr('rx', 2)
        .attr('opacity', isWall ? 0.5 : 0.9);
    }
  }
}

D3Canvas.propTypes = {
  frame: PropTypes.object,
  algorithmType: PropTypes.string.isRequired,
};

export default D3Canvas;
