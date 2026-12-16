import { Rectangle, RoundedRectangle, TimelineCanvas, ZStack, useColorScheme, useEffect, useMemo, useState } from "scripting"
import { makeTestFlightIconBeamDraw, testFlightIconOrbitDuration } from "./TestFlightIconBeam"
import { makeTestFlightIconBeamColors, testFlightSweepColors } from "./TestFlightIconBeamColor"
import { useLightLibrary } from "../../../../shaders/useLightLibrary"

function TestFlightShaderOrbit({ size, radius, extent, tint, library }: {
  size: number
  radius: number
  extent: number
  tint: typeof testFlightSweepColors[keyof typeof testFlightSweepColors]
  library: ShaderLibrary
}) {
  const [rotating, setRotating] = useState(false)
  const animation = useMemo(() => Animation.linear(testFlightIconOrbitDuration).repeatForever(false), [])
  useEffect(() => {
    const start = setTimeout(() => setRotating(true), 48)
    return () => clearTimeout(start)
  }, [])
  const shaders = useMemo(() => ({
    phase: library.shader("testFlightOrbitPhase", [Shader.Argument.boundingRect]),
    rim: library.shader("testFlightIconRim", [
      Shader.Argument.boundingRect, Shader.Argument.float(size), Shader.Argument.float(radius), Shader.Argument.color(tint),
    ]),
  }), [library, size, radius, tint])
  const frame = { width: extent, height: extent }
  return (
    <ZStack
      frame={frame}
      layerEffect={{ shader: shaders.rim, maxSampleOffset: frame }}
    >
      <ZStack
        rotationEffect={rotating ? 360 : 0}
        animation={{ animation, value: rotating }}
      >
        <Rectangle fill="white" frame={frame} colorEffect={{ shader: shaders.phase }} />
      </ZStack>
    </ZStack>
  )
}

export function TestFlightIconEdgeLight({ size, radius }: { size: number; radius: number }) {
  const dark = useColorScheme() === "dark"
  const library = useLightLibrary()
  const draw = useMemo(() => makeTestFlightIconBeamDraw(size, radius, makeTestFlightIconBeamColors(dark)), [size, radius, dark])
  const extent = size + 24
  const glowFrame = { width: extent, height: extent }
  const edgeFrame = { width: size, height: size }
  return (
    <ZStack
      frame={glowFrame}
      allowsHitTesting={false}
      accessibilityHidden
      mask={
        <ZStack frame={glowFrame}>
          <RoundedRectangle
            cornerRadius={radius}
            style="continuous"
            stroke={{
              shapeStyle: { light: "rgba(255,255,255,0.72)", dark: "rgba(255,255,255,0.86)" },
              strokeStyle: { lineWidth: size * 0.087 },
            }}
            frame={edgeFrame}
            blur={{ radius: size * 0.042, opaque: false }}
          />
          <RoundedRectangle
            cornerRadius={radius}
            style="continuous"
            stroke={{ shapeStyle: "white", strokeStyle: { lineWidth: size * 0.028 } }}
            frame={edgeFrame}
          />
        </ZStack>
      }
    >
      {library ? <TestFlightShaderOrbit size={size} radius={radius} extent={extent} library={library}
        tint={dark ? testFlightSweepColors.dark : testFlightSweepColors.light} />
        : library === null ? <TimelineCanvas draw={draw} frame={glowFrame} opaque={false} /> : null}
    </ZStack>
  )
}
