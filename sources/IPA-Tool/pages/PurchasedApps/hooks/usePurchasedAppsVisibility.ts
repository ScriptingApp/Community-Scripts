import { AbortController, useCallback, useEffect, useMemo, useRef } from "scripting";
import { apiGetLookupApp } from "../../../services/api";
import type {
  PurchasedAppCardFields,
  PurchasedAppItem,
  UpdatePurchasedApp,
} from "../model/types";

const VISIBILITY_DEBOUNCE_MS = 300;
const PRELOAD_PADDING = 10;

type VisibilityScope = {
  country: string;
  requests: Map<string, AbortController>;
  debounce?: ReturnType<typeof setTimeout>;
};

const expandVisibleIndexes = (indexes: number[], itemCount: number) => {
  const expanded = new Set<number>();
  for (const visible of indexes) {
    if (!Number.isInteger(visible) || visible < 0 || visible >= itemCount) continue;
    const first = Math.max(0, visible - PRELOAD_PADDING);
    const last = Math.min(itemCount - 1, visible + PRELOAD_PADDING);
    for (let index = first; index <= last; index += 1) expanded.add(index);
  }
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

const stopVisibilityRequests = (scope: VisibilityScope) => {
  clearTimeout(scope.debounce);
  scope.debounce = undefined;
  scope.requests.forEach(controller => controller.abort());
  scope.requests.clear();
};

/** 管理当前账号可视范围的请求，并把结果直接补入唯一源数据。 */
export const usePurchasedAppsVisibility = (
  items: PurchasedAppItem[],
  account: string,
  country: string,
  updateItem: UpdatePurchasedApp,
) => {
  const scope = useMemo<VisibilityScope>(() => ({ country, requests: new Map() }), [account, country]);
  const current = useRef({ scope, items, updateItem });
  current.current = { scope, items, updateItem };

  const onVisibilityChange = useCallback((indexes: number[]) => {
    if (current.current.scope !== scope || current.current.items !== items) return;
    if (!scope.country || !indexes.length) return stopVisibilityRequests(scope);
    clearTimeout(scope.debounce);

    scope.debounce = setTimeout(() => {
      scope.debounce = undefined;
      if (current.current.scope !== scope || current.current.items !== items) return;
      const visible = Array.from(expandVisibleIndexes(indexes, items.length), index => items[index]);
      const activeIds = new Set(visible.map(item => item.id));
      scope.requests.forEach((controller, appId) => {
        if (activeIds.has(appId)) return;
        controller.abort();
        scope.requests.delete(appId);
      });

      for (const item of visible) {
        if (item.icon !== undefined || scope.requests.has(item.id)) continue;
        const controller = new AbortController();
        scope.requests.set(item.id, controller);
        apiGetLookupApp(item.id, scope.country, controller.signal)
          .then(data => {
            if (controller.signal.aborted || current.current.scope !== scope) return;
            current.current.updateItem(item.id, cardFields(data));
          })
          .catch(() => {})
          .finally(() => {
            if (scope.requests.get(item.id) === controller) scope.requests.delete(item.id);
          });
      }
    }, VISIBILITY_DEBOUNCE_MS);
  }, [scope, items]);

  useEffect(() => {
    if (!items.length) stopVisibilityRequests(scope);
  }, [scope, items.length]);
  useEffect(() => () => stopVisibilityRequests(scope), [scope]);

  return { onVisibilityChange };
};
