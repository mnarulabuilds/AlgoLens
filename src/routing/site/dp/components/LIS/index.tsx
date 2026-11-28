import React from "react"
import DPVisualizer, { validators, toNumbers } from "../../shared/DPVisualizer"
import type { DPConfig } from "../../shared/DPVisualizer"
import { lis } from "common/algorithms/dp"

const config: DPConfig = {
  id: "lis",
  topicId: "dp/LIS",
  fields: [
    {
      key: "arr",
      label: "Sequence",
      defaultValue: "10,9,2,5,3,7,101,18",
      validate: validators.numbers({ min: 0, max: 999, maxLen: 14 }),
    },
  ],
  build: (v) => lis(toNumbers(v.arr)),
  examples: [
    { label: "Stock prices", values: { arr: "3,1,4,1,5,9,2,6,5,3,5,8" } },
  ],
}

const LISPage = () => <DPVisualizer config={config} />
export default LISPage
