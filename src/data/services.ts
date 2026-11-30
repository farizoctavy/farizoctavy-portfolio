export interface ServiceItem {
  id: string
  index: string
  title: string
  summary: string
  tags: string[]
}

export interface AvailabilityOption {
  id: string
  index: string
  label: string
  note: string
}

export interface ProcessStep {
  index: string
  title: string
  note: string
}

export interface ServiceFaqItem {
  id: string
  question: string
  answer: string
}

export interface ServicesPageContent {
  hero: {
    eyebrow: string
    availabilitySummary: string
    titleLines: [string, string]
    countValue: string
    countUnit: string
    countCaption: string
    statement: string
    scrollLabel: string
  }
  catalog: {
    eyebrow: string
    heading: string
    items: ServiceItem[]
  }
  availability: {
    eyebrow: string
    heading: string
    options: AvailabilityOption[]
  }
  process: {
    eyebrow: string
    steps: ProcessStep[]
  }
  faq: {
    eyebrow: string
    heading: string
    items: ServiceFaqItem[]
  }
}

export const servicesContent: ServicesPageContent = {
  hero: {
    eyebrow: 'SERVICES',
    availabilitySummary: 'Remote · Freelance · Project-based · Full-time',
    titleLines: ['Design', 'Services.'],
    countValue: '04',
    countUnit: 'CORE',
    countCaption: 'Areas of Focus',
    statement:
      'Product UI/UX, responsive websites, dashboards, and UX audits.',
    scrollLabel: 'Explore',
  },
  catalog: {
    eyebrow: 'WHAT I BUILD',
    heading: 'Focused work, ready to ship.',
    items: [
      {
        id: 'product-ui-ux',
        index: '01',
        title: 'Product UI/UX',
        summary:
          'Mobile apps and digital products from user flows to clickable prototypes.',
        tags: ['User Flows', 'Mobile & Web UI', 'Prototyping'],
      },
      {
        id: 'web-interfaces',
        index: '02',
        title: 'Web & Landing Pages',
        summary:
          'Clean, responsive sites delivered in Figma or built with React and Tailwind.',
        tags: ['Responsive Layout', 'Figma', 'React & Tailwind'],
      },
      {
        id: 'dashboards-systems',
        index: '03',
        title: 'Dashboards & Systems',
        summary:
          'Data-heavy tools paired with reusable tokens and component libraries.',
        tags: ['Admin Panels', 'Design System', 'Dev Handoff'],
      },
      {
        id: 'ux-audit',
        index: '04',
        title: 'UX Audit & Testing',
        summary:
          'Heuristic reviews and usability testing to spot friction and quick fixes.',
        tags: ['Heuristic Audit', 'Usability Test', 'UI Fixes'],
      },
    ],
  },
  availability: {
    eyebrow: 'AVAILABILITY',
    heading: 'Open to work your way.',
    options: [
      {
        id: 'remote',
        index: '01',
        label: 'Remote',
        note: 'Async-friendly from Bandung (GMT+7).',
      },
      {
        id: 'freelance',
        index: '02',
        label: 'Freelance',
        note: 'Flexible weekly or sprint-based support.',
      },
      {
        id: 'project-based',
        index: '03',
        label: 'Project-based',
        note: 'Fixed scope from brief to developer handoff.',
      },
      {
        id: 'full-time',
        index: '04',
        label: 'Full-time',
        note: 'Open to Product and UI/UX Designer roles.',
      },
    ],
  },
  process: {
    eyebrow: 'WORKFLOW',
    steps: [
      { index: '01', title: 'Brief', note: 'Goals, users, and scope.' },
      { index: '02', title: 'Flows', note: 'Structure before visuals.' },
      { index: '03', title: 'UI', note: 'Responsive screens and states.' },
      { index: '04', title: 'Handoff', note: 'Tested and ready to build.' },
    ],
  },
  faq: {
    eyebrow: 'FAQ',
    heading: 'Common questions.',
    items: [
      {
        id: 'code-or-figma',
        question: 'Do you also build the frontend or only deliver Figma files?',
        answer:
          'My primary work is UI/UX and product design in Figma. For landing pages and portfolios like this site, I can also build the responsive frontend in React, TypeScript, and Tailwind CSS.',
      },
      {
        id: 'what-to-prepare',
        question: 'What do you need from us before starting?',
        answer:
          'A short brief covering the product goal, target users, and any existing screens or references is enough. If the scope is still rough, we can shape it together on an initial call.',
      },
      {
        id: 'developer-handoff',
        question: 'How do you handle handoff with developers?',
        answer:
          'I organize Figma files by flow with named components, spacing tokens, empty and error states, and notes on edge cases. I stay available during implementation to answer questions and review builds.',
      },
      {
        id: 'availability',
        question: 'Are you open to remote, freelance, project-based, or full-time work?',
        answer:
          'Yes. I am open to remote collaboration, freelance sprints, fixed-scope projects, and full-time Product or UI/UX Designer roles.',
      },
    ],
  },
}
