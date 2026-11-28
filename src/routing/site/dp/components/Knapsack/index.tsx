import React from "react"
import DPVisualizer, { validators, toNumbers } from "../../shared/DPVisualizer"
import type { DPConfig } from "../../shared/DPVisualizer"
import { knapsack } from "common/algorithms/dp"

const config: DPConfig = {
  id: "knapsack",
  topicId: "dp/Knapsack",
  fields: [
    {
      key: "w",
      label: "Weights",
      defaultValue: "1,3,4,5",
      validate: validators.numbers({ min: 1, max: 20, maxLen: 8 }),
    },
    {
      key: "v",
      label: "Values",
      defaultValue: "1,4,5,7",
      validate: validators.numbers({ min: 0, max: 999, maxLen: 8 }),
    },
    {
      key: "cap",
      label: "Capacity",
      defaultValue: "7",
      validate: validators.int(1, 20),
    },
  ],
  build: (v) => knapsack(toNumbers(v.w), toNumbers(v.v), Number(v.cap)),
  examples: [
    { label: "Greedy trap", values: { w: "5,4,3", v: "10,7,7", cap: "7" } },
  ],
}

const KnapsackPage = () => <DPVisualizer config={config} />
export default KnapsackPage
