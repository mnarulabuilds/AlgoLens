import React from "react"

export type PixelSample = {
  r: number
  g: number
  b: number
  a: number
}

type DetailsPaneProps = {
  pixel: PixelSample | null
}

const DetailsPane = ({ pixel }: DetailsPaneProps) => {
  return (
    <div
      id="detailsPane"
      style={{
        position: "relative",
        top: "50%",
        margin: "auto",
        height: "100px",
        width: "200px",
        border: "1px solid #bbb",
      }}
    >
      {pixel ? (
        <>
          <div>R: {pixel.r}</div>
          <div>G: {pixel.g}</div>
          <div>B: {pixel.b}</div>
          <div>A: {pixel.a}</div>
        </>
      ) : null}
    </div>
  )
}

export default DetailsPane
