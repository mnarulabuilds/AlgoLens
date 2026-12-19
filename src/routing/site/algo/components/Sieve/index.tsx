import React, { lazy, useCallback, useState, Suspense, useEffect } from "react"
import { Alert, Row, Col } from "common/components/Ui"
import Range from "./Range"
import HorizontalVirtualList from "common/components/HorizontalVirtualList"
import useWindowDimensions from "common/helpers/dimensions"

const LazyElement = lazy(() => import("common/components/Element"))

const Sieve = () => {
  const [alert, setAlert] = useState(null)
  const [start, setStart] = useState(0)
  const [end, setEnd] = useState(-1)

  const handleRangeSubmit = useCallback((start, end) => {
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      setAlert({
        text: "Enter whole numbers for the start and end of the range",
        type: "danger",
      })
      return
    }
    if (start > end) {
      setAlert({
        text: "Start of range must be less than or equal to the end",
        type: "danger",
      })
      return
    }
    setStart(start)
    setEnd(end)
  }, [])

  const sieve = useCallback((start, end) => {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
      return []
    }
    if (end - start >= 1000000 || end > 100000000) {
      setAlert({
        text: "Range is too big and not supported yet",
        type: "danger",
      })
      return []
    }
    const isPrime = Array(end - start + 1).fill(true)

    if (start <= 1) {
      for (let i = 0; i <= Math.min(end, 1) - start; i++) {
        isPrime[i] = false
      }
    }

    for (let p = 2; p * p <= end; p++) {
      const startIdx = Math.max(p * p, Math.ceil(start / p) * p)
      if (startIdx > end) continue

      for (let multiple = startIdx; multiple <= end; multiple += p) {
        isPrime[multiple - start] = false
      }
    }

    setAlert({
      text: "The prime ones are highlighted in green",
      type: "success",
    })
    return isPrime
  }, [])

  return (
    <>
      {alert && (
        <Alert
          color={alert.type}
          isOpen={!!alert.text}
          toggle={() => setAlert(null)}
        >
          {alert.text}
        </Alert>
      )}
      <div className="container">
        <Row className="text-center">
          <Col xs={12}>
            <Range handleRangeSubmit={handleRangeSubmit} />
          </Col>
        </Row>
        <Row className="mt-4 mb-4 text-center">
          <Suspense fallback={<div>Loading...</div>}>
            <LazyList start={start} end={end} sieve={sieve} />
          </Suspense>
        </Row>
      </div>
    </>
  )
}

const LazyList = ({ start, end, sieve }) => {
  const { width: innerWidth } = useWindowDimensions()

  const [numbers, setNumbers] = useState([])
  const [isPrime, setIsPrime] = useState([])

  useEffect(() => {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
      setNumbers([])
      setIsPrime([])
      return
    }
    setNumbers(
      Array.from({ length: end - start + 1 }).map((_, index) => index + start)
    )
    setIsPrime(sieve(start, end))
  }, [start, end, sieve])

  return (
    <HorizontalVirtualList
      height={120}
      itemCount={numbers.length}
      itemSize={200}
      width={innerWidth || 800}
      renderItem={(index) => (
        <Col xs={12}>
          <LazyElement
            highlight={isPrime[index]}
            data={{ value: numbers[index], index }}
            type="array"
          />
        </Col>
      )}
    />
  )
}

export default Sieve
