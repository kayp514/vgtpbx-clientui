"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { navLabel, sectionLabel } from "@/lib/nav-match";
import { ADMIN_HOME } from "@/lib/navigation";

// Dynamic segments that are not in the navigation.
const SEGMENT_LABELS: Record<string, string> = { new: "New", edit: "Edit" };

// Parents whose `[id]` segment has its own page, so its crumb can link.
const DETAIL_PAGE_PARENTS = new Set(["/admin/siptrunks/gateways"]);

type Crumb = { label: string; href: string | null };

function buildCrumbs(pathname: string): Crumb[] {
  if (pathname === ADMIN_HOME)
    return [{ label: navLabel(ADMIN_HOME) ?? "Overview", href: null }];

  // Segments below /admin; every crumb href keeps the /admin prefix.
  const segments = pathname
    .slice(ADMIN_HOME.length)
    .split("/")
    .filter(Boolean);
  return segments.map((segment, i) => {
    const href = [ADMIN_HOME, ...segments.slice(0, i + 1)].join("/");
    const parent = [ADMIN_HOME, ...segments.slice(0, i)].join("/");
    const page = navLabel(href);
    const label =
      (i === 0 ? sectionLabel(segment) : null) ??
      page ??
      SEGMENT_LABELS[segment] ??
      (DETAIL_PAGE_PARENTS.has(parent) || segments[i + 1] === "edit"
        ? "Details"
        : segment);
    const hasPage = page !== null || DETAIL_PAGE_PARENTS.has(parent);
    return { label, href: hasPage ? href : null };
  });
}

/** Breadcrumbs from the route, with labels from the navigation (VGT-75). */
export function BreadcrumbNav() {
  const pathname = usePathname();
  const crumbs = buildCrumbs(pathname);

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1;
          return (
            <Fragment key={`${crumb.label}-${i}`}>
              {i > 0 && <BreadcrumbSeparator className="hidden md:block" />}
              <BreadcrumbItem
                className={isLast ? "min-w-0" : "hidden md:inline-flex"}
              >
                {isLast ? (
                  <BreadcrumbPage className="truncate">
                    {crumb.label}
                  </BreadcrumbPage>
                ) : crumb.href ? (
                  <BreadcrumbLink asChild>
                    <Link href={crumb.href}>{crumb.label}</Link>
                  </BreadcrumbLink>
                ) : (
                  <span>{crumb.label}</span>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
