import { AbortController, useCallback, useEffect, useRef } from "scripting";
import { apiGetLookupApp } from "../../../services/api";
import type {
  PurchasedAppCardFields,
  PurchasedAppItem,
  UpdatePurchasedApp,
} from "../model/types";

const VISIBILITY_DEBOUNCE_MS = 300;
const PRELOAD_PADDING = 10;

const expandVisibleIndexes = (indexes: number[], itemCount: number) => {
  if (!indexes.length || itemCount === 0) return new Set<number>();

  const first = Math.max(0, Math.min(...indexes) - PRELOAD_PADDING);
  const last = Math.min(itemCount - 1, Math.max(...indexes) + PRELOAD_PADDING);
  const expanded = new Set<number>();
  for (let index = first; index <= last; index += 1) expanded.add(index);
  return expanded;
};

const cardFields = (data: PurchasedAppCardFields) => {
  const fields: Partial<PurchasedAppCardFields> = {};
  const keys: (keyof PurchasedAppCardFields)[] = [
    "name",
    "icon",
    "category",
    "version",
    "size",
    "price",
    "averageUserRating",
    "userRatingCount",
    "externalVersionId",
  ];

  keys.forEach(key => {
    Object.assign(fields, { [key]: data[key] });
  });
  return fields;
};

/** 管理扩展可视范围内的请求，并把结果直接补入唯一源数据。 */
export function usePurchasedAppsVisibility(
  items: PurchasedAppItem[],
  country: string,
  updateItem: UpdatePurchasedApp,
) {
  const itemsRef = useRef(items);
  const countryRef = useRef(country);
  const updateItemRef = useRef(updateItem);
  const visibleIndexesRef = useRef<number[]>([]);
  const requestsRef = useRef(new Map<string, AbortController>());
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  itemsRef.current = items;
  countryRef.current = country;
  updateItemRef.current = updateItem;

  const requestKey = (appId: string) => `${countryRef.current}:${appId}`;

  const start = (index: number) => {
    const item = itemsRef.current[index];
    const requestCountry = countryRef.current;
    if (!item || !requestCountry || item.icon !== undefined) return;

    const appId = item.id;
    const key = `${requestCountry}:${appId}`;
    if (requestsRef.current.has(key)) return;

    const controller = new AbortController();
    requestsRef.current.set(key, controller);
    apiGetLookupApp(appId, requestCountry, controller.signal)
      .then(data => {
        if (controller.signal.aborted || countryRef.current !== requestCountry) return;
        updateItemRef.current(appId, cardFields(data));
      })
      .catch(error => {
        if (error instanceof Error && error.name === "AbortError") return;
      })
      .finally(() => {
        if (requestsRef.current.get(key) === controller) {
          requestsRef.current.delete(key);
        }
      });
  };

  const cancelOutside = (indexes: Set<number>) => {
    const activeKeys = new Set(
      Array.from(indexes, index => itemsRef.current[index])
        .filter((item): item is PurchasedAppItem => !!item)
        .map(item => requestKey(item.id)),
    );

    requestsRef.current.forEach((controller, key) => {
      if (activeKeys.has(key)) return;
      controller.abort();
      requestsRef.current.delete(key);
    });
  };

  const onVisibilityChange = useCallback((ids: string[] | number[]) => {
    if (!ids.length) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = null;
      visibleIndexesRef.current = [];
      requestsRef.current.forEach(controller => controller.abort());
      requestsRef.current.clear();
      return;
    }

    const indexes = ids.map(Number);
    visibleIndexesRef.current = indexes;
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      const next = expandVisibleIndexes(
        visibleIndexesRef.current,
        itemsRef.current.length
      );
      cancelOutside(next);
      next.forEach(start);
      debounceRef.current = null;
    }, VISIBILITY_DEBOUNCE_MS);
  }, []);

  useEffect(() => {
    if (items.length) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    visibleIndexesRef.current = [];
    requestsRef.current.forEach(controller => controller.abort());
    requestsRef.current.clear();
  }, [items.length]);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      requestsRef.current.forEach(controller => controller.abort());
      requestsRef.current.clear();
    },
    []
  );

  return { onVisibilityChange };
}
