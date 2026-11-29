import kpiCodelabsImage from '@/assets/KPI CodeLabs 2026.webp'
import parcelinImage from '@/assets/Parcelin Mobile App.webp'
import parcelinHeroImage from '@/assets/projects/parcelin/02-hero-showcase.webp'
import unikomImage from '@/assets/UNIKOM Perlengkapan.webp'

export type WorkCategory =
  | 'All'
  | 'Product Design'
  | 'Dashboard'
  | 'Web Experience'

export type WorkEditorialSize = 'wide' | 'tall' | 'offset' | 'feature'

export interface WorkItem {
  id: string
  index: string
  title: string
  titleLines: [string, string]
  category: Exclude<WorkCategory, 'All'>
  year: string
  role: string
  client: string
  summary: string
  overview: string
  deliverables: string[]
  highlights: string[]
  href?: string
  hasCaseStudy: boolean
  statusLabel: string
  imageSrc?: string
  imageAlt: string
  editorialSize: WorkEditorialSize
  metric?: {
    value: string
    label: string
  }
}

export interface WorkApproachPillar {
  number: string
  title: string
  description: string
}

export interface WorkPageContent {
  hero: {
    eyebrow: string
    titleLines: [string, string]
    countValue: string
    countUnit: string
    countCaption: string
    statement: string
    scrollLabel: string
    disciplines: string[]
  }
  categories: WorkCategory[]
  items: WorkItem[]
  spotlight: {
    eyebrow: string
    titleLines: [string, string]
    metricValue: string
    metricUnit: string
    metricCaption: string
    summary: string
    ctaLabel: string
    href: string
    imageSrc: string
    imageAlt: string
    tags: string[]
  }
  approach: {
    eyebrow: string
    heading: string
    pillars: WorkApproachPillar[]
  }
}

export const workContent: WorkPageContent = {
  hero: {
    eyebrow: 'WORK ARCHIVE · 2024-2026',
    titleLines: ['Selected', 'Work.'],
    countValue: '04',
    countUnit: 'WORKS',
    countCaption: 'Selected Projects',
    statement:
      'Web and mobile product work, from user research to shipped interfaces.',
    scrollLabel: 'Explore archive',
    disciplines: ['Product Design', 'Dashboard', 'Web Experience'],
  },
  categories: ['All', 'Product Design', 'Dashboard', 'Web Experience'],
  items: [
    {
      id: 'parcelin',
      index: '01',
      title: 'Parcelin Mobile App',
      titleLines: ['Parcelin', 'Mobile App'],
      category: 'Product Design',
      year: '2026',
      role: 'UX Research · UI/UX Design',
      client: 'Parcelin Seller',
      summary:
        'Mobile app for managing multi-address Ramadan hamper orders from pre-order to delivery.',
      overview:
        'I designed the seller workflow to manage multi-address orders, greeting cards, and batch packing in one app.',
      deliverables: [
        'User Research',
        'Seller User Flow',
        'Mobile Design System',
        'Usability Testing',
      ],
      highlights: [
        'Scored 70/100 on SUS usability testing with 5 participants.',
        '100% completion rate on product upload (42.8s average).',
        'Grouped multiple addresses and greeting cards under one order.',
      ],
      href: '/work/parcelin',
      hasCaseStudy: true,
      statusLabel: 'Case Study',
      imageSrc: parcelinImage,
      imageAlt: 'Parcelin Mobile App project preview',
      editorialSize: 'wide',
      metric: {
        value: '70 SUS',
        label: 'Usability Score',
      },
    },
    {
      id: 'kpi-codelabs',
      index: '02',
      title: 'KPI CodeLabs 2026',
      titleLines: ['KPI CodeLabs', '2026'],
      category: 'Dashboard',
      year: '2026',
      role: 'Product Design · System Design',
      client: 'CodeLabs UNIKOM',
      summary:
        'Internal dashboard for tracking attendance, KPI scores, and weekly reports at CodeLabs UNIKOM.',
      overview:
        'Built for CodeLabs leads and members to track attendance, picket schedules, and monthly KPI rankings in one place.',
      deliverables: [
        'Information Architecture',
        'Dashboard UI',
        'Component Library',
        'Interactive Prototype',
      ],
      highlights: [
        'Combines attendance, picket schedules, weekly reports, and KPI rankings.',
        'Summary cards for monthly rank, points, and active tasks.',
        'Designed for both operational leads and member self-tracking.',
      ],
      hasCaseStudy: false,
      statusLabel: 'Case Study Soon',
      imageSrc: kpiCodelabsImage,
      imageAlt: 'KPI CodeLabs 2026 dashboard preview',
      editorialSize: 'offset',
      metric: {
        value: '2026',
        label: 'Internal System',
      },
    },
    {
      id: 'unikom-perlengkapan',
      index: '03',
      title: 'UNIKOM Perlengkapan',
      titleLines: ['UNIKOM', 'Perlengkapan'],
      category: 'Web Experience',
      year: '2025',
      role: 'Web UI/UX Design',
      client: 'UNIKOM',
      summary:
        'Web app for requesting and managing campus supplies and inventory at UNIKOM.',
      overview:
        'I designed the V2 web interface for annual, exam, and non-routine stationery requests across campus units.',
      deliverables: [
        'Web UI/UX Design',
        'Request Flow',
        'Inventory Tables',
        'Design Handoff',
      ],
      highlights: [
        'Covers annual, exam, and non-routine supply requests.',
        'Structured tables for tracking approval status and item quantities.',
        'Simpler navigation for staff submitting and reviewing requests.',
      ],
      hasCaseStudy: false,
      statusLabel: 'Case Study Soon',
      imageSrc: unikomImage,
      imageAlt: 'UNIKOM Perlengkapan web app preview',
      editorialSize: 'tall',
      metric: {
        value: 'Web',
        label: 'Campus System',
      },
    },
    {
      id: 'super-sier-arena',
      index: '04',
      title: 'SUPER SIER ARENA',
      titleLines: ['SUPER SIER', 'ARENA'],
      category: 'Web Experience',
      year: '2024',
      role: 'Web UI/UX Design',
      client: 'SUPER SIER ARENA',
      summary:
        'Brand website presenting venue details, events, and schedules for SUPER SIER ARENA.',
      overview:
        'A high-contrast website built to present venue information, events, and schedules clearly across desktop and mobile.',
      deliverables: [
        'Visual Direction',
        'Landing Page',
        'Responsive Layout',
        'Interaction Specs',
      ],
      highlights: [
        'High-contrast typography paired with clear event details.',
        'Modular sections for publishing venue updates.',
        'Responsive layout for fast mobile browsing.',
      ],
      hasCaseStudy: false,
      statusLabel: 'Archive Entry',
      imageAlt: 'SUPER SIER ARENA cover plate',
      editorialSize: 'feature',
      metric: {
        value: '2024',
        label: 'Brand Web',
      },
    },
  ],
  spotlight: {
    eyebrow: 'FEATURED CASE STUDY · 01',
    titleLines: ['Parcelin', 'Mobile App'],
    metricValue: '70',
    metricUnit: 'SUS',
    metricCaption: 'Usability Score · 2026',
    summary:
      'Moving Ramadan hamper sellers out of scattered WhatsApp chats and spreadsheets into one mobile workflow, backed by user research and Maze testing.',
    ctaLabel: 'Read case study',
    href: '/work/parcelin',
    imageSrc: parcelinHeroImage,
    imageAlt:
      'Parcelin Seller mobile app screens showing Home, Splash, and Profile views',
    tags: ['UX Research', 'Product Design', 'Mobile UI', 'Usability Testing'],
  },
  approach: {
    eyebrow: 'HOW I WORK',
    heading: 'A clear process for simple interfaces.',
    pillars: [
      {
        number: '01',
        title: 'Research and framing',
        description:
          'I start with user interviews and real workflow constraints before designing screens.',
      },
      {
        number: '02',
        title: 'Flows and systems',
        description:
          'I map user flows, edge cases, and reusable components so complex tasks stay simple.',
      },
      {
        number: '03',
        title: 'Craft and testing',
        description:
          'I test prototypes with real users to remove friction in layout, copy, and interaction.',
      },
    ],
  },
}
