import React from "react"
import DPVisualizer, { validators } from "../../shared/DPVisualizer"
import type { DPConfig } from "../../shared/DPVisualizer"
import { lcs } from "common/algorithms/dp"

const config: DPConfig = {
  id: "lcs",
  topicId: "dp/LCS",
  fields: [
    {
      key: "a",
      label: "String A",
      defaultValue: "ABCBDAB",
      validate: validators.word(),
    },
    {
      key: "b",
      label: "String B",
      defaultValue: "BDCABA",
      validate: validators.word(),
    },
  ],
  build: (v) => lcs(v.a, v.b),
  examples: [
    { label: "DNA", values: { a: "AGGTAB", b: "GXTXAYB" } },
    { label: "Words", values: { a: "HUMAN", b: "CHIMPANZEE" } },
  ],
}

const LCSPage = () => <DPVisualizer config={config} />
export default LCSPage
