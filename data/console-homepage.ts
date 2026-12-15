/**
 * Copy for the Console homepage (Iteration 2 of the kazansky.dev redesign).
 *
 * Static on purpose: this copy was reviewed claim by claim, so it lives in the
 * repo rather than in Directus until the CMS schema catches up. Unconfirmed
 * facts (time zone, meeting window, Conciera ownership split, Subbly cohort,
 * Upwork specifics, recommendation permission) are deliberately absent.
 */

import type { BookingState } from '~/utils/booking-demo'

export const CONTACT_EMAIL = 'kazanskydaniel@gmail.com'
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}?subject=Project%20inquiry`
export const LINKEDIN_URL = 'https://www.linkedin.com/in/daniel-kazansky/'
export const GITHUB_URL = 'https://github.com/slnnzmtl'
export const EXPERIENCE_PATH = '/experience'

export const consoleSeo = {
  title: 'Daniel Kazansky | Senior Product Engineer · SaaS & AI',
  description:
    'I build SaaS features and AI assistants. Senior product engineer: credentials at Upwork, merchant onboarding at Subbly, and Conciera, a chat and voice receptionist for clinics.',
}

export const consoleOgImage = {
  src: '/brand/og-home.png',
  alt: 'Daniel Kazansky, Senior Product Engineer. I build SaaS features and AI assistants.',
  width: 1200,
  height: 630,
}

export interface ConsoleLink {
  label: string
  href: string
}

export const consoleNav: ConsoleLink[] = [
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'Experience', href: EXPERIENCE_PATH },
  { label: 'Tools', href: '#tools' },
  { label: 'GitHub', href: GITHUB_URL },
  { label: 'LinkedIn', href: LINKEDIN_URL },
]

export const consoleHero = {
  name: 'Daniel Kazansky',
  kicker: 'Senior Product Engineer',
  descriptor: 'SaaS · Conversational AI',
  headline: 'I build SaaS features and AI assistants.',
  intro:
    'At Upwork, I helped freelancers claim professional credentials. At Subbly, I built an AI assistant for merchant onboarding. Today I’m working with a team on Conciera, a chat and voice receptionist for clinics.',
  introShort:
    'I worked on credentials at Upwork and onboarding at Subbly. Now I’m building Conciera with a team to help clinics handle bookings by chat and voice.',
  availability: 'Available for part-time work · Remote from Southeast Asia',
  primary: { label: 'Discuss a project', href: CONTACT_MAILTO },
  secondary: { label: 'See selected work', href: '#work' },
  demoCaption: 'Try changing the day. When you confirm, watch the diary update.',
}

export interface Employer {
  name: string
  years: string
  scope: string
  logo: string
}

export const employers: Employer[] = [
  { name: 'Upwork', years: '2025–26', scope: 'Marketplace reputation', logo: '/images/experience/upwork.png' },
  { name: 'Subbly', years: '2023–24', scope: 'Merchant onboarding and checkout', logo: '/images/experience/subbly.png' },
  { name: 'Woki.one', years: '2023', scope: 'CRM engineering lead', logo: '/images/experience/woki.png' },
  { name: 'Capgemini Engineering', years: '2022–23', scope: 'Analytics dashboards', logo: '/images/experience/capgemini.png' },
]

export const conciera = {
  kicker: 'Conciera · chat and voice booking for clinics · in progress with a team',
  heading: 'What happens when a patient changes their mind?',
  intro:
    'I’m building Conciera with a team. Try changing the requested day before confirming a visit. The chat and clinic diary use fictional data.',
  evaluationNote: 'Conciera’s December 2026 evaluation set contains 139 hand-written conversation cases.',
  stills: [
    { caption: 'Before · Thursday requested, nothing booked', state: { step: 'ask', time: null } },
    { caption: 'After · Friday booked once, Thursday open again', state: { step: 'friday', time: '2:00 pm' } },
  ] satisfies Array<{ caption: string, state: BookingState }>,
  earlierKicker: 'Earlier clinic project · Telegram and EspoCRM',
  started: {
    title: 'Where it started',
    body: 'A dermatologist handled scheduling manually even though her practice already had a CRM. I built a Telegram assistant that handled typed requests, voice messages and guided selections in one booking flow.',
  },
  built: {
    title: 'What I built for that clinic',
    body: 'I connected a TypeScript and LangGraph.js workflow to EspoCRM through its REST API. The application checked the patient record and live availability, then waited for confirmation before saving the appointment.',
  },
  disclosure: {
    title: 'Why the booking buttons disappeared',
    failed: {
      title: 'What failed',
      body: 'During development, the Telegram assistant sometimes gave a correct answer but left out the markup that created the time buttons. Patients could still type a reply, but the guided flow broke.',
    },
    changed: {
      title: 'What I changed',
      body: 'I moved the date and time buttons into application code. After a patient picks a date, the app checks availability again and builds the buttons from the returned slots. The workflow stores the message and the buttons separately.',
    },
  },
  caseStudy: {
    label: 'Read the earlier clinic case study',
    href: '/projects/ai-appointment-crm-automation',
  },
}

export const subbly = {
  kicker: 'Subbly · Nov 2023 – Dec 2024',
  heading: 'Helping merchants finish subscription setup',
  lead: 'I simplified the subscription setup flow in Vue and TypeScript and built an AI chatbot to guide merchants through onboarding.',
  result: { value: '25%', label: 'higher onboarding completion', scope: '500+ merchants', source: 'Team-reported' },
  details: [
    { label: 'Merchant setup', body: 'Merchants spent 20% less time setting up subscriptions after the redesign.' },
    { label: 'Checkout', body: 'I also streamlined the cart and payment flow. Our team reported 15% lower abandonment.' },
  ],
  caption: 'Illustrative example. Fictional merchant, not Subbly’s production UI.',
  previewAlt:
    'Illustrative subscription setup screen for a fictional tea merchant: the product step is done, the billing plan is being edited, and a chat prompt offers help setting up a subscription',
}

export const upwork = {
  kicker: 'Upwork · Reputation team',
  period: 'Jan 2025 – May 2026 · Contract',
  heading: 'Helping freelancers claim a credential',
  task: 'Freelancers needed a clear way to claim Partner Certified Talent status and show it on their profiles.',
  details: [
    { label: 'My contribution', body: 'I led frontend development for the credentialing experience across freelancer profiles, search, Proposal Manager and client onboarding.' },
    { label: 'Working with product and design', body: 'I raised usability issues early and brought alternative approaches to the team while we could still change the design.' },
    { label: 'Production ownership', body: 'I also helped move legacy reputation components from Vue 2 to Vue 3 and shared PagerDuty on-call duties.' },
  ],
  caption: 'Recreated profile section, fictional freelancer. Not Upwork’s production UI.',
  previewAlt:
    'Recreated profile section for a fictional freelancer showing one verified certification and one that can be claimed',
}

export const services = [
  { title: 'Ship a SaaS feature', deliverable: 'One agreed change, a pull request, regression tests and release notes.' },
  { title: 'Get a prototype ready for users', deliverable: 'A review of one critical user journey, a ranked list of blockers and a plan for the first fix.' },
  { title: 'Connect an AI assistant to your tools', deliverable: 'A sandbox demo of one confirmed action, including what happens when it fails.' },
]

export const recommendation = {
  label: 'Read Ariel Hellwitz’s recommendation on LinkedIn',
  href: LINKEDIN_URL,
  context: 'Partner Certified Talent · Upwork',
}

export const stack = [
  { title: 'Product UI', body: 'TypeScript, Vue 3, Nuxt, React, Next.js' },
  { title: 'Conversational AI', body: 'LangGraph.js, LangChain, MCP, tool calling and confirmation flows' },
  { title: 'Backend and delivery', body: 'Node.js, Python, REST APIs, SQL, Docker' },
  { title: 'Production work', body: 'PagerDuty on-call, Vue migrations, design systems and CRM integrations' },
]

const SC = '/projects/soundcloud-ui-toolkit'
const RB = '/projects/rekordbox-playlist-converter'

export const tools = {
  soundcloud: {
    title: 'SoundCloud UI Toolkit',
    body: 'A Chrome extension that enlarges and restyles the SoundCloud layout.',
    availability: 'Free on the Chrome Web Store',
    before: {
      src: `${SC}/before-default-layout-960w.webp`,
      srcset: `${SC}/before-default-layout-600w.webp 600w, ${SC}/before-default-layout-960w.webp 960w`,
      alt: 'SoundCloud in its default layout, before the extension',
      caption: 'Before · default layout',
    },
    after: {
      src: `${SC}/after-enlarged-layout-960w.webp`,
      srcset: `${SC}/after-enlarged-layout-600w.webp 600w, ${SC}/after-enlarged-layout-960w.webp 960w`,
      alt: 'SoundCloud with the enlarged layout applied by the extension',
      caption: 'After · enlarged layout',
    },
    links: [
      { label: 'SoundCloud UI Toolkit details', href: '/products/soundcloud-ui-toolkit' },
      { label: 'Chrome Web Store listing', href: 'https://chromewebstore.google.com/detail/soundcloud-ui-toolkit-dar/ejehihdgbonfaddicbenfbakcmcdkpnd' },
    ],
  },
  rekordbox: {
    title: 'Rekordbox Converter',
    body: 'Convert a playlist to WAV or AIFF without changing the originals. You can prepare a set for another player and keep your music library intact.',
    image: {
      src: `${RB}/macos-app-conversion-preview-960w.webp`,
      srcset: `${RB}/macos-app-conversion-preview-600w.webp 600w, ${RB}/macos-app-conversion-preview-960w.webp 960w, ${RB}/macos-app-conversion-preview-1280w.webp 1280w`,
      alt: 'Rekordbox Converter macOS app previewing one playlist conversion',
    },
    link: { label: 'Rekordbox Converter details and setup', href: '/products/rekordbox-playlist-converter' },
  },
  directus: {
    title: 'Directus Website Builder',
    body: 'Editors can publish multilingual pages without asking a developer to redeploy the site for each copy change.',
    illustrationAlt:
      'Illustration of a content editor with English, German and Spanish tabs, a page title field and a published status, marked live without a redeploy',
    link: { label: 'Directus Website Builder repository on GitHub', href: 'https://github.com/slnnzmtl/directus-website-builder' },
  },
}

export const contact = {
  heading: 'What’s stuck in your product?',
  body: 'Tell me what you’re building, where you’re stuck and when you need it working. I’ll suggest a first paid milestone.',
}
