import {
  Code2,
  Server,
  Database,
  Cloud,
  TestTube2,
  GitBranch,
  Layers,
  Cpu,
  Globe,
  Smartphone,
  Shield,
  Radio,
  Star,
  Rocket,
  AppWindow,
  MonitorSmartphone,
  Fingerprint,
  CircuitBoard,
  Wand2,
  type LucideIcon,
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  code: Code2,
  server: Server,
  database: Database,
  cloud: Cloud,
  testtube: TestTube2,
  gitbranch: GitBranch,
  layers: Layers,
  cpu: Cpu,
  globe: Globe,
  smartphone: Smartphone,
  shield: Shield,
  radio: Radio,
  sparkles: Star,
  rocket: Rocket,
  appwindow: AppWindow,
  monitorsmartphone: MonitorSmartphone,
  fingerprint: Fingerprint,
  circuitboard: CircuitBoard,
  wand: Wand2,
}

const COLOR_MAP: Record<string, { label: string; dot: string }> = {
  cyan: { label: 'Cyan', dot: 'bg-cyan-400' },
  'sky-blue': { label: 'Sky Blue', dot: 'bg-sky-400' },
  'blue-primary': { label: 'Blue / Primary', dot: 'bg-blue-400' },
  'primary-accent': { label: 'Primary / Accent', dot: 'bg-sky-300' },
  'accent-sky': { label: 'Accent / Sky', dot: 'bg-cyan-300' },
  sky: { label: 'Sky', dot: 'bg-sky-500' },
  navy: { label: 'Navy', dot: 'bg-indigo-400' },
}

export function getSkillIcon(slug: string): LucideIcon {
  return ICON_MAP[slug] ?? Layers
}

export function getSkillColorSwatch(slug: string): { label: string; dot: string } {
  return COLOR_MAP[slug] ?? { label: slug, dot: 'bg-primary' }
}
