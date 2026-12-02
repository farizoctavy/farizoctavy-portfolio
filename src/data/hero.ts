export interface HeroAction {
  external?: boolean
  href: string
  label: string
}

export interface HeroCvAction {
  dialogEyebrow: string
  dialogNote: string
  dialogTitle: string
  downloadActionLabel: string
  downloadHref: string
  label: string
  openExternalLabel: string
  previewHref: string
  viewHref: string
}

export interface HeroContent {
  badge: string
  greeting: string
  name: string
  role: string
  roles: string[]
  subtext: string
  actions: {
    work: HeroAction
    cv: HeroCvAction
  }
}

export const heroContent: HeroContent = {
  badge: 'Available for work - Indonesia',
  greeting: 'Hello,',
  name: 'i’m Fariz Oktavian',
  role: 'Product Designer',
  roles: [
    'Product Designer',
    'UI/UX Designer',
    'System Designer',
    'Business Analyst',
  ],
  subtext:
    'I turn complex systems into simple, usable products, from user research and flows to polished interfaces and design systems.',
  actions: {
    work: { label: 'View my Work', href: '#work' },
    cv: {
      label: 'Download CV',
      dialogEyebrow: 'Curriculum Vitae · PDF',
      dialogTitle: 'Fariz Oktavian — CV',
      dialogNote: 'Preview loaded from Google Drive.',
      openExternalLabel: 'Open in Drive',
      downloadActionLabel: 'Download PDF',
      viewHref:
        'https://drive.google.com/file/d/146zEFq58jFbYjcCu4SnaqGXJvS4YSJTj/view?usp=sharing',
      previewHref:
        'https://drive.google.com/file/d/146zEFq58jFbYjcCu4SnaqGXJvS4YSJTj/preview',
      downloadHref:
        'https://drive.google.com/uc?export=download&id=146zEFq58jFbYjcCu4SnaqGXJvS4YSJTj',
    },
  },
}
