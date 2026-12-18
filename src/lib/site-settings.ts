export const SITE_DEFAULTS = {
  slogan: "Your algorithm didn't find this.",
  footerTagline: "Songs, in the order I put them.",
  footerSignoff: "Melissa Shain · © 2026 No Shuffle",
  aboutPhoto: "/images/melissa-bk-bridge.jpg",
  aboutPhotoAlt: "Melissa Shain walking across the Brooklyn Bridge at night",
  aboutCaption:
    "Walking across the Brooklyn Bridge in my favorite Waxahatchee shirt after seeing Sylvan Esso at Brooklyn Paramount, October 2026.",
  authorAvatar: "/images/melissa-shain.jpg",
  pull: "If I restart it, it counts. If I only think it would look good on a list, it doesn\u2019t.",
  stickers: [
    "Grace Ives",
    "Westside Cowboy",
    "Ratboys",
    "Courtney Barnett",
    "Aldous Harding",
    "Charli xcx",
    "Sylvan Esso",
    "feeble little horse",
    "Man/Woman/Chainsaw",
    "This Is Lorelei",
    "Mitski",
    "Friko",
  ],
  followBlurb: "Get an email when a new review or roundup drops. Low frequency, no spam.",
} as const;

export type SiteSettings = {
  slogan: string;
  footerTagline: string;
  footerSignoff: string;
  aboutPhoto: string;
  aboutPhotoAlt: string;
  aboutCaption: string;
  authorAvatar: string;
  pull: string;
  stickers: string[];
  followBlurb: string;
};

export type SiteSettingsInput = {
  slogan?: unknown;
  footerTagline?: unknown;
  footerSignoff?: unknown;
  aboutPhoto?: unknown;
  aboutPhotoAlt?: unknown;
  aboutCaption?: unknown;
  authorAvatar?: unknown;
  pull?: unknown;
  stickers?: unknown;
  followBlurb?: unknown;
};

function asString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function pick(value: string, fallback: string) {
  const trimmed = value.replace(/\u0000/g, "").trim();
  return trimmed || fallback;
}

export function isSiteImageSrc(value: string) {
  const raw = value.trim();
  if (!raw || /[\s<>"']/.test(raw)) return false;
  if (/^\/images\/[A-Za-z0-9][A-Za-z0-9._-]{0,80}$/.test(raw)) return true;
  if (raw === "/api/site-media/about-photo" || raw === "/api/site-media/author-avatar") return true;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function stickerList(value: unknown) {
  const source = Array.isArray(value) ? value.map((item) => String(item)).join("\n") : asString(value);
  const seen = new Set<string>();
  const items: string[] = [];
  for (const part of source.split(/[\n,]/)) {
    const name = part.replace(/\s+/g, " ").trim().slice(0, 48);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    items.push(name);
    if (items.length >= 24) break;
  }
  return items;
}

export function resolveSiteSettings(saved: SiteSettingsInput | null, aboutPull?: string): SiteSettings {
  const has = saved != null;
  const stickers = has ? stickerList(saved.stickers) : [];
  const aboutPhoto = asString(saved?.aboutPhoto).trim();
  const authorAvatar = asString(saved?.authorAvatar).trim();
  return {
    slogan: pick(asString(saved?.slogan), SITE_DEFAULTS.slogan),
    footerTagline: pick(asString(saved?.footerTagline), SITE_DEFAULTS.footerTagline),
    footerSignoff: pick(asString(saved?.footerSignoff), SITE_DEFAULTS.footerSignoff),
    aboutPhoto: isSiteImageSrc(aboutPhoto) ? aboutPhoto : SITE_DEFAULTS.aboutPhoto,
    aboutPhotoAlt: pick(asString(saved?.aboutPhotoAlt), SITE_DEFAULTS.aboutPhotoAlt),
    aboutCaption: pick(asString(saved?.aboutCaption), SITE_DEFAULTS.aboutCaption),
    authorAvatar: isSiteImageSrc(authorAvatar) ? authorAvatar : SITE_DEFAULTS.authorAvatar,
    pull: has ? pick(asString(saved?.pull), SITE_DEFAULTS.pull) : pick(aboutPull ?? "", SITE_DEFAULTS.pull),
    stickers: stickers.length ? stickers : [...SITE_DEFAULTS.stickers],
    followBlurb: pick(asString(saved?.followBlurb), SITE_DEFAULTS.followBlurb),
  };
}

export function settingsForm(settings: SiteSettings) {
  return {
    title: "Site Settings",
    slogan: settings.slogan,
    footerTagline: settings.footerTagline,
    footerSignoff: settings.footerSignoff,
    aboutPhoto: settings.aboutPhoto,
    aboutPhotoAlt: settings.aboutPhotoAlt,
    aboutCaption: settings.aboutCaption,
    authorAvatar: settings.authorAvatar,
    pull: settings.pull,
    stickers: settings.stickers.join("\n"),
    followBlurb: settings.followBlurb,
  };
}
