import React, { useMemo } from "react"
import { FrameVisualizer, PresetSelect, recordFrames } from "common/player"
import { useVisualizerParams } from "common/hooks/useVisualizerParams"
import { GRAPH_ALGOS, GRAPH_PRESETS } from "common/algorithms/graphs"
import type { GraphAlgoId } from "common/algorithms/graphs"
import GraphView, { GraphLegend } from "./GraphView"

const NO_DEFAULTS: Record<string, string> = {}

const GraphAlgoPage = ({
  algoId,
  topicId,
}: {
  algoId: GraphAlgoId
  topicId: string
}) => {
  const algo = GRAPH_ALGOS[algoId]
  const [params, setParams] = useVisualizerParams(NO_DEFAULTS)
  const presets = algo.presets as readonly string[]
  const preset = presets.includes(params.graph ?? "")
    ? (params.graph as string)
    : presets[0]
  const frames = useMemo(
    () => recordFrames(algo.run(GRAPH_PRESETS[preset].graph)),
    [algo, preset]
  )
  return (
    <FrameVisualizer
      topicId={topicId}
      frames={frames}
      info={algo}
      pseudocode={[...algo.pseudocode]}
      inputs={
        <PresetSelect
          id="graph-preset"
          label="Graph"
          value={preset}
          options={presets.map((p) => ({
            value: p,
            label: GRAPH_PRESETS[p].label,
          }))}
          onChange={(v) => setParams({ graph: v, step: null })}
        />
      }
      aside={() => <GraphLegend />}
      render={(state) => <GraphView state={state} />}
    />
  )
}

export default GraphAlgoPage
