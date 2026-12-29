import { AbortController, useEffect, useRef, useState } from "scripting";
import { apiSearch } from "../../../services/api";
import { useAuth } from "../../../hooks/useAuth";
import { PLATFORM, DEFAULT_STORE_REGION, type Store } from "../../../constants/Platform";
import type { SearchEntity } from "../../../types/appStore";
import { storeIdToCode } from "../../../utils/countries";
import {
  createErrorResult,
  DEFAULT_SEARCH_COUNT,
  DEFAULT_SEARCH_ENTITY,
  isTvSearchEntity,
  parseSearchQuery,
  MAX_SKELETON_COUNT,
} from "../model/searchModel";
import { createSearchResultItems, presentSearchCards } from "../model/searchCards";

export const useSearchApps = () => {
  const { authState } = useAuth();
  const [query, setQueryState] = useState("");
  const latestQuery = useRef(query);
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [storeRegion, setStoreRegion] = useState(() => storeIdToCode(authState.storeFront) ?? DEFAULT_STORE_REGION);
  const [searchCount, setSearchCount] = useState(DEFAULT_SEARCH_COUNT);
  const [searchEntity, setSearchEntity] = useState<SearchEntity>(DEFAULT_SEARCH_ENTITY);
  const [hasSearchContent, setHasSearchContent] = useState(false);
  const [isSearchPresented, setIsSearchPresented] = useState(false);
  const [resultItems] = useState(createSearchResultItems);
  const searchSequence = useRef(0);
  const pendingClear = useRef<object | null>(null);
  const activeSearch = useRef<{ controller: AbortController; key: string } | null>(null);
  const replayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setQuery = (value: string) => {
    latestQuery.current = value;
    setQueryState(value);
  };

  const cancelReplay = () => {
    if (replayTimer.current === null) return;
    clearTimeout(replayTimer.current);
    replayTimer.current = null;
  };

  const cancelSearch = () => {
    cancelReplay();
    activeSearch.current?.controller.abort();
    activeSearch.current = null;
  };

  const clearResults = () => {
    cancelSearch();
    setSubmittedQuery("");
    if (pendingClear.current) return;
    const clear = {};
    pendingClear.current = clear;
    void withAnimation(Animation.smooth({ duration: 0.28 }), "removed", () => {
      setHasSearchContent(false);
    }).then(() => {
      if (pendingClear.current !== clear) return;
      pendingClear.current = null;
      resultItems.setValue([]);
    });
  };

  const handleSearchPresentedChange = (presented: boolean) => {
    withAnimation(() => {
      setIsSearchPresented(presented);
      if (!presented) {
        setQuery("");
        clearResults();
      }
    })
  };

  const runSearch = async (rawQuery = latestQuery.current) => {
    cancelReplay();
    const nextQuery = rawQuery.trim();
    if (!nextQuery || searchCount === 0) {
      clearResults();
      return;
    }
    const requestKey = JSON.stringify([nextQuery, searchEntity, storeRegion, searchCount, authState.account]);
    if (activeSearch.current?.key === requestKey) return;
    const parsedQuery = parseSearchQuery(nextQuery);
    cancelSearch();
    const controller = new AbortController();
    activeSearch.current = { controller, key: requestKey };
    pendingClear.current = null;
    const token = ++searchSequence.current;
    const store: Store = { platform: isTvSearchEntity(searchEntity) ? PLATFORM.TV : PLATFORM.IOS, country: storeRegion };
    setSubmittedQuery(nextQuery);
    setHasSearchContent(true);

    const isCurrent = () => !controller.signal.aborted;
    const results = apiSearch(parsedQuery, {
      store,
      entity: searchEntity,
      limit: searchCount,
      signal: controller.signal,
    }).then(apps => apps.length ? apps : createErrorResult("请检查搜索内容是否正确"))
      .catch(error => controller.signal.aborted ? [] : createErrorResult(error));

    try {
      const hasResults = await presentSearchCards({
        token,
        store,
        requestedVersion: parsedQuery.type === "appId + versionId" ? parsedQuery.versionId : undefined,
        count: parsedQuery.type === "keyword" ? Math.min(searchCount, MAX_SKELETON_COUNT) : 1,
        results,
        isCurrent,
        showCards: cards => withAnimation(() => {
          if (isCurrent()) resultItems.setValue(cards);
        }),
      });
      if (isCurrent() && !hasResults) setHasSearchContent(false);
    } finally {
      if (activeSearch.current?.controller === controller) activeSearch.current = null;
    }
  };

  const replayHistory = (value: string) => {
    cancelReplay();
    setQuery(value);
    replayTimer.current = setTimeout(() => {
      replayTimer.current = null;
      void runSearch(value);
    }, 0);
  };

  useEffect(() => () => {
    pendingClear.current = null;
    cancelSearch();
  }, []);

  useEffect(() => {
    const country = storeIdToCode(authState.storeFront);
    if (country) setStoreRegion(country);
  }, [authState.storeFront]);

  return {
    query,
    setQuery,
    submittedQuery,
    storeRegion,
    setStoreRegion,
    searchCount,
    setSearchCount,
    searchEntity,
    setSearchEntity,
    hasSearchContent,
    isSearchPresented,
    handleSearchPresentedChange,
    resultItems,
    runSearch,
    replayHistory,
    clearResults,
  };
};
