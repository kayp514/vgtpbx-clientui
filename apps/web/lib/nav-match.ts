import { getNavigation, type NavItem } from "@/lib/navigation";

/** Every nav item with a page (`href` set, not `comingSoon`), flattened. */
function pageItems(items: NavItem[] = getNavigation()): NavItem[] {
  return items.flatMap((item) => [
    ...(item.href && !item.comingSoon ? [item] : []),
    ...pageItems(item.submenu ?? []),
  ]);
}

const PAGES = pageItems();

/**
 * The nav href that owns `pathname`: the longest page href that equals it or is
 * a parent of it, so `/siptrunks/gateways/123/edit` highlights Gateways.
 * `/` only matches itself.
 */
export function activeNavHref(pathname: string): string | null {
  let best: string | null = null;
  for (const { href } of PAGES) {
    if (!href) continue;
    const matches =
      href === "/"
        ? pathname === "/"
        : pathname === href || pathname.startsWith(`${href}/`);
    if (matches && (!best || href.length > best.length)) best = href;
  }
  return best;
}

/** Label of the page at `href`, if it is in the navigation. */
export function navLabel(href: string): string | null {
  return PAGES.find((item) => item.href === href)?.name ?? null;
}

/**
 * Section name for a first path segment, from the section's child links:
 * `siptrunks` → "SIP Trunks".
 */
export function sectionLabel(segment: string): string | null {
  for (const item of getNavigation()) {
    if (!item.submenu) continue;
    const owns = item.submenu.some(
      (sub) => sub.href?.split("/")[1] === segment,
    );
    if (owns) return item.name;
  }
  return null;
}
