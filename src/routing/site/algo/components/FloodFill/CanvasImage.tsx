import React, { useCallback, useRef } from "react"
import type { PixelSample } from "./DetailsPane"

interface CanvasImageProps {
  fill: string
  onPixelSample?: (pixel: PixelSample) => void
}

const CanvasImage = ({ fill, onPixelSample }: CanvasImageProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const captureMousePixel = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const image = canvasRef.current
      if (!image || !onPixelSample) return
      const ctx = image.getContext("2d")
      if (!ctx) return
      const imageData = ctx.getImageData(
        event.nativeEvent.offsetX,
        event.nativeEvent.offsetY,
        1,
        1
      )
      const pixelData = imageData.data
      onPixelSample({
        r: pixelData[0],
        g: pixelData[1],
        b: pixelData[2],
        a: pixelData[3],
      })
    },
    [onPixelSample]
  )

  const hexToRgb = useCallback((hex: string): number[] => {
    return (
      hex
        .replace(
          /^#?([a-f\d])([a-f\d])([a-f\d])$/i,
          (m, r, g, b) => "#" + r + r + g + g + b + b
        )
        .substring(1)
        .match(/.{2}/g)
        ?.map((x) => parseInt(x, 16)) ?? [0, 0, 0]
    )
  }, [])

  const fillPixel = useCallback(
    (
      fillColor: string,
      xPos: number,
      yPos: number,
      firstRgb: Uint8ClampedArray,
      image: HTMLCanvasElement
    ) => {
      if (xPos < 0 || xPos >= image.width || yPos < 0 || yPos >= image.height) {
        return
      }

      const ctx = image.getContext("2d")
      if (!ctx) return
      const imageData = ctx.getImageData(xPos, yPos, 1, 1)
      const pixelData = imageData.data

      if (
        pixelData[0] !== firstRgb[0] ||
        pixelData[1] !== firstRgb[1] ||
        pixelData[2] !== firstRgb[2]
      ) {
        return
      }

      const rgb = hexToRgb(fillColor)
      const newImageData = ctx.createImageData(1, 1)
      const newPixelData = newImageData.data
      newPixelData[0] = rgb[0]
      newPixelData[1] = rgb[1]
      newPixelData[2] = rgb[2]
      newPixelData[3] = 255

      ctx.putImageData(newImageData, xPos, yPos)

      setTimeout(
        () => fillPixel(fillColor, xPos + 1, yPos, firstRgb, image),
        20
      )
      setTimeout(
        () => fillPixel(fillColor, xPos + 1, yPos - 1, firstRgb, image),
        20
      )
      setTimeout(
        () => fillPixel(fillColor, xPos + 1, yPos + 1, firstRgb, image),
        20
      )
      setTimeout(
        () => fillPixel(fillColor, xPos, yPos + 1, firstRgb, image),
        20
      )
      setTimeout(
        () => fillPixel(fillColor, xPos, yPos - 1, firstRgb, image),
        20
      )
      setTimeout(
        () => fillPixel(fillColor, xPos - 1, yPos, firstRgb, image),
        20
      )
      setTimeout(
        () => fillPixel(fillColor, xPos - 1, yPos - 1, firstRgb, image),
        20
      )
      setTimeout(
        () => fillPixel(fillColor, xPos - 1, yPos + 1, firstRgb, image),
        20
      )
    },
    [hexToRgb]
  )

  const handleCanvasClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const xPos = event.nativeEvent.offsetX
      const yPos = event.nativeEvent.offsetY

      const image = canvasRef.current
      if (!image) return
      const ctx = image.getContext("2d")
      if (!ctx) return
      const imageData = ctx.getImageData(xPos, yPos, 1, 1)
      const originalRgb = imageData.data

      fillPixel(fill, xPos, yPos, originalRgb, image)
    },
    [fill, fillPixel]
  )

  return (
    <canvas
      ref={canvasRef}
      id="cusImage"
      width="360"
      height="360"
      style={{
        cursor: "crosshair",
        margin: "5% auto",
        border: "1px solid #bbb",
      }}
      onMouseMove={captureMousePixel}
      onClick={handleCanvasClick}
    ></canvas>
  )
}

export default CanvasImage
