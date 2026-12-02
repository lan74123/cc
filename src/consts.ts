/** Site-wide constants — single source of truth for values used across components. */

export const SITE_TITLE = "CC Space";
export const SITE_DESCRIPTION =
  "CC Space 室內設計工作室 Interior design studio.";
export const SITE_AUTHOR = "CC Space";

/** Page language and its OpenGraph locale. The site is Chinese first with
 *  English as a smaller second line (the `.en` utility in global.css). */
export const SITE_LANG = "zh-Hant";
export const SITE_LOCALE = "zh_TW";

/** Studio name shown in the footer copyright notice. */
export const SITE_COPYRIGHT_OWNER = "CC Space";

/** Social media links. */
export const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/ccspace.tw/",
} as const;

/** Main navigation, shared by the desktop header and the mobile menu. */
export const NAV_LINKS = [
  { label: "作品", en: "Works", href: "/works/" },
  { label: "研究", en: "Research", href: "/research/" },
  { label: "關於", en: "About", href: "/about/" },
  { label: "聯絡", en: "Contact", href: "/contact/" },
] as const;

/** Display names for the `category` values and tags. Content keeps the
 *  English values (the schema's enum and the tag URLs); pages show these. */
const LABELS: Record<string, string> = {
  home: "住宅",
  commerce: "商業空間",
};

/** Chinese name for a category or tag, or the value itself if unknown. */
export function zhLabel(value: string): string;
export function zhLabel(value: string | undefined): string | undefined;
export function zhLabel(value: string | undefined): string | undefined {
  return value ? (LABELS[value.toLowerCase()] ?? value) : value;
}
