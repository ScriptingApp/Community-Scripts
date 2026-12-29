import { ZStack, type VirtualNode } from "scripting"

export function WaitingRotation({ children, transition }: { children: VirtualNode; transition?: Transition }) {
  return (
    <ZStack clockHandRotationEffect={1} transition={transition}>
      {children}
    </ZStack>
  )
}
