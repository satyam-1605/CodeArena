// Algorithm catalog with metadata
const ALGORITHM_CATALOG = {
    sorting: {
        category: 'Sorting',
        algorithms: {
            bubbleSort: {
                name: 'Bubble Sort',
                description: 'Repeatedly swaps adjacent elements if they are in the wrong order.',
                timeComplexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
                spaceComplexity: 'O(1)',
                stable: true
            },
            selectionSort: {
                name: 'Selection Sort',
                description: 'Finds the minimum element and places it at the beginning repeatedly.',
                timeComplexity: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)' },
                spaceComplexity: 'O(1)',
                stable: false
            },
            insertionSort: {
                name: 'Insertion Sort',
                description: 'Builds the sorted array one element at a time by inserting into correct position.',
                timeComplexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
                spaceComplexity: 'O(1)',
                stable: true
            },
            mergeSort: {
                name: 'Merge Sort',
                description: 'Divides array in half, recursively sorts, then merges the sorted halves.',
                timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
                spaceComplexity: 'O(n)',
                stable: true
            },
            quickSort: {
                name: 'Quick Sort',
                description: 'Picks a pivot, partitions around it, and recursively sorts subarrays.',
                timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)' },
                spaceComplexity: 'O(log n)',
                stable: false
            },
            heapSort: {
                name: 'Heap Sort',
                description: 'Builds a max-heap, then repeatedly extracts the maximum element.',
                timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
                spaceComplexity: 'O(1)',
                stable: false
            }
        }
    },
    searching: {
        category: 'Searching',
        algorithms: {
            linearSearch: {
                name: 'Linear Search',
                description: 'Scans each element sequentially until the target is found.',
                timeComplexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
                spaceComplexity: 'O(1)'
            },
            binarySearch: {
                name: 'Binary Search',
                description: 'Divides sorted array in half repeatedly to locate the target.',
                timeComplexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)' },
                spaceComplexity: 'O(1)'
            }
        }
    },
    graph: {
        category: 'Graph',
        algorithms: {
            bfs: {
                name: 'Breadth-First Search',
                description: 'Explores all neighbors at the current depth before moving deeper.',
                timeComplexity: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)' },
                spaceComplexity: 'O(V)'
            },
            dfs: {
                name: 'Depth-First Search',
                description: 'Explores as far as possible along each branch before backtracking.',
                timeComplexity: { best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)' },
                spaceComplexity: 'O(V)'
            },
            dijkstra: {
                name: "Dijkstra's Algorithm",
                description: 'Finds the shortest path from source to all vertices in a weighted graph.',
                timeComplexity: { best: 'O((V+E) log V)', average: 'O((V+E) log V)', worst: 'O((V+E) log V)' },
                spaceComplexity: 'O(V)'
            }
        }
    },
    tree: {
        category: 'Tree',
        algorithms: {
            bstInsert: {
                name: 'BST Insert',
                description: 'Inserts a node into a Binary Search Tree maintaining BST property.',
                timeComplexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(n)' },
                spaceComplexity: 'O(1)'
            },
            bstSearch: {
                name: 'BST Search',
                description: 'Searches for a value in a Binary Search Tree.',
                timeComplexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(n)' },
                spaceComplexity: 'O(1)'
            },
            inorderTraversal: {
                name: 'Inorder Traversal',
                description: 'Visits left subtree, root, then right subtree (gives sorted order for BST).',
                timeComplexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)' },
                spaceComplexity: 'O(h)'
            },
            preorderTraversal: {
                name: 'Preorder Traversal',
                description: 'Visits root, left subtree, then right subtree.',
                timeComplexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)' },
                spaceComplexity: 'O(h)'
            }
        }
    },
    pathfinding: {
        category: 'Pathfinding',
        algorithms: {
            bfsGrid: {
                name: 'BFS on Grid',
                description: 'Finds the shortest path in an unweighted grid using BFS.',
                timeComplexity: { best: 'O(R×C)', average: 'O(R×C)', worst: 'O(R×C)' },
                spaceComplexity: 'O(R×C)'
            }
        }
    }
};

// --- Data generators ---

function generateRandomArray(size, min, max) {
    const arr = [];
    for (let i = 0; i < size; i++) {
        arr.push(Math.floor(Math.random() * (max - min + 1)) + min);
    }
    return arr;
}

function generateSortedArray(size, min, max) {
    return generateRandomArray(size, min, max).sort((a, b) => a - b);
}

function generateGraph(nodeCount, edgeDensity, weighted) {
    const nodes = [];
    for (let i = 0; i < nodeCount; i++) {
        nodes.push({ id: i, label: String(i) });
    }

    const edges = [];
    const maxEdges = (nodeCount * (nodeCount - 1)) / 2;
    const targetEdges = Math.max(nodeCount - 1, Math.floor(maxEdges * edgeDensity));

    // Ensure connectivity with a spanning tree first
    const shuffled = [...Array(nodeCount).keys()].sort(() => Math.random() - 0.5);
    for (let i = 1; i < shuffled.length; i++) {
        const edge = { source: shuffled[i - 1], target: shuffled[i] };
        if (weighted) edge.weight = Math.floor(Math.random() * 20) + 1;
        edges.push(edge);
    }

    // Add random edges up to target
    const edgeSet = new Set(edges.map(e => `${Math.min(e.source, e.target)}-${Math.max(e.source, e.target)}`));
    let attempts = 0;
    while (edges.length < targetEdges && attempts < maxEdges * 2) {
        const src = Math.floor(Math.random() * nodeCount);
        const tgt = Math.floor(Math.random() * nodeCount);
        if (src !== tgt) {
            const key = `${Math.min(src, tgt)}-${Math.max(src, tgt)}`;
            if (!edgeSet.has(key)) {
                edgeSet.add(key);
                const edge = { source: src, target: tgt };
                if (weighted) edge.weight = Math.floor(Math.random() * 20) + 1;
                edges.push(edge);
            }
        }
        attempts++;
    }

    return { nodes, edges };
}

function generateBST(nodeCount) {
    const values = generateRandomArray(nodeCount, 1, 100);
    // Remove duplicates
    const unique = [...new Set(values)].slice(0, nodeCount);

    function insertBST(root, val) {
        if (!root) return { value: val, left: null, right: null };
        if (val < root.value) root.left = insertBST(root.left, val);
        else root.right = insertBST(root.right, val);
        return root;
    }

    let root = null;
    for (const val of unique) {
        root = insertBST(root, val);
    }

    // Convert to flat node list for visualization
    const nodes = [];
    const edges = [];
    let id = 0;

    function flatten(node, parentId) {
        if (!node) return;
        const currentId = id++;
        nodes.push({ id: currentId, value: node.value });
        if (parentId !== null) {
            edges.push({ source: parentId, target: currentId });
        }
        flatten(node.left, currentId);
        flatten(node.right, currentId);
    }

    flatten(root, null);
    return { nodes, edges, root };
}

function isReachable(grid, start, end) {
    if (!grid || grid.length === 0) return false;
    const rows = grid.length, cols = grid[0].length;
    const visited = new Set();
    const queue = [[start.row, start.col]];
    visited.add(`${start.row},${start.col}`);
    
    while (queue.length > 0) {
        const [r, c] = queue.shift();
        if (r === end.row && c === end.col) return true;
        
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (const [dr, dc] of directions) {
            const nr = r + dr, nc = c + dc;
            const key = `${nr},${nc}`;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 0 && !visited.has(key)) {
                visited.add(key);
                queue.push([nr, nc]);
            }
        }
    }
    return false;
}

function generateGrid(rows, cols, obstacleRatio) {
    let grid, attempts = 0;
    const maxAttempts = 10;
    
    do {
        grid = [];
        for (let r = 0; r < rows; r++) {
            const row = [];
            for (let c = 0; c < cols; c++) {
                row.push(Math.random() < obstacleRatio ? 1 : 0);
            }
            grid.push(row);
        }
        // Ensure start and end are open
        grid[0][0] = 0;
        grid[rows - 1][cols - 1] = 0;
        attempts++;
    } while (attempts < maxAttempts && !isReachable(grid, { row: 0, col: 0 }, { row: rows - 1, col: cols - 1 }));
    
    return {
        grid,
        start: { row: 0, col: 0 },
        end: { row: rows - 1, col: cols - 1 }
    };
}

// GET /algorithms — get algorithm catalog
exports.getAlgorithms = async (req, res) => {
    try {
        const { category } = req.query;

        if (category && ALGORITHM_CATALOG[category]) {
            return res.status(200).json({ [category]: ALGORITHM_CATALOG[category] });
        }

        if (category && !ALGORITHM_CATALOG[category]) {
            return res.status(400).json({
                error: `Invalid category. Available: ${Object.keys(ALGORITHM_CATALOG).join(', ')}`
            });
        }

        res.status(200).json(ALGORITHM_CATALOG);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch algorithm catalog: ' + error.message });
    }
};

// GET /generate — generate dynamic data for visualization
exports.generateData = async (req, res) => {
    try {
        const {
            type,
            size = 10,
            min = 1,
            max = 100,
            nodeCount = 8,
            edgeDensity = 0.3,
            weighted = false,
            rows = 10,
            cols = 10,
            obstacleRatio = 0.25,
            target
        } = req.query;

        if (!type) {
            return res.status(400).json({
                error: 'Type is required. Available: sorting, searching, graph, tree, pathfinding'
            });
        }

        // Safely parse and validate all inputs
        const parsedSize = parseInt(size) || 10;
        const clampSize = Math.min(Math.max(parsedSize, 2), 100);
        
        let parsedMin = parseInt(min) || 1;
        let parsedMax = parseInt(max) || 100;
        
        // Swap if inverted
        if (parsedMin > parsedMax) {
            [parsedMin, parsedMax] = [parsedMax, parsedMin];
        }
        
        const safeMin = Number.isFinite(parsedMin) ? parsedMin : 1;
        const safeMax = Number.isFinite(parsedMax) ? parsedMax : 100;
        
        const parsedNodeCount = parseInt(nodeCount) || 8;
        const clampNodeCount = Math.min(Math.max(parsedNodeCount, 2), 50);
        
        const parsedDensity = parseFloat(edgeDensity) || 0.3;
        const clampDensity = Math.min(Math.max(parsedDensity, 0.1), 1);
        
        const parsedRows = parseInt(rows) || 10;
        const clampRows = Math.min(Math.max(parsedRows, 3), 30);
        
        const parsedCols = parseInt(cols) || 10;
        const clampCols = Math.min(Math.max(parsedCols, 3), 30);
        
        const parsedObstacleRatio = parseFloat(obstacleRatio) || 0.25;
        const clampObstacleRatio = Math.min(Math.max(parsedObstacleRatio, 0), 0.5);

        let data;

        switch (type) {
            case 'sorting':
                data = {
                    array: generateRandomArray(clampSize, safeMin, safeMax),
                    size: clampSize
                };
                break;

            case 'searching':
                const sortedArr = generateSortedArray(clampSize, safeMin, safeMax);
                const searchTarget = target
                    ? parseInt(target)
                    : sortedArr[Math.floor(Math.random() * sortedArr.length)];
                data = {
                    array: sortedArr,
                    target: searchTarget,
                    size: clampSize
                };
                break;

            case 'graph':
                data = generateGraph(
                    clampNodeCount,
                    clampDensity,
                    weighted === 'true' || weighted === true
                );
                data.nodeCount = clampNodeCount;
                data.startNode = 0;
                break;

            case 'tree':
                data = generateBST(clampNodeCount);
                data.nodeCount = clampNodeCount;
                break;

            case 'pathfinding':
                data = generateGrid(parsedRows, parsedCols, parsedObstacleRatio);
                data.rows = parsedRows;
                data.cols = parsedCols;
                break;

            default:
                return res.status(400).json({
                    error: `Invalid type "${type}". Available: sorting, searching, graph, tree, pathfinding`
                });
        }

        res.status(200).json({ type, data });
    } catch (error) {
        res.status(500).json({ error: 'Failed to generate data: ' + error.message });
    }
};
