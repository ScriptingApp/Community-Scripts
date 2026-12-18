import {
  LazyVStack,
  ScrollView,
  HStack,
  Section,
  ScrollViewReader,
  useEffect,
  useRef,
  type CommonViewProps,
  type FunctionComponent,
  type ScrollPhase,
  type ScrollViewProxy,
  type ScrollViewProps,
  type VirtualNode,
} from "scripting";
import { AnimTextGlassBadge } from "../../../components/GlassBadge";
import { purchasedDateMenuAction } from "../model/purchasedDateMenuAction";
import { tr } from "../../../localization"

type PurchasedScrollViewProps = ScrollViewProps & CommonViewProps;
const PurchasedScrollView =
  ScrollView as unknown as FunctionComponent<PurchasedScrollViewProps>;

function PurchasedAppsSectionHeader({ count }: { count: number }) {
  return (
    <HStack
      spacing={8}
      padding={{ bottom: 8, horizontal: true }}
      alignment="firstTextBaseline"
      frame={{ maxWidth: "infinity", alignment: "leading" }}
    >
      <AnimTextGlassBadge font={12}>{tr("共 {0} 项", count)}</AnimTextGlassBadge>
    </HStack>
  );
}

type PurchasedAppsListProps = {
  cards: VirtualNode[];
  cardIndexes: ReadonlyMap<string, number>;
  dateTargetKeys: ReadonlyMap<string, string>;
  onVisibilityChange: (indexes: number[]) => void;
  onScrollPhaseChange: (previous: ScrollPhase, phase: ScrollPhase) => void;
  onRefresh: () => Promise<void>;
};

/** 渲染已购应用列表，并把系统可视索引交给列表 Hook 处理。 */
export default function PurchasedAppsList({
  cards,
  cardIndexes,
  dateTargetKeys,
  onVisibilityChange,
  onScrollPhaseChange,
  onRefresh,
}: PurchasedAppsListProps) {
  const scrollRef = useRef<ScrollViewProxy | null>(null);
  const dateTargetKeysRef = useRef(dateTargetKeys);
  dateTargetKeysRef.current = dateTargetKeys;

  useEffect(() => {
    const scrollTo = (appId: string) => {
      const key = dateTargetKeysRef.current.get(appId);
      if (!key) return;
      scrollRef.current?.scrollTo(key, "top");
    };

    purchasedDateMenuAction.addScroll(scrollTo);
    return () => purchasedDateMenuAction.removeScroll(scrollTo);
  }, [scrollRef]);

  return (
    <ScrollViewReader>
      {proxy => {
        scrollRef.current = proxy;
        return (
          <PurchasedScrollView
            scrollDismissesKeyboard="immediately"
            onScrollPhaseChange={onScrollPhaseChange}
            onScrollTargetVisibilityChange={{
              idType: "string",
              threshold: 0.5,
              onChanged: ids => {
                const indexes = ids
                  .map(id => cardIndexes.get(String(id)))
                  .filter(index => index !== undefined);
                setTimeout(() => {
                  onVisibilityChange(indexes);
                }, 0);

                const index = indexes[0];
                if (index !== undefined) {
                  purchasedDateMenuAction.publish(index);
                }
              },
            }}
            refreshable={onRefresh}
          >
            <Section
              header={cards.length ? <PurchasedAppsSectionHeader count={cards.length} /> : undefined}
            >
              <LazyVStack
                scrollTargetLayout
                swipeActionsContainer
                spacing={20}
                padding={{ horizontal: 15, vertical: 4 }}
              >
                {cards}
              </LazyVStack>
            </Section>
          </PurchasedScrollView>
        );
      }}
    </ScrollViewReader>
  );
}
