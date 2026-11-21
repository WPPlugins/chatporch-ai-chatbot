// <use href> for a sprite icon. The WordPress bundle inlines the sprite into
// its shadow root (src/wp/entry.ts), so there it's a same-document fragment.
export function iconHref(name: string): string {
  return import.meta.env.MODE === "wp"
    ? `#icon-${name}`
    : `${import.meta.env.BASE_URL}sprite.svg#icon-${name}`;
}
