import {
  LayoutDashboard,
  LayoutTemplate,
  Images,
  Layers,
  Blocks,
  FolderOpen,
  Award,
  Briefcase,
  GraduationCap,
  Inbox,
  BarChart3,
  Bot,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  path: string
  label: string
  icon: LucideIcon
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Site & Profile',
    items: [
      { path: '/admin/hero', label: 'Hero', icon: LayoutTemplate },
      { path: '/admin/about', label: 'About Carousel', icon: Images },
      { path: '/admin/skills', label: 'Skills', icon: Layers },
      { path: '/admin/tools', label: 'Tech Stack', icon: Blocks },
      { path: '/admin/chatbot', label: 'Chatbot', icon: Bot },
    ],
  },
  {
    label: 'Portfolio Entries',
    items: [
      { path: '/admin/projects', label: 'Projects', icon: FolderOpen },
      { path: '/admin/certificates', label: 'Certificates', icon: Award },
      { path: '/admin/work-experience', label: 'Experience', icon: Briefcase },
      { path: '/admin/education', label: 'Education', icon: GraduationCap },
    ],
  },
  {
    label: 'Inbox & Traffic',
    items: [
      { path: '/admin/contact', label: 'Messages', icon: Inbox },
      { path: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
]

export function findNavContext(pathname: string): { group: string; label: string } | null {
  for (const group of ADMIN_NAV_GROUPS) {
    const match = group.items.find((item) => item.path === pathname)
    if (match) return { group: group.label, label: match.label }
  }
  return null
}
