import { pages } from "./routes"

export type LearnContent = {
  summary: string
  complexity?: string
  useCases?: string[]
  relatedLinks?: { label: string; url: string }[]
}

const DEFAULT_BY_CATEGORY: Record<string, LearnContent> = {
  algo: {
    summary:
      "Algorithms are step-by-step procedures for solving problems. Watch how data moves through each step and compare time/space trade-offs.",
    useCases: ["Interview prep", "Understanding core CS concepts"],
  },
  ds: {
    summary:
      "Data structures organize information so operations like search, insert, and delete can be performed efficiently.",
    useCases: ["System design", "Choosing the right structure for a problem"],
  },
  physics: {
    summary:
      "Physics simulations model real-world motion and forces. Adjust parameters to see how equations behave visually.",
    useCases: ["STEM education", "Building intuition for formulas"],
  },
  math: {
    summary:
      "Interactive math tools help you explore equations, series, and geometry by changing variables in real time.",
    useCases: ["Calculus review", "Visualizing functions"],
  },
  games: {
    summary:
      "Games combine logic, strategy, and state management. Play, experiment, and observe the algorithms behind the scenes.",
    useCases: ["Recreational learning", "State machine intuition"],
  },
  os: {
    summary:
      "Operating system visualizers demonstrate scheduling, memory, and synchronization concepts used in real kernels.",
    useCases: ["OS course labs", "Interview preparation"],
  },
  networking: {
    summary:
      "Networking demos walk through protocols layer by layer — from DNS lookups to TCP handshakes.",
    useCases: ["Network fundamentals", "Debugging connectivity issues"],
  },
  ml: {
    summary:
      "Machine learning visualizers show how models learn from data through iterative optimization.",
    useCases: ["ML intuition", "Understanding gradient-based learning"],
  },
  security: {
    summary:
      "Security tools demonstrate encryption, hashing, and classic ciphers in an interactive sandbox.",
    useCases: ["Crypto basics", "Security awareness"],
  },
  logic: {
    summary:
      "Digital logic visualizers connect boolean algebra to the hardware building blocks of processors.",
    useCases: ["Computer architecture", "Boolean logic practice"],
  },
  databases: {
    summary:
      "Database visualizers explain caching, indexing, joins, and isolation — core concepts for backend and system design interviews.",
    useCases: [
      "SQL optimization",
      "System design interviews",
      "Backend engineering",
    ],
  },
  statistics: {
    summary:
      "Probability and statistics demos build intuition for inference, Bayes' rule, and stochastic processes.",
    useCases: ["Data science foundations", "A/B testing", "ML prerequisites"],
  },
  distributed: {
    summary:
      "Distributed systems visualizers cover consensus, hashing, and data processing at scale.",
    useCases: ["System design", "Cloud architecture", "Interview prep"],
  },
  compilers: {
    summary:
      "Compiler front-end demos show how source code becomes tokens and parse trees before execution.",
    useCases: ["Language implementation", "Parsing interview questions"],
  },
  graphics: {
    summary:
      "Computer graphics connects math to pixels — lines, color, and transforms on screen.",
    useCases: ["Game engines", "GPU pipeline intuition"],
  },
  quantum: {
    summary:
      "Quantum computing uses amplitudes and linear operators instead of classical bits alone.",
    useCases: ["Quantum literacy", "Advanced physics courses"],
  },
  signals: {
    summary:
      "Signals are functions over time or space; sampling and filters shape how we capture them.",
    useCases: ["DSP courses", "Audio/image processing"],
  },
  economics: {
    summary:
      "Economic models describe how agents respond to prices, incentives, and uncertainty.",
    useCases: ["Finance basics", "Policy intuition"],
  },
  hci: {
    summary:
      "Human–computer interaction quantifies how layout and choice count affect speed and accuracy.",
    useCases: ["UX design", "Accessibility planning"],
  },
  robotics: {
    summary:
      "Robotics combines geometry, control theory, and search to move agents in the world.",
    useCases: ["Automation", "Autonomous vehicles intro"],
  },
  strings: {
    summary:
      "String algorithms search, compare and transform text efficiently by reusing what earlier comparisons already revealed.",
    useCases: ["Text search", "Bioinformatics", "Plagiarism detection"],
  },
  dp: {
    summary:
      "Dynamic programming solves a problem once per subproblem and stores the answer in a table, turning exponential recursion into polynomial time.",
    useCases: ["Interview prep", "Optimisation problems"],
  },
  theory: {
    summary:
      "Automata read a string one symbol at a time. DFAs take one transition; NFAs track every possible state, including after ε-moves.",
    useCases: ["Compilers", "Regex engines", "Language theory courses"],
  },
  architecture: {
    summary:
      "Caches keep recently used memory close to the CPU. Mapping, tags, and replacement policy decide hits and misses.",
    useCases: ["Computer architecture", "Performance tuning"],
  },
}

const TOPIC_CONTENT: Record<string, LearnContent> = {
  "strings/KMP": {
    summary:
      "KMP first computes, for every pattern prefix, its longest border. During the search the text pointer only moves forward; a mismatch just shifts the pattern by that border.",
    complexity: "O(n + m) time, O(m) space",
    useCases: [
      "grep-style search",
      "DNA motif search",
      "Streaming text matching",
    ],
  },
  "strings/RabinKarp": {
    summary:
      "Rabin–Karp slides a window over the text, updating its hash in O(1). Characters are compared only when hashes agree — and you can watch spurious hits happen.",
    complexity: "O(n + m) expected; O(n·m) worst case",
    useCases: [
      "Multi-pattern search",
      "Plagiarism detection",
      "Rolling checksums (rsync)",
    ],
  },
  "algo/TopologicalSort": {
    summary:
      "Kahn's algorithm repeatedly removes a node with no incoming edges. It orders tasks so every prerequisite comes first, and detects cycles for free.",
    complexity: "O(V + E)",
    useCases: [
      "Build systems",
      "Course scheduling",
      "Spreadsheet recalculation",
    ],
  },
  "algo/StronglyConnected": {
    summary:
      "Kosaraju's algorithm runs DFS twice — once to get finish times, once on the reversed graph — to find groups where every node can reach every other.",
    complexity: "O(V + E)",
    useCases: ["Web graph analysis", "Deadlock detection", "2-SAT solving"],
  },
  "algo/BipartiteCheck": {
    summary:
      "Colour nodes alternately with BFS. If an edge ever joins two same-coloured nodes, the graph contains an odd cycle and is not bipartite.",
    complexity: "O(V + E)",
    useCases: [
      "Matching problems",
      "Scheduling with conflicts",
      "Two-team assignment",
    ],
  },
  "ds/HashTable": {
    summary:
      "Watch keys hash into buckets, then compare separate chaining with linear probing as the load factor rises and clusters form.",
    complexity: "O(1) average insert/lookup; O(n) worst case",
    useCases: ["Dictionaries and sets", "Caches", "Database indexes"],
  },
  "security/DiffieHellman": {
    summary:
      "Alice and Bob each keep a secret exponent, exchange only public values, and still arrive at the same shared key. Eve's view is shown in the middle.",
    complexity: "O(log n) modular multiplications",
    useCases: ["TLS handshakes", "SSH", "Signal / WhatsApp key agreement"],
  },
  "os/DeadlockDetection": {
    summary:
      "The detection algorithm hands free resources to any process whose request fits, reclaims what it held, and repeats. Whoever is left can never run.",
    complexity: "O(m · n²)",
    useCases: ["OS resource managers", "Database lock managers"],
  },
  "dp/LCS": {
    summary:
      "Fill a table where each cell holds the LCS length of two prefixes, then trace back diagonally through matches to recover the subsequence.",
    complexity: "O(n·m) time and space",
    useCases: [
      "diff / version control",
      "DNA sequence alignment",
      "Plagiarism detection",
    ],
  },
  "dp/EditDistance": {
    summary:
      "Each cell is the cheapest way to turn one prefix into another using inserts, deletes and replacements. The traceback lists the actual edits.",
    complexity: "O(n·m) time and space",
    useCases: ["Spell-checkers", "Fuzzy search", "Speech recognition scoring"],
  },
  "dp/Knapsack": {
    summary:
      "Row i, column c holds the best value using the first i items within capacity c. Each cell chooses between skipping or taking the item.",
    complexity: "O(n·W) — pseudo-polynomial in the capacity",
    useCases: ["Budget allocation", "Cargo loading", "Portfolio selection"],
  },
  "dp/CoinChange": {
    summary:
      "Build up the fewest coins for every amount from 0 to the target. Try coins [1, 3, 4] for 6 to see where a greedy choice would fail.",
    complexity: "O(amount × coins)",
    useCases: ["Making change", "Resource minimisation"],
  },
  "dp/LIS": {
    summary:
      "For each index, store the length of the longest increasing run ending there by extending any smaller earlier element.",
    complexity: "O(n²) here; O(n log n) with patience sorting",
    useCases: ["Trend detection", "Box stacking / scheduling problems"],
  },
  "algo/Sorting": {
    summary:
      "Sorting rearranges elements into order. Step through nine algorithms forwards and backwards, race them side by side on the same input, and compare measured operation counts against their Big-O growth.",
    complexity:
      "O(n²): bubble, selection, insertion · O(n log n): merge, heap, quick (avg) · O(n + k): counting, radix",
    useCases: [
      "Database indexing",
      "Search result ranking",
      "Data preprocessing",
    ],
  },
  "algo/AStarPathfinding": {
    summary:
      "A* finds the shortest path using a heuristic that estimates remaining cost. Observe how open/closed sets expand toward the goal.",
    complexity: "O(E log V) with priority queue",
    useCases: ["Game AI navigation", "GPS routing", "Robot motion planning"],
  },
  "algo/BFSGraph": {
    summary:
      "Breadth-first search explores a graph layer by layer, guaranteeing shortest paths in unweighted graphs.",
    complexity: "O(V + E)",
    useCases: ["Social networks", "Maze solving", "Broadcast routing"],
  },
  "algo/DijkstraGraph": {
    summary:
      "Dijkstra's algorithm finds shortest paths from a source in weighted graphs with non-negative edges.",
    complexity: "O(E log V)",
    useCases: ["Maps", "Network routing", "Game pathfinding"],
  },
  "games/Game2048": {
    summary:
      "2048 merges tiles with the same value. The game ends when the board fills with no valid moves.",
    useCases: ["Grid state management", "Move validation patterns"],
  },
  "physics/Optics": {
    summary:
      "Explore reflection and refraction by moving a light source, mirrors, and lenses on an optical bench.",
    complexity: "Reflection: θᵢ = θᵣ · Snell: n₁ sin θ₁ = n₂ sin θ₂",
    useCases: ["Understanding mirrors and lenses", "Physics lab demos"],
  },
  "ml/LinearRegression": {
    summary:
      "Linear regression fits a line to data by minimizing squared error with gradient descent.",
    complexity: "Training O(n) per epoch",
    useCases: ["Prediction", "Trend analysis", "Intro to supervised learning"],
  },
  "ml/GradientDescent": {
    summary:
      "Gradient descent iteratively moves downhill on a loss surface by following the negative gradient.",
    complexity: "O(n) per iteration",
    useCases: ["Training neural networks", "Optimization", "ML foundations"],
  },
  "ml/DecisionTrees": {
    summary:
      "Decision trees split data on features to maximize information gain, creating interpretable rules.",
    complexity: "Training O(n · m · log n) for n samples, m features",
    useCases: ["Classification", "Feature importance", "Explainable AI"],
  },
  "databases/LRUCache": {
    summary:
      "LRU evicts the least recently used item when the cache is full — common in Memcached, Redis, and CPU caches.",
    useCases: ["Web caching", "Database buffer pools", "System design"],
  },
  "distributed/RaftConsensus": {
    summary:
      "Raft elects a leader and replicates logs to achieve consensus in distributed systems.",
    useCases: ["etcd", "Consul", "Distributed databases"],
  },
  "distributed/ConsistentHashing": {
    summary:
      "Consistent hashing maps keys to nodes so adding/removing servers minimizes remapping.",
    useCases: ["Load balancers", "Distributed caches", "CDNs"],
  },
  "statistics/BayesTheorem": {
    summary:
      "Bayes' theorem updates beliefs with new evidence: P(A|B) = P(B|A)P(A) / P(B).",
    useCases: ["Medical testing", "Spam filtering", "ML priors"],
  },
  "compilers/Lexer": {
    summary:
      "A lexer scans source code character-by-character and groups them into tokens for the parser.",
    useCases: ["Building DSLs", "Syntax highlighting", "Compiler front-ends"],
  },
  "ds/AVLTree": {
    summary:
      "After a BST insert, AVL walks back to the root and rotates whenever a node’s balance leaves {−1, 0, 1}.",
    complexity: "O(log n) insert and search",
    useCases: ["In-memory ordered maps", "Interview tree questions"],
  },
  "ds/SegmentTree": {
    summary:
      "Each node stores the sum of an interval. A range query adds O(log n) fully covered segments instead of scanning the array.",
    complexity: "Build O(n), query O(log n)",
    useCases: ["Range queries", "Competitive programming"],
  },
  "algo/MaxFlow": {
    summary:
      "Edmonds–Karp augments along shortest residual paths until the sink is unreachable. The final flow equals the minimum cut.",
    complexity: "O(V E²)",
    useCases: ["Bipartite matching", "Network capacity", "Image segmentation"],
  },
  "algo/ConvexHull": {
    summary:
      "Andrew’s algorithm sorts points, then builds the lower and upper hulls while discarding right turns.",
    complexity: "O(n log n)",
    useCases: ["Collision bounds", "GIS", "Shape analysis"],
  },
  "games/MinimaxAlphaBeta": {
    summary:
      "Minimax scores a position by assuming perfect play. Alpha-beta prunes branches that cannot affect the root decision.",
    complexity: "O(b^d) worst case; closer to O(b^{d/2}) with pruning",
    useCases: ["Game AI", "Adversarial search"],
  },
  "networking/TCPCongestion": {
    summary:
      "Slow start doubles cwnd until ssthresh; congestion avoidance then grows by one per RTT. Loss cuts the window; Reno recovers faster than Tahoe after triple duplicate ACKs.",
    useCases: ["TCP labs", "Networking interviews"],
  },
  "signals/FFT": {
    summary:
      "A radix-2 FFT bit-reverses the input, then runs log n butterfly stages to compute the same spectrum as a DFT.",
    complexity: "O(n log n)",
    useCases: ["Audio analysis", "Image filtering", "Communications"],
  },
  "robotics/InverseKinematics": {
    summary:
      "Given a target, the law of cosines recovers θ₂ and atan2 recovers θ₁. A 2-link arm usually has elbow-up and elbow-down solutions.",
    complexity: "O(1) for a planar 2-link arm",
    useCases: ["Robot arms", "Animation", "CAD"],
  },
  "theory/Automata": {
    summary:
      "Run a DFA as a single state, or an NFA as a set of states closed under ε-transitions. Accept if an accepting state remains after the input.",
    complexity: "DFA O(|w|); NFA O(|w| · |Q|)",
    useCases: ["Regex matching", "Lexer construction", "TOC courses"],
  },
  "architecture/CacheSimulator": {
    summary:
      "Split an address into tag and set index, search the set, and on a miss fill an empty way or evict the least recently used line.",
    complexity: "O(ways) per lookup",
    useCases: ["Architecture labs", "Performance reasoning"],
  },
}

function buildAutoSummary(category: string, label: string): string {
  const cleanLabel = label
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .trim()
  const categoryIntro =
    DEFAULT_BY_CATEGORY[category]?.summary.split(".")[0] ??
    "Interactive visualization"
  return `${cleanLabel}: ${categoryIntro.toLowerCase()}. Experiment with parameters and observe the behavior step by step.`
}

/** Build auto-generated entries for every registered page. */
function buildTopicCatalog(): Record<string, LearnContent> {
  const catalog: Record<string, LearnContent> = {}

  pages.forEach((category) => {
    category.pages.forEach((page) => {
      const topicId = `${category.topic}/${page.topic}`
      if (TOPIC_CONTENT[topicId]) return

      const base = DEFAULT_BY_CATEGORY[category.topic]
      catalog[topicId] = {
        summary: buildAutoSummary(category.topic, page.label),
        useCases: base?.useCases ?? ["Self-paced learning", "Classroom demos"],
      }
    })
  })

  return catalog
}

const AUTO_TOPIC_CONTENT = buildTopicCatalog()

export function getLearnContent(topicId: string): LearnContent {
  return (
    TOPIC_CONTENT[topicId] ??
    AUTO_TOPIC_CONTENT[topicId] ??
    DEFAULT_BY_CATEGORY[topicId.split("/")[0]] ?? {
      summary:
        "Explore this interactive visualization to build intuition through experimentation.",
      useCases: ["Self-paced learning", "Classroom demos"],
    }
  )
}

export function getAllLearnTopicIds(): string[] {
  return Object.keys(AUTO_TOPIC_CONTENT).concat(Object.keys(TOPIC_CONTENT))
}
