import { Text, List, HStack, Image, NavigationLink, Spacer } from "scripting";
import { sf_symbol } from "../util/const";
import { View as SearchView } from "./search";

export function View() {
  return <StackView />;
}

function StackView() {
  return (
    <List>
      {sf_symbol.map(({ label, icon, content }) => (
        <NavigationLink
          key={label}
          destination={
            <SearchView
              navigationTitle={label}
              navigationBarTitleDisplayMode={"inline"}
              sf_symbol={content}
            />
          }>
          <HStack>
            <Image systemName={icon} frame={{ width: 24 }} foregroundStyle={"accentColor"} />
            <Text>{label}</Text>
            <Spacer />
            <Text foregroundStyle={"secondaryLabel"}>{content.length}</Text>
          </HStack>
        </NavigationLink>
      ))}
    </List>
  );
}
