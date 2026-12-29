import { useEffect, useMemo, useObservable, type CommonViewProps } from "scripting";
import {
  getAppIconAsset,
  putAppIconAsset,
  updateAppIconAssetDominantColors,
} from "../modules/AppIconAssetDB";
import {
  AppIconAccentBackground,
  isUsableDominantColor,
} from "../components/AppIconStyle";
import { captureCacheWrite } from "../utils/cacheWriteScope";

type CachedIconAsset = {
  image: UIImage | null;
  dominantColors: RGBAColor[];
};

type CachedAppIcon = CachedIconAsset & {
  background?: CommonViewProps["background"];
};

const emptyIcon: CachedIconAsset = {
  image: null,
  dominantColors: [],
};

type PendingIcon = {
  image: Promise<UIImage | null>;
  readColors: () => Promise<RGBAColor[]>;
};

const pendingCache = new Map<string, PendingIcon>();
const nextIconTask = () => new Promise<void>(resolve => setTimeout(resolve, 0));

const isCachedColor = (value: unknown): value is RGBAColor => {
  if (!value || typeof value !== "object") return false;
  const { red, green, blue, alpha, hex } = value as Partial<RGBAColor>;
  return typeof hex === "string"
    && [red, green, blue, alpha].every(channel =>
      typeof channel === "number" && channel >= 0 && channel <= 1);
};

const parseCachedColors = (raw: string | null): RGBAColor[] | null => {
  if (!raw) return null;
  try {
    const colors: unknown = JSON.parse(raw);
    return Array.isArray(colors) && colors.every(isCachedColor) ? colors : null;
  } catch {
    return null;
  }
};

const extractDominantColors = (image: UIImage) => {
  try {
    const colors = image.dominantColors(8)
      .filter(isUsableDominantColor)
      .map(item => item.color);
    return colors.length ? colors : emptyIcon.dominantColors;
  } catch {
    return emptyIcon.dominantColors;
  }
};

const readCachedIcon = async (iconUrl: string) => {
  const cached = await getAppIconAsset(iconUrl);
  if (!cached?.image) return null;

  const image = UIImage.fromData(cached.image);
  return image ? { image, palette: cached.dominant_color } : null;
};

const loadCachedAppIcon = async (
  iconUrl: string,
  publishImage: (image: UIImage) => void,
  publishColors: (colors: RGBAColor[]) => void,
) => {
  const cacheWrite = captureCacheWrite("icons");
  const cached = await readCachedIcon(iconUrl).catch(() => null);
  const image = cached?.image ?? await UIImage.fromURL(iconUrl);
  if (!image) return;

  publishImage(image);
  await nextIconTask();

  const savedColors = parseCachedColors(cached?.palette ?? null);
  if (savedColors) {
    publishColors(savedColors.length ? savedColors : emptyIcon.dominantColors);
    return;
  }

  const dominantColors = extractDominantColors(image);
  publishColors(dominantColors);

  await nextIconTask();
  return cacheWrite.write(() => {
    if (cached) return updateAppIconAssetDominantColors(iconUrl, dominantColors);
    const png = image.toPNGData();
    if (!png) return;
    return putAppIconAsset({ iconUrl, image: png, dominantColors });
  });
};

const resolveCachedAppIcon = (iconUrl: string) => {
  const pending = pendingCache.get(iconUrl);
  if (pending) return pending;

  const image = Promise.withResolvers<UIImage | null>();
  const colors = Promise.withResolvers<RGBAColor[]>();
  let accentPublished = false;
  const request: PendingIcon = {
    image: image.promise,
    readColors: () => accentPublished ? nextIconTask().then(() => colors.promise) : colors.promise,
  };
  pendingCache.set(iconUrl, request);
  void loadCachedAppIcon(iconUrl, image.resolve, palette => {
    accentPublished = palette.length > 0;
    colors.resolve(palette);
  })
    .catch(() => {})
    .finally(() => {
      image.resolve(null);
      colors.resolve(emptyIcon.dominantColors);
      pendingCache.delete(iconUrl);
    });
  return request;
};

const useCachedAppIconValue = <Value,>(
  read: (request: PendingIcon) => Promise<Value>,
  fallback: Value,
  iconUrl?: string | null,
): Value => {
  const state = useObservable({ url: iconUrl, value: fallback });
  const current = state.value;

  useEffect(() => {
    if (!iconUrl) return;

    let active = true;
    void read(resolveCachedAppIcon(iconUrl)).then(value => {
      if (!active) return;
      const previous = state.value;
      if (Object.is(previous.url === iconUrl ? previous.value : fallback, value)) return;
      state.setValue({ url: iconUrl, value });
    });

    return () => { active = false; };
  }, [iconUrl, read, fallback]);

  return current.url === iconUrl ? current.value : fallback;
};

const readIcon = async (request: PendingIcon) => {
  const [image, dominantColors] = await Promise.all([request.image, request.readColors()]);
  return image ? { image, dominantColors } : emptyIcon;
};
const readImage = (request: PendingIcon) => request.image;
const readColors = (request: PendingIcon) => request.readColors();

export const useCachedAppIcon = (iconUrl?: string | null): CachedAppIcon => {
  const icon = useCachedAppIconValue(readIcon, emptyIcon, iconUrl);
  return useMemo(() => ({
    ...icon,
    background: icon.dominantColors.length
      ? <AppIconAccentBackground colors={icon.dominantColors} />
      : undefined,
  }), [icon]);
};

export const useCachedAppIconImage = (iconUrl?: string | null) =>
  useCachedAppIconValue(readImage, null, iconUrl);

export const useCachedAppIconColors = (iconUrl?: string | null) =>
  useCachedAppIconValue(readColors, emptyIcon.dominantColors, iconUrl);
