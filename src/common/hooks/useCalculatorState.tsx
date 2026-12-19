import { useState } from "react"
import { evaluate } from "mathjs"
import { formatCalculatorValue } from "common/helpers/calculatorFormat"

const useCalculatorState = () => {
  const [display, setDisplay] = useState("")

  const handleButtonClick = (label: string) => {
    if (label === "C") {
      setDisplay("")
    } else if (label === "=") {
      try {
        if (!display.trim()) {
          setDisplay("Error")
          return
        }
        setDisplay(formatCalculatorValue(evaluate(display)))
      } catch {
        setDisplay("Error")
      }
    } else {
      setDisplay(display + label)
    }
  }

  return {
    display,
    handleButtonClick,
  }
}

export default useCalculatorState
