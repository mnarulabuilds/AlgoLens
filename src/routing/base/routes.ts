import { EXTENDED_CATEGORIES } from "./categories/extendedCategories"
import { buildSiteRegistry } from "./siteRegistry"

export type {
  PageTopic,
  Category,
  SiteSuggestion,
  TopicDifficulty,
} from "./routeTypes"

import type { Category } from "./routeTypes"

const BASE_CATEGORIES: Category[] = [
  {
    topic: "algo",
    label: "Algorithms 🧠",
    pages: [
      {
        topic: "AStarPathfinding",
        label: "A* Pathfinding 🎯",
      },
      {
        topic: "BellmanFord",
        label: "Bellman-Ford Algorithm 🚦",
      },
      {
        topic: "BFSGraph",
        label: "Breadth First Search 🌐",
      },
      {
        topic: "BinarySearch",
        label: "Binary Search 🔍",
      },
      {
        topic: "ClosestPair",
        label: "Closest Pair 🤏",
      },
      {
        topic: "DFSGraph",
        label: "DFS Visualization 🌲",
      },
      {
        topic: "DijkstraGraph",
        label: "Dijkstra's Algorithm 🚦",
      },
      {
        topic: "Exponentiation",
        label: "Exponentiation ⏰",
      },
      {
        topic: "Factorial",
        label: "Factorial ➕",
      },
      {
        topic: "Factorize",
        label: "Factorize ✖️",
      },
      {
        topic: "Fibonacci",
        label: "Fibonacci 🔢",
      },
      {
        topic: "FloodFill",
        label: "Flood Fill 🌊",
      },
      {
        topic: "FloydWarshall",
        label: "Floyd–Warshall Algorithm 🛣️",
      },
      {
        topic: "HuffmanCoding",
        label: "Huffman Coding 🗜️",
      },
      {
        topic: "JumpSearch",
        label: "🏃‍♂️ Jump Search",
      },
      {
        topic: "KnuthShuffle",
        label: "Knuth Shuffle 🃏",
      },
      {
        topic: "KruskalMST",
        label: "Kruskal's MST Algorithm 🪢",
      },
      {
        topic: "NQueens",
        label: "NQueens 👑",
      },
      {
        topic: "Palindrome",
        label: "Palindrome 🔀",
      },
      {
        topic: "Peak",
        label: "Peak ⛰️",
      },
      {
        topic: "PrimsMST",
        label: "Prim's MST 🌳",
      },
      {
        topic: "Primes",
        label: "Prime Check 🔢",
      },
      {
        topic: "Sieve",
        label: "Sieve 🪣",
      },
      {
        topic: "Sorting",
        label: "Sorting 📊",
      },
      {
        topic: "TowerOfHanoi",
        label: "Tower of Hanoi 🗼",
      },
      {
        topic: "TrafficSimulation",
        label: "Traffic Simulation 🚦",
      },
      {
        topic: "TopologicalSort",
        label: "Topological Sort 🧭",
        difficulty: "intermediate",
        prerequisites: ["algo/BFSGraph"],
      },
      {
        topic: "StronglyConnected",
        label: "Strongly Connected Components 🔗",
        difficulty: "advanced",
        prerequisites: ["algo/DFSGraph"],
      },
      {
        topic: "BipartiteCheck",
        label: "Bipartite Check 🎨",
        difficulty: "intermediate",
        prerequisites: ["algo/BFSGraph"],
      },
      {
        topic: "MaxFlow",
        label: "Maximum Flow 🚰",
        difficulty: "advanced",
        prerequisites: ["algo/BFSGraph"],
      },
      {
        topic: "ConvexHull",
        label: "Convex Hull ⬡",
        difficulty: "intermediate",
        prerequisites: ["algo/ClosestPair"],
      },
    ],
  },
  {
    topic: "ds",
    label: "Data Structures 🌳",
    pages: [
      {
        topic: "Array",
        label: "Array 📚",
      },
      {
        topic: "BinaryTree",
        label: "Binary Tree 🌳",
      },
      {
        topic: "BPlusTree",
        label: "B+ Tree 🌲➕",
      },
      {
        topic: "BTree",
        label: "B-Tree 🌲",
      },
      {
        topic: "DisjointSetUnion",
        label: "Disjoint Set Union 🔗",
      },
      {
        topic: "LinkedList",
        label: "Linked List 🔗",
      },
      {
        topic: "Lookup",
        label: "Lookup 🔍",
      },
      {
        topic: "Queues",
        label: "Queues 📚",
      },
      {
        topic: "RedBlackTree",
        label: "Red-Black Tree 🔴⚫",
      },
      {
        topic: "Graph",
        label: "Randomized Graph 📈",
      },
      {
        topic: "Heap",
        label: "Heap (Min/Max) 🏔️",
      },
      {
        topic: "Sets",
        label: "Sets 🎰",
      },
      {
        topic: "Stacks",
        label: "Stacks 📚",
      },
      {
        topic: "Trie",
        label: "Trie (Prefix Tree) 🌿",
      },
      {
        topic: "HashTable",
        label: "Hash Table #️⃣",
        difficulty: "beginner",
      },
      {
        topic: "AVLTree",
        label: "AVL Tree 🌳",
        difficulty: "intermediate",
        prerequisites: ["ds/BinaryTree"],
      },
      {
        topic: "SegmentTree",
        label: "Segment Tree 🌲",
        difficulty: "advanced",
        prerequisites: ["ds/BinaryTree"],
      },
    ],
  },
  {
    topic: "physics",
    label: "Physics 🌌",
    pages: [
      {
        topic: "CircularMotion",
        label: "Circular Motion and Angular Momentum 🔄",
      },
      {
        topic: "Optics",
        label: "Optics and Light Behavior 🔦",
      },
      {
        topic: "Thermodynamics",
        label: "Ideal Gas Law 🌡️",
      },
      {
        topic: "MagneticField",
        label: "Lorentz Force : Magnetic Field 🧲",
      },
      {
        topic: "SolarSystem",
        label: "Planetary Motion : Solar System 🌍",
      },
      {
        topic: "DoublePendulum",
        label: "Double Pendulum (Chaos) 🪀",
      },
      {
        topic: "WaveInterference",
        label: "Wave Interference Pattern 🌈",
      },
      {
        topic: "Projectile",
        label: "Projectile Motion 💥",
      },
      {
        topic: "RollingMotion",
        label: "Rolling Motion ⚙️",
      },
      {
        topic: "SimpleHarmonicMotion",
        label: "Simple Harmonic Motion 🌊",
      },
      {
        topic: "SimplePendulum",
        label: "Simple Pendulum ⏱️",
      },
      {
        topic: "ElasticCollisions",
        label: "Elastic Collisions 🎱",
      },
      {
        topic: "FluidRipple",
        label: "Fluid Ripple Simulation 🌊",
      },
    ],
  },
  {
    topic: "math",
    label: "Mathematics 🧮",
    pages: [
      {
        topic: "EquationPlotter",
        label: "2-D Equation Plotter 📈",
      },
      {
        topic: "3DEquationPlotter",
        label: "3-D Equation Plotter 📈",
      },
      {
        topic: "MonteCarloPi",
        label: "Monte Carlo π Estimator 🎯",
      },
      {
        topic: "TaylorSeries",
        label: "Taylor Series Explorer ∑",
      },
      {
        topic: "AdvancedCalculator",
        label: "Advanced Calculator 🔬",
      },
      {
        topic: "Calculator",
        label: "Basic Calculator ➕",
      },
      {
        topic: "NumberSystems",
        label: "Number Systems 🔢",
      },
      {
        topic: "PythagorasTheorem",
        label: "Pythagoras Theorem 📐",
      },
      {
        topic: "BezierCurves",
        label: "Bezier Curves ➰",
      },
      {
        topic: "FourierSeries",
        label: "Fourier Series 📉",
      },
      {
        topic: "FractalTrees",
        label: "Fractal Trees 🌳",
      },
    ],
  },
  {
    topic: "games",
    label: "Game Zone 🎮",
    pages: [
      {
        topic: "PrisonerDilemma",
        label: "Prisoner's Dilemma ⚖️",
      },
      {
        topic: "RockPaperScissors",
        label: "Rock Paper Scissors ✂️",
      },
      {
        topic: "TicTacToe",
        label: "Tic Tac Toe ❌⭕",
      },
      {
        topic: "Chess",
        label: "Chess ♔",
      },
      {
        topic: "Sudoku",
        label: "Sudoku Puzzle 🧩",
      },
      {
        topic: "Tetris",
        label: "Tetris Boss Rush 🟥🟦🟩🟨 ",
      },
      {
        topic: "MatchTiles",
        label: "Match Tiles 🧩",
      },
      {
        topic: "Game2048",
        label: "2048 Game 🔢",
      },
      {
        topic: "SnakeGame",
        label: "Snake Game 🐍",
      },
      {
        topic: "Minesweeper",
        label: "Minesweeper 💣",
      },
      {
        topic: "ConnectFour",
        label: "Connect Four 🔴🟡",
      },
      {
        topic: "MemoryCards",
        label: "Memory Cards 🃏",
      },
      {
        topic: "MazeGame",
        label: "Maze Generator & Solver 🌀",
      },
      {
        topic: "LightsOut",
        label: "Lights Out 💡",
      },
      {
        topic: "Puzzle15",
        label: "15-Puzzle Slider 🧩",
      },
      {
        topic: "Breakout",
        label: "Breakout 🧱",
      },
      {
        topic: "MinimaxAlphaBeta",
        label: "Minimax & Alpha-Beta ♟️",
        difficulty: "advanced",
        prerequisites: ["games/TicTacToe"],
      },
    ],
  },
  {
    topic: "os",
    label: "Operating Systems 💻",
    pages: [
      {
        topic: "CPUScheduling",
        label: "CPU Scheduling ⏱️",
      },
      {
        topic: "PageReplacement",
        label: "Page Replacement Algorithms 📁",
      },
      {
        topic: "DiskScheduling",
        label: "Disk Scheduling Algorithms 💿",
      },
      {
        topic: "BankersAlgorithm",
        label: "Banker's Algorithm 🏦",
      },
      {
        topic: "DiningPhilosophers",
        label: "Dining Philosophers 🍝",
      },
      {
        topic: "MemoryAllocation",
        label: "Memory Allocation 🧠",
      },
      {
        topic: "DeadlockDetection",
        label: "Deadlock Detection 🔒",
        difficulty: "intermediate",
        prerequisites: ["os/BankersAlgorithm"],
      },
    ],
  },
  {
    topic: "networking",
    label: "Computer Networking 🌐",
    pages: [
      {
        topic: "OSIModel",
        label: "OSI Model Explorer 🌐",
      },
      {
        topic: "TCPHandshake",
        label: "TCP 3-Way Handshake 🤝",
      },
      {
        topic: "DNSLookup",
        label: "DNS Lookup Visualization 🔍",
      },
      {
        topic: "IPv4Subnetting",
        label: "IPv4 Subnetting 🔢",
      },
      {
        topic: "TCPCongestion",
        label: "TCP Congestion Control 📉",
        difficulty: "intermediate",
        prerequisites: ["networking/TCPHandshake"],
      },
    ],
  },
  {
    topic: "ml",
    label: "Machine Learning 🤖",
    pages: [
      {
        topic: "LinearRegression",
        label: "Linear Regression 📈",
      },
      {
        topic: "KMeansClustering",
        label: "K-Means Clustering 🎯",
      },
      {
        topic: "NeuralNetwork",
        label: "Neural Network 🧠",
      },
      {
        topic: "GradientDescent",
        label: "Gradient Descent 📉",
      },
      {
        topic: "KNearestNeighbors",
        label: "K-Nearest Neighbors 🎯",
      },
      {
        topic: "DecisionTrees",
        label: "Decision Trees 🌲",
      },
    ],
  },
  {
    topic: "databases",
    label: "Databases 🗄️",
    pages: [
      { topic: "LRUCache", label: "LRU Cache 🔄" },
      { topic: "BloomFilter", label: "Bloom Filter 🎯" },
      { topic: "IndexScan", label: "Index vs Full Scan 📇" },
      { topic: "SQLJoin", label: "SQL JOIN Visualizer 🔗" },
      { topic: "TransactionIsolation", label: "Transaction Isolation 🔒" },
    ],
  },
  {
    topic: "statistics",
    label: "Statistics & Probability 📊",
    pages: [
      { topic: "CentralLimitTheorem", label: "Central Limit Theorem 📈" },
      { topic: "BayesTheorem", label: "Bayes' Theorem 🎲" },
      { topic: "ConfidenceIntervals", label: "Confidence Intervals 📏" },
      { topic: "MarkovChains", label: "Markov Chains 🔀" },
    ],
  },
  {
    topic: "distributed",
    label: "Distributed Systems ☁️",
    pages: [
      { topic: "RaftConsensus", label: "Raft Consensus 🗳️" },
      { topic: "ConsistentHashing", label: "Consistent Hashing 💍" },
      { topic: "MapReduce", label: "MapReduce 📦" },
    ],
  },
  {
    topic: "compilers",
    label: "Compilers & Languages 🔤",
    pages: [
      { topic: "Lexer", label: "Lexer / Tokenizer 🔤" },
      { topic: "Parser", label: "Recursive Descent Parser 🌳" },
    ],
  },
  {
    topic: "security",
    label: "Cyber Security 🛡️",
    pages: [
      {
        topic: "CaesarCipher",
        label: "Caesar Cipher 🔓",
      },
      {
        topic: "RSAEncryption",
        label: "RSA Encryption 🔐",
      },
      {
        topic: "HashingVisualizer",
        label: "Hashing Visualizer 🔑",
      },
      {
        topic: "DiffieHellman",
        label: "Diffie–Hellman Key Exchange 🔑",
        difficulty: "intermediate",
        prerequisites: ["security/RSAEncryption"],
      },
    ],
  },
  {
    topic: "logic",
    label: "Digital Logic 🔌",
    pages: [
      {
        topic: "LogicGates",
        label: "Basic Logic Gates ⚡",
      },
      {
        topic: "SRLatch",
        label: "SR Latch (Memory) 💾",
      },
      {
        topic: "Multiplexer",
        label: "Multiplexer (MUX) 🔀",
      },
      {
        topic: "SevenSegment",
        label: "7-Segment Display 🔟",
      },
      {
        topic: "BinaryAdder",
        label: "Full Adder Circuit ➕",
      },
    ],
  },
]

const pages: Category[] = [...BASE_CATEGORIES, ...EXTENDED_CATEGORIES]

const { siteSuggestions, getTopicFromRoute } = buildSiteRegistry(pages)

export { siteSuggestions, pages, getTopicFromRoute }
