import {
  Search, Copy, Languages,
  createElement, Activity, GitCompare, RefreshCw, ArrowLeft, ArrowRight, Lightbulb, Expand, Compass, Link2, List, Maximize, Minus, Moon,
  Network, PanelsTopLeft, Plus, RotateCcw, Sun, X, History, Trash2,
} from 'lucide'

const icons = {
  language: Languages,
  search: Search,
  copy: Copy,
  clock: History,
  trash: Trash2,
  activity: Activity,
  compare: GitCompare,
  reuse: RefreshCw,
  back: ArrowLeft,
  forward: ArrowRight,
  idea: Lightbulb,
  close: X,
  dom: PanelsTopLeft,
  expand: Expand,
  fit: Maximize,
  history: List,
  compass: Compass,
  link: Link2,
  minus: Minus,
  moon: Moon,
  plus: Plus,
  reset: RotateCcw,
  sun: Sun,
  tree: Network,
}

export function icon(name: keyof typeof icons) {
  const svg = createElement(icons[name])
  svg.classList.add('icon')
  svg.setAttribute('aria-hidden', 'true')
  return svg.outerHTML
}
