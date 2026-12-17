"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { ADMIN_HOME, getNavigation, type NavItem } from "@/lib/navigation";
import { activeNavHref } from "@/lib/nav-match";

const navigation = getNavigation();

export function NavMain() {
  const pathname = usePathname();
  const activeHref = activeNavHref(pathname);
  const { state, setOpen, isMobile, setOpenMobile } = useSidebar();

  // Close the mobile sheet after choosing a page.
  const onNavigate = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <SidebarGroup>
      <SidebarMenu>
        {navigation.map((item) =>
          item.submenu ? (
            <NavSection
              key={item.name}
              item={item}
              activeHref={activeHref}
              onNavigate={onNavigate}
              // In icon mode the sub-items are hidden: open the sidebar instead.
              onCollapsedClick={state === "collapsed" ? () => setOpen(true) : undefined}
            />
          ) : (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton
                asChild
                tooltip={item.name}
                isActive={item.href === activeHref}
              >
                <Link
                  href={item.href ?? ADMIN_HOME}
                  aria-current={item.href === activeHref ? "page" : undefined}
                  onClick={onNavigate}
                >
                  <item.icon aria-hidden="true" />
                  <span>{item.name}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ),
        )}
      </SidebarMenu>
    </SidebarGroup>
  );
}

function NavSection({
  item,
  activeHref,
  onNavigate,
  onCollapsedClick,
}: {
  item: NavItem;
  activeHref: string | null;
  onNavigate: () => void;
  onCollapsedClick?: () => void;
}) {
  const hasActive = item.submenu?.some((sub) => sub.href === activeHref) ?? false;

  return (
    <Collapsible asChild defaultOpen={hasActive} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            tooltip={item.name}
            isActive={hasActive}
            onClick={onCollapsedClick}
          >
            <item.icon aria-hidden="true" />
            <span>{item.name}</span>
            <ChevronRight
              aria-hidden="true"
              className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 motion-reduce:transition-none"
            />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.submenu?.map((sub) => (
              <SidebarMenuSubItem key={sub.name}>
                {sub.comingSoon || !sub.href ? (
                  <SidebarMenuSubButton aria-disabled="true">
                    <span>{sub.name}</span>
                    <Badge variant="outline" className="ml-auto">
                      Soon
                    </Badge>
                  </SidebarMenuSubButton>
                ) : (
                  <SidebarMenuSubButton asChild isActive={sub.href === activeHref}>
                    <Link
                      href={sub.href}
                      aria-current={sub.href === activeHref ? "page" : undefined}
                      onClick={onNavigate}
                    >
                      <span>{sub.name}</span>
                    </Link>
                  </SidebarMenuSubButton>
                )}
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}
