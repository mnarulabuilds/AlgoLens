import React from "react"
import DPVisualizer, { validators } from "../../shared/DPVisualizer"
import type { DPConfig } from "../../shared/DPVisualizer"
import { editDistance } from "common/algorithms/dp"

const config: DPConfig = {
  id: "editDistance",
  topicId: "dp/EditDistance",
  fields: [
    {
      key: "a",
      label: "From",
      defaultValue: "kitten",
      validate: validators.word(),
    },
    {
      key: "b",
      label: "To",
      defaultValue: "sitting",
      validate: validators.word(),
    },
  ],
  build: (v) => editDistance(v.a, v.b),
  examples: [
    { label: "Typo", values: { a: "recieve", b: "receive" } },
    { label: "sunday → saturday", values: { a: "sunday", b: "saturday" } },
  ],
}

const EditDistancePage = () => <DPVisualizer config={config} />
export default EditDistancePage
