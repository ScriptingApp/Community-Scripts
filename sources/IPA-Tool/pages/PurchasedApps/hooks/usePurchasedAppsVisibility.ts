import { AbortController, useCallback, useEffect, useMemo, useRef } from "scripting";
import { apiGetLookupApp, apiReadAppCardDetails } from "../../../services/api";
import { onCacheCleanup } from "../../../utils/cacheWriteScope";
import {
  missingPurchasedCardFields,
  type PurchasedAppCardFields,
  type PurchasedAppItem,
  type PurchasedAppPatch,
  type UpdatePurchasedApp,
} from "../model/types";

const VISIBILITY_DEBOUNCE_MS = 300;
const PRELOAD_PADDING = 10;

type VisibilityScope = {
  country: string;
  requests: Map<PurchasedAppItem, AbortController>;
  completedLookups: Set<string>;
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

const needsCardDetails = (item: PurchasedAppItem) =>
  !item.name || !item.icon || !item.category || !item.price || item.size === undefined
  || (item.commerceYear !== undefined && item.lookupKind === undefined);

const cardPatch = (
  item: PurchasedAppItem,
  data?: Partial<PurchasedAppCardFields>,
): PurchasedAppPatch => {
  if (!data) return {};
  const commerce = item.commerceYear !== undefined;
  return missingPurchasedCardFields(item, {
    name: data.name,
    icon: data.icon,
    category: data.category,
    size: data.size,
    price: data.price,
    averageUserRating: data.averageUserRating,
    userRatingCount: data.userRatingCount,
    lookupKind: commerce ? data.lookupKind : undefined,
    version: commerce ? data.version : undefined,
  });
};

const loadCardPatch = async (
  item: PurchasedAppItem,
  cached: ReturnType<typeof apiReadAppCardDetails>,
  scope: VisibilityScope,
  signal: AbortController["signal"],
) => {
  const details = (await cached).get(item.id);
  signal.throwIfAborted();
  const patch = cardPatch(item, details);
  const staged = { ...item, ...patch };
  if (scope.completedLookups.has(item.id) || !needsCardDetails(staged)) return { patch, lookedUp: false };
  const lookup = await apiGetLookupApp(item.id, scope.country, signal).catch(() => undefined);
  const lookedUp = !!lookup && ("id" in lookup || !!staged.icon || item.commerceYear !== undefined);
  return { patch: { ...patch, ...cardPatch(staged, lookup) }, lookedUp };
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
  const scope = useMemo<VisibilityScope>(() => ({
    country, requests: new Map(), completedLookups: new Set(),
  }), [account, country]);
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
      const activeItems = new Set(visible);
      scope.requests.forEach((controller, item) => {
        if (activeItems.has(item)) return;
        controller.abort();
        scope.requests.delete(item);
      });

      const pending = visible.filter(item => needsCardDetails(item) && !scope.requests.has(item));
      if (!pending.length) return;
      const cached = apiReadAppCardDetails(pending.map(item => item.id), scope.country);
      for (const item of pending) {
        const controller = new AbortController();
        scope.requests.set(item, controller);
        loadCardPatch(item, cached, scope, controller.signal)
          .then(({ patch, lookedUp }) => {
            if (controller.signal.aborted || current.current.scope !== scope) return;
            if (lookedUp) scope.completedLookups.add(item.id);
            current.current.updateItem(item, patch);
          })
          .catch(() => {})
          .finally(() => {
            if (scope.requests.get(item) === controller) scope.requests.delete(item);
          });
      }
    }, VISIBILITY_DEBOUNCE_MS);
  }, [scope, items]);

  useEffect(() => {
    if (!items.length) stopVisibilityRequests(scope);
  }, [scope, items.length]);
  useEffect(() => {
    const reset = () => {
      stopVisibilityRequests(scope);
      scope.completedLookups.clear();
    };
    const unsubscribe = onCacheCleanup("purchased", reset);
    return () => {
      unsubscribe();
      reset();
    };
  }, [scope]);

  return { onVisibilityChange };
};
