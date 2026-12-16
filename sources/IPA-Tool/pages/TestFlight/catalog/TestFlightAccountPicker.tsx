import { Button, HStack, Image, ProgressView, ScrollView, Spacer, Text, VStack, useState } from "scripting"

const rowHeight = 44
const popoverPadding = 6
const signInIcon = "person.crop.circle.badge.plus"

export default function TestFlightAccountPicker({ accounts, signedOut, selection, progress, labels, onSelect }: {
  accounts: string[]
  signedOut: ReadonlySet<string>
  selection?: string
  progress?: string
  labels: {
    all: string
    signIn: string
    signInTitle: string
    picker: string
    needsSignIn: string
    signedOut: string
  }
  onSelect: (account?: string) => void | Promise<void>
}) {
  const [presented, setPresented] = useState(false)
  const needsSignIn = signedOut.size > 0
  const hasSession = accounts.length > signedOut.size
  const ordered: (string | undefined)[] = [
    ...(hasSession ? [undefined] : []),
    ...accounts.filter(account => signedOut.has(account)),
    ...accounts.filter(account => !signedOut.has(account)),
  ]
  const title = selection ?? (hasSession ? labels.all : labels.signInTitle)

  return (
    <Button action={() => setPresented(true)} disabled={!!progress}
      accessibilityLabel={hasSession ? labels.picker : labels.signInTitle}
      accessibilityValue={progress ?? title}
      accessibilityHint={hasSession && needsSignIn && !progress ? labels.needsSignIn : undefined}
      popover={{
        isPresented: presented && !progress,
        onChanged: setPresented,
        arrowEdge: "top",
        presentationCompactAdaptation: "popover",
        content: (
          <ScrollView scrollBounceBehavior="basedOnSize"
            frame={{ width: 278, height: Math.min(ordered.length, 5) * rowHeight + popoverPadding * 2 }}>
            <VStack alignment="leading" spacing={0} padding={{ vertical: popoverPadding }}>
              {ordered.map(account => {
                const requiresLogin = account !== undefined && signedOut.has(account)
                const selected = account === selection && !requiresLogin
                return (
                  <Button key={account ?? "all"} buttonStyle="plain"
                    accessibilityLabel={account ?? labels.all} accessibilityValue={requiresLogin ? labels.signedOut : undefined}
                    accessibilityHint={requiresLogin ? labels.signIn : undefined}
                    accessibilityAddTraits={selected ? "isSelected" : undefined}
                    action={() => {
                      setPresented(false)
                      return onSelect(account)
                    }}>
                    <HStack spacing={8} padding={{ horizontal: 12 }}
                      frame={{ minHeight: rowHeight, maxWidth: "infinity", alignment: "leading" }} contentShape="rect">
                      <Image systemName={selected ? "checkmark" : requiresLogin ? signInIcon : account ? "person.crop.circle" : "square.grid.2x2"}
                        font="footnote" frame={{ width: 18 }} foregroundStyle={selected ? "systemBlue" : "secondaryLabel"} accessibilityHidden />
                      <Text font="footnote" lineLimit={1} truncationMode="middle">{account ?? labels.all}</Text>
                      <Spacer minLength={0} />
                      {requiresLogin ? (
                        <HStack spacing={3} foregroundStyle="systemOrange" fixedSize={{ horizontal: true, vertical: false }} accessibilityHidden>
                          <Text font="caption">{labels.signIn}</Text>
                          <Image systemName="chevron.right" font="caption2" />
                        </HStack>
                      ) : null}
                    </HStack>
                  </Button>
                )
              })}
            </VStack>
          </ScrollView>
        ),
      }}>
      {progress
        ? <ProgressView progressViewStyle="circular" controlSize="small" accessibilityHidden />
        : <Image systemName={needsSignIn ? signInIcon : selection ? "person.crop.circle.fill" : "person.crop.circle"}
            foregroundStyle={needsSignIn ? "systemOrange" : selection ? "systemBlue" : undefined} accessibilityHidden />}
    </Button>
  )
}
