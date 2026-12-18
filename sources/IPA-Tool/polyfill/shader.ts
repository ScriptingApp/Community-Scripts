import type { Color, CommonViewProps, Size } from "scripting"

export type ShaderValue = CommonViewProps extends { colorEffect?: { shader: infer Value } } ? Value : unknown
type ShaderArgument = typeof globalThis extends {
  Shader: { Argument: { float(value: number): infer Argument } }
} ? Argument : unknown

type ShaderRuntime = {
  Shader?: { Argument?: {
    readonly boundingRect: ShaderArgument
    float(value: number): ShaderArgument
    color(value: Color): ShaderArgument
  } }
  ShaderLibrary?: {
    getCapabilities(): Promise<{ projectLibraries: boolean }>
    load(path: string): Promise<{ shader(name: string, args: readonly ShaderArgument[]): ShaderValue }>
  }
}

export const loadProjectShaders = async (path: string) => {
  const runtime: typeof globalThis & ShaderRuntime = globalThis
  const factory = runtime.ShaderLibrary
  const argument = runtime.Shader?.Argument
  if (typeof factory?.getCapabilities !== "function" || typeof factory.load !== "function"
    || argument?.boundingRect === undefined || typeof argument.float !== "function" || typeof argument.color !== "function") return null
  if (!(await factory.getCapabilities()).projectLibraries) return null
  return { library: await factory.load(path), argument }
}

export type ProjectShaders = NonNullable<Awaited<ReturnType<typeof loadProjectShaders>>>

export const shaderColorEffect = (shader: ShaderValue) => ({ colorEffect: { shader } })
export const shaderLayerEffect = (shader: ShaderValue, maxSampleOffset: Size) => ({
  layerEffect: { shader, maxSampleOffset },
})
