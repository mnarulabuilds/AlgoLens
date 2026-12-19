import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export type Cell = "X" | "O" | null
export type SearchMode = "minimax" | "alphabeta"

export type MmNode = {
  id: number
  parent: number | null
  move: number | null
  board: Cell[]
  depth: number
  maximizing: boolean
  score: number | null
  alpha: number
  beta: number
  pruned: boolean
  bestMove?: number
}

export type MinimaxState = {
  mode: SearchMode
  board: Cell[]
  nodes: MmNode[]
  current?: number
  visited: number
  pruned: number
  bestMove?: number
  result?: string
}

export const MINIMAX_PSEUDOCODE: PseudocodeLine[] = [
  L("minimax(board, maximizing, α, β):"),
  L("if terminal: return score(X win +, O win −, draw 0)", 1),
  L("if maximizing: best = −∞", 1),
  L("for each empty cell: score = minimax(child, …)", 2),
  L("α = max(α, score); prune if α ≥ β", 2),
  L("else minimizing: β = min(β, score); prune if α ≥ β", 1),
]

export const MINIMAX_PRESETS: Record<
  string,
  { label: string; board: Cell[] }
> = {
  mid: {
    label: "O to move, four empties",
    board: ["X", "O", "X", "O", "X", null, null, null, null],
  },
  win: {
    label: "X can win immediately",
    board: ["X", "X", null, "O", "O", null, null, null, null],
  },
  block: {
    label: "O to move and block",
    board: ["X", "X", null, "O", null, null, "X", null, "O"],
  },
}

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

export function winnerOf(board: Cell[]): Cell | "draw" | null {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c])
      return board[a]
  }
  return board.every((c) => c) ? "draw" : null
}

function empties(board: Cell[]): number[] {
  return board.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0)
}

export function* searchTicTacToe(
  start: Cell[],
  mode: SearchMode
): FrameGenerator<MinimaxState> {
  const nodes: MmNode[] = []
  let nextId = 0
  let visited = 0
  let pruned = 0
  const xToMove = start.filter(Boolean).length % 2 === 0
  const maximizingRoot = xToMove

  const snap = (extra: Partial<MinimaxState> = {}): MinimaxState => ({
    mode,
    board: extra.board ?? start,
    nodes: nodes.map((n) => ({ ...n, board: [...n.board] })),
    current: extra.current,
    visited,
    pruned,
    bestMove: extra.bestMove,
    result: extra.result,
  })

  yield {
    line: 0,
    note: `${mode === "alphabeta" ? "Alpha-beta" : "Minimax"} search, ${
      xToMove ? "X" : "O"
    } to move`,
    state: snap(),
  }

  function* search(
    board: Cell[],
    maximizing: boolean,
    alpha: number,
    beta: number,
    parent: number | null,
    move: number | null,
    depth: number
  ): Generator<
    { line?: number; note?: string; state: MinimaxState },
    number,
    undefined
  > {
    const id = nextId++
    const node: MmNode = {
      id,
      parent,
      move,
      board: [...board],
      depth,
      maximizing,
      score: null,
      alpha,
      beta,
      pruned: false,
    }
    nodes.push(node)
    visited++
    yield {
      line: 0,
      note: `Visit node ${id}${
        move === null ? " (root)" : ` after move ${move}`
      }`,
      state: snap({ board, current: id }),
    }

    const win = winnerOf(board)
    if (win) {
      const score = win === "X" ? 10 - depth : win === "O" ? depth - 10 : 0
      node.score = score
      yield {
        line: 1,
        note: `Terminal: ${win} → score ${score}`,
        state: snap({ board, current: id }),
      }
      return score
    }

    let best = maximizing ? -Infinity : Infinity
    let bestMove: number | undefined
    for (const cell of empties(board)) {
      const child = [...board]
      child[cell] = maximizing ? "X" : "O"
      const score = yield* search(
        child,
        !maximizing,
        alpha,
        beta,
        id,
        cell,
        depth + 1
      )
      if (maximizing) {
        if (score > best) {
          best = score
          bestMove = cell
        }
        alpha = Math.max(alpha, best)
      } else {
        if (score < best) {
          best = score
          bestMove = cell
        }
        beta = Math.min(beta, best)
      }
      node.alpha = alpha
      node.beta = beta
      node.bestMove = bestMove
      yield {
        line: maximizing ? 4 : 5,
        note: `Back at node ${id}: score ${score}, α=${alpha}, β=${beta}`,
        state: snap({ board, current: id }),
      }
      if (mode === "alphabeta" && alpha >= beta) {
        pruned++
        node.pruned = true
        yield {
          line: maximizing ? 4 : 5,
          note: `Prune remaining moves at node ${id} (α ≥ β)`,
          state: snap({ board, current: id }),
        }
        break
      }
    }
    node.score = best
    node.bestMove = bestMove
    return best
  }

  const score = yield* search(
    start,
    maximizingRoot,
    -Infinity,
    Infinity,
    null,
    null,
    0
  )
  const root = nodes[0]
  yield {
    line: 0,
    note: `Best move is cell ${root.bestMove} with score ${score}. Visited ${visited} nodes, pruned ${pruned}.`,
    state: snap({
      bestMove: root.bestMove,
      result: `Best move: cell ${root.bestMove} (score ${score})`,
    }),
  }
}
