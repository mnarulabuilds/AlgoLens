import React from "react"
import DPVisualizer, { validators, toNumbers } from "../../shared/DPVisualizer"
import type { DPConfig } from "../../shared/DPVisualizer"
import { coinChange } from "common/algorithms/dp"

const config: DPConfig = {
  id: "coinChange",
  topicId: "dp/CoinChange",
  fields: [
    {
      key: "coins",
      label: "Coins",
      defaultValue: "1,3,4",
      validate: validators.numbers({ min: 1, max: 50, maxLen: 6 }),
    },
    {
      key: "amount",
      label: "Amount",
      defaultValue: "6",
      validate: validators.int(1, 30),
    },
  ],
  build: (v) => coinChange(toNumbers(v.coins), Number(v.amount)),
  examples: [
    { label: "US coins", values: { coins: "1,5,10,25", amount: "30" } },
    { label: "Impossible", values: { coins: "4,6", amount: "7" } },
  ],
}

const CoinChangePage = () => <DPVisualizer config={config} />
export default CoinChangePage
