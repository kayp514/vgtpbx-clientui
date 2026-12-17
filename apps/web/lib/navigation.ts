import type React from "react"
import {
  BarChart3,
  Cog,
  FileText,
  Home,
  MessageSquare,
  Network,
  Phone,
  PhoneCall,
  Users,
  GitFork,
  Voicemail,
  Building2,
  CreditCard,
  Shield,
  Clock,
} from "lucide-react"
import type { UserRole } from "@/lib/db/types"

export type NavItem = {
  name: string
  href?: string
  icon: React.ElementType
  hasSubmenu?: boolean
  submenu?: NavItem[]
  section?: string
  roles?: UserRole[]
  permission?: string
  /** No page yet: shown disabled with a "Soon" badge (VGT-83). */
  comingSoon?: boolean
}

export function getNavigation(): NavItem[] {
  return [
    // Overview Section - No submenu
    {
      name: "Overview",
      href: "/",
      icon: Home,
      section: "overview",
      roles: ["admin", "superuser", "member"],
    },

    // Users Section
    {
      name: "Users",
      icon: Users,
      hasSubmenu: true,
      section: "users",
      roles: ["admin", "superuser", "member"],
      submenu: [
        {
          name: "All Users",
          href: "/users",
          icon: Users,
          roles: ["admin", "superuser", "member"],
          permission: "users.view",
        },
        {
          name: "User Groups",
          href: "/users/groups",
          icon: Users,
          roles: ["admin", "superuser"],
          permission: "user_groups.view",
        },
        {
          name: "Permissions",
          href: "/users/permissions",
          icon: Users,
          roles: ["admin", "superuser"],
          permission: "permissions.view",
        },
      ],
    },

    // Dialplan Section
    {
      name: "Dialplan",
      icon: GitFork,
      hasSubmenu: true,
      section: "dialplan",
      roles: ["admin", "superuser"],
      submenu: [
        {
          name: "Inbound Rules",
          href: "/dialplan/inboundrule",
          icon: FileText,
          roles: ["admin", "superuser"],
          permission: "dialplan.inbound",
        },
        {
          name: "Outbound Rules",
          href: "/dialplan/outboundrule",
          comingSoon: true,
          icon: FileText,
          roles: ["admin", "superuser"],
          permission: "dialplan.outbound",
        },
      ],
    },

    // Voice Section
    {
      name: "Voice",
      icon: Phone,
      hasSubmenu: true,
      section: "voice",
      roles: ["admin", "superuser", "member"],
      submenu: [
        {
          name: "Ring Groups",
          href: "/voice/ring-groups",
          comingSoon: true,
          icon: Users,
          roles: ["admin", "superuser", "member"],
          permission: "voice.ring_groups",
        },
        {
          name: "Call Queues",
          href: "/voice/queues",
          comingSoon: true,
          icon: PhoneCall,
          roles: ["admin", "superuser", "member"],
          permission: "voice.queues",
        },
        {
          name: "Time Conditions",
          href: "/voice/time-conditions",
          comingSoon: true,
          icon: Clock,
          roles: ["admin", "superuser"],
          permission: "voice.time_conditions",
        },
        {
          name: "IVR Menus",
          href: "/voice/ivr",
          comingSoon: true,
          icon: GitFork,
          roles: ["admin", "superuser"],
          permission: "voice.ivr",
        },
        {
          name: "Voicemail",
          href: "/voice/voicemail",
          comingSoon: true,
          icon: Voicemail,
          roles: ["admin", "superuser", "member"],
          permission: "voice.voicemail",
        },
      ],
    },

    // Messaging Section
    {
      name: "Messaging",
      icon: MessageSquare,
      hasSubmenu: true,
      section: "messaging",
      roles: ["admin", "superuser", "member"],
      submenu: [
        {
          name: "SMS",
          href: "/messaging/sms",
          comingSoon: true,
          icon: MessageSquare,
          roles: ["admin", "superuser", "member"],
          permission: "messaging.sms",
        },
        {
          name: "Chat",
          href: "/messaging/chat",
          comingSoon: true,
          icon: MessageSquare,
          roles: ["admin", "superuser", "member"],
          permission: "messaging.chat",
        },
        {
          name: "Templates",
          href: "/messaging/templates",
          comingSoon: true,
          icon: MessageSquare,
          roles: ["admin", "superuser"],
          permission: "messaging.templates",
        },
      ],
    },

    // SIP Trunks Section
    {
      name: "SIP Trunks",
      icon: Network,
      hasSubmenu: true,
      section: "siptrunks",
      roles: ["admin", "superuser"],
      submenu: [
        {
          name: "Rules",
          href: "/siptrunks/rules",
          icon: Shield,
          roles: ["admin", "superuser"],
          permission: "siptrunks.rules",
        },
        {
          name: "Gateways",
          href: "/siptrunks/gateways",
          icon: Network,
          roles: ["admin", "superuser"],
          permission: "siptrunks.gateways",
        },
      ],
    },

    // Reports Section
    {
      name: "Reports",
      icon: BarChart3,
      hasSubmenu: true,
      section: "reports",
      roles: ["admin", "superuser", "member"],
      submenu: [
        {
          name: "Call History",
          href: "/reports/call-history",
          comingSoon: true,
          icon: BarChart3,
          roles: ["admin", "superuser", "member"],
          permission: "reports.call_history",
        },
        {
          name: "Call Analytics",
          href: "/reports/analytics",
          comingSoon: true,
          icon: BarChart3,
          roles: ["admin", "superuser"],
          permission: "reports.analytics",
        },
        {
          name: "Usage Reports",
          href: "/reports/usage",
          comingSoon: true,
          icon: BarChart3,
          roles: ["admin", "superuser"],
          permission: "reports.usage",
        },
      ],
    },

    // Settings Section
    {
      name: "Settings",
      icon: Cog,
      hasSubmenu: true,
      section: "settings",
      roles: ["admin", "superuser"],
      submenu: [
        {
          name: "Account",
          href: "/settings/account",
          icon: Building2,
          roles: ["admin", "superuser"],
          permission: "settings.account",
        },
        {
          name: "Billing",
          href: "/settings/billing",
          icon: CreditCard,
          roles: ["admin", "superuser"],
          permission: "settings.billing",
        },
      ],
    },

    // Switch Section
    {
      name: "Switch",
      icon: Network,
      hasSubmenu: true,
      section: "switch",
      roles: ["admin", "superuser"],
      submenu: [
        {
          name: "Overview",
          href: "/switch",
          icon: BarChart3,
          roles: ["admin", "superuser"],
          permission: "switch.overview",
        },
        {
          name: "Active Channels",
          href: "/switch/channels",
          comingSoon: true,
          icon: Phone,
          roles: ["admin", "superuser"],
          permission: "switch.channels",
        },
        {
          name: "Registrations",
          href: "/switch/registrations",
          comingSoon: true,
          icon: Users,
          roles: ["admin", "superuser"],
          permission: "switch.registrations",
        },
        {
          name: "Calls",
          href: "/switch/calls",
          comingSoon: true,
          icon: PhoneCall,
          roles: ["admin", "superuser"],
          permission: "switch.calls",
        },
      ],
    },
  ];
}
