import React, { useState, useCallback, useEffect, useRef } from "react"
import { useMarkComplete } from "common/hooks/useMarkComplete"
import { BinaryTree } from "./dataTypes"
import "./BinaryTreeVisualizer.module.scss"

type TreeNodeLike = {
  value: number
  left: TreeNodeLike | null
  right: TreeNodeLike | null
}

function parseTreeValue(raw: string): number | null {
  const value = Number.parseInt(raw, 10)
  return Number.isFinite(value) ? value : null
}

const BinaryTreeVisualizer = () => {
  const [tree, setTree] = useState(() => new BinaryTree())
  const [inputValue, setInputValue] = useState("")
  const [searchValue, setSearchValue] = useState("")
  const [foundNode, setFoundNode] = useState<TreeNodeLike | null>(null)
  const [error, setError] = useState("")
  const [searchMessage, setSearchMessage] = useState("")
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const markComplete = useMarkComplete("ds/BinaryTree")

  const renderTree = (
    ctx: CanvasRenderingContext2D,
    node: TreeNodeLike | null,
    x: number,
    y: number,
    dx: number,
    level: number
  ) => {
    if (!node) return

    const radius = 20
    const gap = 50
    const lineWidth = 2

    ctx.beginPath()
    ctx.arc(x, y, radius, 0, 2 * Math.PI)
    ctx.fillStyle =
      foundNode && foundNode.value === node.value ? "#ff7043" : "#8bc34a"
    ctx.fill()
    ctx.strokeStyle = "#4caf50"
    ctx.lineWidth = lineWidth
    ctx.stroke()
    ctx.fillStyle = "white"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "16px Arial"
    ctx.fillText(String(node.value), x, y)

    if (node.left) {
      const xLeft = x - dx / Math.pow(2, level)
      const yLeft = y + gap
      ctx.beginPath()
      ctx.moveTo(x, y + radius)
      ctx.lineTo(xLeft, yLeft - radius)
      ctx.lineWidth = lineWidth
      ctx.stroke()
      renderTree(ctx, node.left, xLeft, yLeft, dx / 2, level + 1)
    }

    if (node.right) {
      const xRight = x + dx / Math.pow(2, level)
      const yRight = y + gap
      ctx.beginPath()
      ctx.moveTo(x, y + radius)
      ctx.lineTo(xRight, yRight - radius)
      ctx.lineWidth = lineWidth
      ctx.stroke()
      renderTree(ctx, node.right, xRight, yRight, dx / 2, level + 1)
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    renderTree(ctx, tree.root, canvas.width / 2, 50, canvas.width / 2, 1)
  }, [tree, foundNode])

  const handleInsert = useCallback(() => {
    const value = parseTreeValue(inputValue)
    if (value === null) {
      setError("Enter a whole number to insert")
      return
    }
    setError("")
    setSearchMessage("")
    setTree((current) => {
      const next = current.clone()
      next.insert(value)
      return next
    })
    setInputValue("")
    markComplete()
  }, [inputValue, markComplete])

  const handleDelete = useCallback(() => {
    const value = parseTreeValue(inputValue)
    if (value === null) {
      setError("Enter a whole number to delete")
      return
    }
    setError("")
    setSearchMessage("")
    setTree((current) => {
      const next = current.clone()
      next.delete(value)
      return next
    })
    setInputValue("")
  }, [inputValue])

  const handleFind = useCallback(() => {
    const value = parseTreeValue(searchValue)
    if (value === null) {
      setError("Enter a whole number to search")
      setFoundNode(null)
      return
    }
    setError("")
    const node = tree.find(value)
    setFoundNode(node)
    setSearchMessage(node ? `Found ${value}` : `${value} is not in the tree`)
  }, [tree, searchValue])

  return (
    <div className="binary-tree-visualizer">
      <h4>Binary Tree Visualizer</h4>
      <div className="input-container">
        <input
          type="number"
          placeholder="Value"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleInsert()}
        />
        <button onClick={handleInsert}>Insert</button>
        <button onClick={handleDelete}>Delete</button>
      </div>
      <div className="input-container">
        <input
          type="number"
          placeholder="Search Value"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleFind()}
        />
        <button onClick={handleFind}>Find</button>
      </div>
      {error && (
        <p className="binary-tree-error" role="alert">
          {error}
        </p>
      )}
      {searchMessage && (
        <p className="binary-tree-status" role="status">
          {searchMessage}
        </p>
      )}
      <canvas ref={canvasRef} width={800} height={600}></canvas>
    </div>
  )
}

export default BinaryTreeVisualizer
