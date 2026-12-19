export type LearningPathStep = {
  topicId: string
  route: string
  label: string
}

export type LearningPath = {
  id: string
  title: string
  description: string
  icon: string
  steps: LearningPathStep[]
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "graph-algorithms",
    title: "Intro to Graph Algorithms",
    description:
      "Build intuition for traversal and shortest-path algorithms used in maps, networks, and games.",
    icon: "🌐",
    steps: [
      {
        topicId: "algo/BFSGraph",
        route: "/algo/BFSGraph",
        label: "Breadth First Search",
      },
      {
        topicId: "algo/DFSGraph",
        route: "/algo/DFSGraph",
        label: "Depth First Search",
      },
      {
        topicId: "algo/DijkstraGraph",
        route: "/algo/DijkstraGraph",
        label: "Dijkstra's Algorithm",
      },
      {
        topicId: "algo/AStarPathfinding",
        route: "/algo/AStarPathfinding",
        label: "A* Pathfinding",
      },
      {
        topicId: "algo/BellmanFord",
        route: "/algo/BellmanFord",
        label: "Bellman-Ford",
      },
    ],
  },
  {
    id: "ml-fundamentals",
    title: "ML Fundamentals",
    description:
      "From fitting lines to clustering and trees — see how models learn from data.",
    icon: "🤖",
    steps: [
      {
        topicId: "ml/LinearRegression",
        route: "/ml/LinearRegression",
        label: "Linear Regression",
      },
      {
        topicId: "ml/GradientDescent",
        route: "/ml/GradientDescent",
        label: "Gradient Descent",
      },
      {
        topicId: "ml/KMeansClustering",
        route: "/ml/KMeansClustering",
        label: "K-Means Clustering",
      },
      {
        topicId: "ml/DecisionTrees",
        route: "/ml/DecisionTrees",
        label: "Decision Trees",
      },
      {
        topicId: "ml/NeuralNetwork",
        route: "/ml/NeuralNetwork",
        label: "Neural Network",
      },
    ],
  },
  {
    id: "systems-interview",
    title: "Systems Interview Prep",
    description:
      "Operating systems, databases, and distributed systems concepts common in interviews.",
    icon: "💻",
    steps: [
      {
        topicId: "os/CPUScheduling",
        route: "/os/CPUScheduling",
        label: "CPU Scheduling",
      },
      {
        topicId: "os/PageReplacement",
        route: "/os/PageReplacement",
        label: "Page Replacement",
      },
      {
        topicId: "databases/LRUCache",
        route: "/databases/LRUCache",
        label: "LRU Cache",
      },
      {
        topicId: "distributed/ConsistentHashing",
        route: "/distributed/ConsistentHashing",
        label: "Consistent Hashing",
      },
      {
        topicId: "distributed/RaftConsensus",
        route: "/distributed/RaftConsensus",
        label: "Raft Consensus",
      },
    ],
  },
  {
    id: "graphics-pipeline",
    title: "Graphics Pipeline Basics",
    description: "From pixels and color to transforms used in 2D rendering.",
    icon: "🖥️",
    steps: [
      {
        topicId: "graphics/RGBColorMixer",
        route: "/graphics/RGBColorMixer",
        label: "RGB Color Mixer",
      },
      {
        topicId: "graphics/BresenhamLine",
        route: "/graphics/BresenhamLine",
        label: "Bresenham Line",
      },
      {
        topicId: "graphics/AffineTransform2D",
        route: "/graphics/AffineTransform2D",
        label: "2D Affine Transforms",
      },
    ],
  },
  {
    id: "robotics-intro",
    title: "Robotics Intro",
    description: "Plan, move, and control a simple robot arm and grid world.",
    icon: "🤖",
    steps: [
      {
        topicId: "robotics/ForwardKinematics",
        route: "/robotics/ForwardKinematics",
        label: "Forward Kinematics",
      },
      {
        topicId: "robotics/OccupancyGrid",
        route: "/robotics/OccupancyGrid",
        label: "Occupancy Grid",
      },
      {
        topicId: "robotics/PIDController",
        route: "/robotics/PIDController",
        label: "PID Controller",
      },
    ],
  },
  {
    id: "dynamic-programming",
    title: "Dynamic Programming Fundamentals",
    description:
      "From 1-D tables to 2-D tables with traceback: the core DP patterns asked in interviews.",
    icon: "🧩",
    steps: [
      {
        topicId: "dp/CoinChange",
        route: "/dp/CoinChange",
        label: "Coin Change",
      },
      {
        topicId: "dp/LIS",
        route: "/dp/LIS",
        label: "Longest Increasing Subsequence",
      },
      {
        topicId: "dp/LCS",
        route: "/dp/LCS",
        label: "Longest Common Subsequence",
      },
      {
        topicId: "dp/EditDistance",
        route: "/dp/EditDistance",
        label: "Edit Distance",
      },
      { topicId: "dp/Knapsack", route: "/dp/Knapsack", label: "0/1 Knapsack" },
    ],
  },
  {
    id: "sorting",
    title: "Sorting Deep Dive",
    description:
      "Step through nine sorting algorithms, race them, then compare their growth curves.",
    icon: "📊",
    steps: [
      {
        topicId: "algo/Sorting",
        route: "/algo/Sorting",
        label: "Sorting (Visualize, Race, Complexity)",
      },
      {
        topicId: "algo/BinarySearch",
        route: "/algo/BinarySearch",
        label: "Binary Search",
      },
      { topicId: "ds/Heap", route: "/ds/Heap", label: "Heap" },
    ],
  },
  {
    id: "trees-and-ranges",
    title: "Trees & Range Queries",
    description:
      "From unbalanced BSTs to AVL rotations, then segment trees for fast range sums.",
    icon: "🌳",
    steps: [
      {
        topicId: "ds/BinaryTree",
        route: "/ds/BinaryTree",
        label: "Binary Tree",
      },
      { topicId: "ds/AVLTree", route: "/ds/AVLTree", label: "AVL Tree" },
      {
        topicId: "ds/SegmentTree",
        route: "/ds/SegmentTree",
        label: "Segment Tree",
      },
    ],
  },
  {
    id: "languages-and-machines",
    title: "From Strings to Machines",
    description:
      "Tokenize source, run automata on the alphabet, then parse the token stream.",
    icon: "🧠",
    steps: [
      {
        topicId: "compilers/Lexer",
        route: "/compilers/Lexer",
        label: "Lexer",
      },
      {
        topicId: "theory/Automata",
        route: "/theory/Automata",
        label: "DFA & NFA",
      },
      {
        topicId: "compilers/Parser",
        route: "/compilers/Parser",
        label: "Parser",
      },
    ],
  },
]

export function getPathProgress(
  path: LearningPath,
  completedTopics: string[]
): { done: number; total: number; percent: number } {
  const total = path.steps.length
  const done = path.steps.filter((step) =>
    completedTopics.includes(step.topicId)
  ).length
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}
