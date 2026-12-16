import { NavigationStack, Rectangle, VStack, ZStack, modifiers, useState, type CommonViewProps } from "scripting";
import { PageBackground } from "../../components/EditableGlassListPipeline";
import AppVersionList, { type AppVersionListProps } from "../../components/AppVersionList";
import { onSearchShowToast } from "./store/toast";
import { useLoginToast } from "../../hooks";
import SearchResultsList from "./components/SearchResultsList";
import SearchHomeCard, { SearchHeader } from "./components/SearchHomeCard";
import { useSearchApps } from "./hooks/useSearchApps";
import { useSearchHistory } from "./hooks/useSearchHistory";
import { tr, type AppLanguage } from "../../localization"

const maskOverflow = { top: 200, bottom: 110 };
const searchResultsMask = () => modifiers()
  .padding(maskOverflow)
  .mask(
    <VStack spacing={0}>
      <Rectangle frame={{ height: maskOverflow.top }} fill={{
        startPoint: "top", endPoint: "bottom",
        stops: [
          { color: "clear", location: 0 },
          { color: "rgba(255,255,255,0.42)", location: 0.72 },
          { color: "white", location: 1 },
        ],
      }} />
      <Rectangle fill="white" />
    </VStack>,
  )
  .padding({ top: -maskOverflow.top, bottom: -maskOverflow.bottom });

export default function SearchNextView({ usesTabSearch, usesDesktopSearch }: {
  language?: AppLanguage;
  usesTabSearch: boolean;
  usesDesktopSearch?: boolean;
}) {
  const search = useSearchApps();
  const history = useSearchHistory(search.submittedQuery);
  const { toastConfig, showToast } = useLoginToast();
  const [desktopVisible, setDesktopVisible] = useState(true);
  const [versionHistory, setVersionHistory] = useState<AppVersionListProps | null>(null);
  const closeVersionHistory = () => setVersionHistory(null);
  const showContent = !usesDesktopSearch || desktopVisible;

  onSearchShowToast.run = showToast;

  const lifecycle = usesDesktopSearch ? {
    onAppear: () => setDesktopVisible(true),
    onDisappear: () => setDesktopVisible(false),
  } : undefined;

  const searchModifiers: Pick<CommonViewProps, "searchable" | "onSubmit"> = {
    searchable: {
      value: search.query,
      onChanged: value => {
        if (value || (!usesDesktopSearch && !search.isSearchPresented)) {
          search.setQuery(value);
          return;
        }
        void withAnimation(Animation.smooth({ duration: 0.32 }), () => {
          search.clearResults();
          search.setQuery(value);
        });
      },
      prompt: tr("搜索 App 名称或 ID"),
      placement: usesDesktopSearch ? "navigationBarDrawerAlwaysDisplay" : undefined,
      presented: usesDesktopSearch ? undefined : {
        value: search.isSearchPresented,
        onChanged: search.handleSearchPresentedChange,
      },
    },
    onSubmit: { triggers: "search", action: () => { void search.runSearch(); } },
  };

  const submitHistory = (query: string) => {
    search.replayHistory(query);
    Keyboard.hide();
  };

  const header = <SearchHeader search={search} />;
  const results = (
    <SearchResultsList
      items={search.resultItems}
      presented={search.hasSearchContent}
      onOpenHistory={setVersionHistory}
      listProps={{
        scrollDisabled: !search.hasSearchContent,
        contentMargins: { edges: "top", insets: 0, placement: "scrollContent" },
        toolbarVisibility: usesTabSearch ? { visibility: "hidden", bars: ["navigationBar"] } : undefined,
        scrollEdgeEffectStyle: usesTabSearch ? { edges: "top", style: "soft" } : undefined,
        toast: toastConfig,
        ...(!usesTabSearch ? searchModifiers : undefined),
      }}
    />
  );
  const content = (
    <VStack spacing={0} frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "top" }}
      background={showContent ? <PageBackground /> : undefined} {...lifecycle}
      sheet={versionHistory ? {
        isPresented: true,
        onChanged: presented => { if (!presented) closeVersionHistory(); },
        content: <AppVersionList {...versionHistory} onClose={closeVersionHistory}
          presentationDragIndicator="visible" presentationDetents={[700]} />,
      } : undefined}>
      {showContent && !usesTabSearch ? header : null}
      {showContent ? (
        <ZStack alignment="topLeading" frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
          safeAreaBar={usesTabSearch ? { edge: "top", spacing: 0, content: header } : undefined}>
          {usesTabSearch ? <VStack spacing={0} modifiers={searchResultsMask()}>{results}</VStack> : results}
          <SearchHomeCard history={history} historyHidden={search.hasSearchContent} onSelectHistory={submitHistory} />
        </ZStack>
      ) : null}
    </VStack>
  );
  return (
    <NavigationStack {...(usesTabSearch ? searchModifiers : undefined)}>
      {content}
    </NavigationStack>
  );
}
