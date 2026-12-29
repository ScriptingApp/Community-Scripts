import { Button, ScrollView, Text, VStack, type CommonViewProps } from "scripting"

const accountRowHeight = 44
const accountPickerPadding = 6

export const downloadAccountPopover = (accounts: string[], presented: boolean, onChanged: (value: boolean) => void,
  onSelect: (owner: string) => Promise<void>): NonNullable<CommonViewProps["popover"]> => ({
  isPresented: presented,
  onChanged,
  arrowEdge: "top",
  presentationCompactAdaptation: "popover",
  content: (
    <ScrollView axes="vertical" scrollBounceBehavior="basedOnSize"
      frame={{ width: 276, height: Math.min(accounts.length, 5) * accountRowHeight + accountPickerPadding * 2 }}>
      <VStack alignment="leading" spacing={0} padding={{ vertical: accountPickerPadding }}>
        {accounts.map(owner => (
          <Button key={owner} buttonStyle="plain" action={() => {
            onChanged(false)
            return onSelect(owner)
          }}>
            <Text font="subheadline" lineLimit={1} truncationMode="middle" padding={{ horizontal: 16 }}
              frame={{ minHeight: accountRowHeight, maxWidth: "infinity", alignment: "leading" }} contentShape="rect">{owner}</Text>
          </Button>
        ))}
      </VStack>
    </ScrollView>
  ),
})
