import { lazy } from 'react'

const loaders = {
  '/admin/dashboard': () => import('@/pages/admin/DashboardPage'),
  '/admin/hero': () => import('@/pages/admin/HeroSettingsPage'),
  '/admin/about': () => import('@/pages/admin/AboutSectionPage'),
  '/admin/skills': () => import('@/pages/admin/SkillsPage'),
  '/admin/projects': () => import('@/pages/admin/ProjectsPage'),
  '/admin/certificates': () => import('@/pages/admin/CertificatesPage'),
  '/admin/work-experience': () => import('@/pages/admin/WorkExperiencePage'),
  '/admin/education': () => import('@/pages/admin/EducationPage'),
  '/admin/tools': () => import('@/pages/admin/ToolsPage'),
  '/admin/contact': () => import('@/pages/admin/ContactPage'),
  '/admin/analytics': () => import('@/pages/admin/AnalyticsPage'),
  '/admin/chatbot': () => import('@/pages/admin/ChatbotPage'),
} as const

export type AdminRoutePath = keyof typeof loaders

const prefetched = new Set<string>()

/** Warm a lazy route chunk on hover/focus so navigation feels instantaneous */
export function prefetchRoute(path: string) {
  if (prefetched.has(path)) return
  const loader = loaders[path as AdminRoutePath]
  if (!loader) return
  prefetched.add(path)
  void loader().catch(() => prefetched.delete(path))
}

export const LazyPages = {
  Dashboard: lazy(() => loaders['/admin/dashboard']().then((m) => ({ default: m.DashboardPage }))),
  Hero: lazy(() => loaders['/admin/hero']().then((m) => ({ default: m.HeroSettingsPage }))),
  About: lazy(() => loaders['/admin/about']().then((m) => ({ default: m.AboutSectionPage }))),
  Skills: lazy(() => loaders['/admin/skills']().then((m) => ({ default: m.SkillsPage }))),
  Projects: lazy(() => loaders['/admin/projects']().then((m) => ({ default: m.ProjectsPage }))),
  Certificates: lazy(() => loaders['/admin/certificates']().then((m) => ({ default: m.CertificatesPage }))),
  WorkExperience: lazy(() => loaders['/admin/work-experience']().then((m) => ({ default: m.WorkExperiencePage }))),
  Education: lazy(() => loaders['/admin/education']().then((m) => ({ default: m.EducationPage }))),
  Tools: lazy(() => loaders['/admin/tools']().then((m) => ({ default: m.ToolsPage }))),
  Contact: lazy(() => loaders['/admin/contact']().then((m) => ({ default: m.ContactPage }))),
  Analytics: lazy(() => loaders['/admin/analytics']().then((m) => ({ default: m.AnalyticsPage }))),
  Chatbot: lazy(() => loaders['/admin/chatbot']().then((m) => ({ default: m.ChatbotPage }))),
}
