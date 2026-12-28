/**
 * Copy for the Console homepage (Iteration 2 of the kazansky.dev redesign).
 *
 * Static on purpose: this copy was reviewed claim by claim, so it lives in the
 * repo rather than in Directus until the CMS schema catches up. Unconfirmed
 * facts (time zone, meeting window, Conciera ownership split, Subbly cohort,
 * Upwork specifics) are deliberately absent. Reviews live in data/reviews.ts.
 */

export const CONTACT_EMAIL = 'kazanskydaniel@gmail.com'
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}?subject=Project%20inquiry`
export const LINKEDIN_URL = 'https://www.linkedin.com/in/daniel-kazansky/'
export const GITHUB_URL = 'https://github.com/slnnzmtl'
export const EXPERIENCE_PATH = '/experience'
export const PRODUCTS_PATH = '/products'
export const CONTACT_PATH = '/contact'
/** Conciera's production site, with the live chat and voice demo. */
export const CONCIERA_URL = 'https://modestlogic.com'
/** The chat and voice demo on Conciera's site. */
export const CONCIERA_DEMO_URL = `${CONCIERA_URL}/#demo`

export const consoleSeo = {
  title: 'Daniel Kazansky | Senior Product Engineer · SaaS & AI',
  description:
    'I build SaaS features and AI assistants. Senior product engineer: credentials at Upwork, merchant onboarding at Subbly, and Conciera, an AI receptionist for clinics.',
}

export const consoleOgImage = {
  src: '/brand/og-home.png',
  alt: 'Daniel Kazansky, Senior Product Engineer. I build SaaS features and AI assistants.',
  width: 1200,
  height: 630,
}

export const consoleHero = {
  name: 'Daniel Kazansky',
  kicker: 'Senior Product Engineer',
  descriptor: 'SaaS · Conversational AI',
  headline: 'I build SaaS features and AI assistants.',
  intro:
    'I’ve shipped marketplace features at Upwork and AI-powered onboarding at Subbly. Today, I’m building Conciera, an AI receptionist for clinics.',
  availability: 'Available for part-time work',
  portraitAlt: 'Daniel Kazansky',
  primary: { label: 'Discuss a project', href: CONTACT_PATH },
  secondary: { label: 'See selected work', href: '#work' },
  demoCaption: 'Try changing the day. When you confirm, watch the diary update.',
}

export interface Employer {
  name: string
  years: string
  scope: string
  logo: string
  /** Where the row leads: this role's entry on /experience. The hash is the role's Directus `key`. */
  href: string
}

/** Heading above the employer rows, shown at every width. */
export const employersHeading = 'Previously'

export const employers: Employer[] = [
  { name: 'Upwork', years: '2025–26', scope: 'Marketplace reputation', logo: '/images/experience/upwork.png', href: `${EXPERIENCE_PATH}#upwork-reputation-team` },
  { name: 'Subbly', years: '2023–24', scope: 'Merchant onboarding and checkout', logo: '/images/experience/subbly.png', href: `${EXPERIENCE_PATH}#subbly-senior-software-developer` },
  { name: 'Woki.one', years: '2023', scope: 'CRM engineering lead', logo: '/images/experience/woki.png', href: `${EXPERIENCE_PATH}#woki-lead-software-developer` },
  { name: 'Capgemini Engineering', years: '2022–23', scope: 'Analytics dashboards', logo: '/images/experience/capgemini.png', href: `${EXPERIENCE_PATH}#capgemini-software-developer` },
]

export const conciera = {
  kicker: 'Conciera · AI receptionist for clinics · in development with a team',
  heading: 'What happens when a patient changes their mind?',
  intro:
    'I’m building Conciera with a team. Patients ask a clinic about services and prices, then book, move or cancel a visit, in chat or on a call. Try changing the requested day before confirming a visit. The chat and clinic diary here use fictional data.',
  evaluationNote: 'Conciera’s December 2026 evaluation set contains 144 hand-written conversation cases.',
  live: {
    label: 'Visit Conciera',
    href: CONCIERA_URL,
  },
  ownCaseStudy: {
    label: 'Read the Conciera case study',
    href: '/projects/conciera',
  },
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

/**
 * Where a coded block sits among a case page's Directus sections: `first` is
 * right under the hero, otherwise before the section with this anchor. A block
 * whose anchor is missing goes to the end, so it never drops off the page.
 */
export type CaseBlockPlace = 'first' | { before: string }

/** Live sandbox shown inside a Directus case page. */
export interface CaseDemo {
  anchor: string
  place: CaseBlockPlace
  label: string
  heading: string
  intro: string
  caption: string
}

export const caseDemos: Record<string, CaseDemo> = {
  conciera: {
    anchor: 'demo',
    place: 'first',
    label: 'Demo',
    heading: 'Try to trip up the booking',
    intro: 'Ask for one day, change your mind, then confirm twice. The log underneath shows what the booking rules decide at each step. The chat, the diary and the log are scripted and use fictional data.',
    caption: 'Nothing reaches the diary until the patient says yes to one exact visit.',
  },
}

/** The live product behind a Directus case page: the hero button, the note under the sandbox and a "Related" link. */
export interface CaseLiveLink {
  label: string
  href: string
  /** Shown under the sandbox, before the link. */
  demoNote: string
  /** Link text that ends the note. */
  demoLinkLabel: string
}

export const caseLiveLinks: Record<string, CaseLiveLink> = {
  conciera: {
    label: 'Try the live demo',
    href: CONCIERA_DEMO_URL,
    demoNote: 'This sandbox is scripted. The real receptionist takes bookings for a fictional clinic, in chat or by voice, at',
    demoLinkLabel: 'modestlogic.com',
  },
}

/** Figures under a case hero. Each one is already stated elsewhere on the page or on the product's site. */
export interface CaseHighlight {
  value: string
  label: string
}

export const caseHighlights: Record<string, CaseHighlight[]> = {
  conciera: [
    { value: '4', label: 'channels built: web chat, browser calls, phone and WhatsApp' },
    { value: '144', label: 'hand-written conversations in the evaluation set' },
    { value: '13,170', label: 'automated tests, 2,227 on hard safety' },
  ],
}

/** One box of a case's architecture diagram. */
export interface ArchitecturePart {
  id: string
  title: string
  /** Short line shown inside the box. */
  note: string
  /** What the part is responsible for. */
  role: string
  /** What it is built to withstand. */
  guards: string[]
}

export interface ArchitectureLayer {
  id: string
  label: string
  /** What passes from this layer to the next one, shown on the connector. */
  handsOver?: string
  parts: ArchitecturePart[]
}

/** A diagram of how a product is put together, shown inside a Directus case page. */
export interface CaseArchitecture {
  anchor: string
  place: CaseBlockPlace
  label: string
  heading: string
  intro: string
  /** The part open when the page loads. */
  initial: string
  layers: ArchitectureLayer[]
  caption: string
}

export const caseArchitectures: Record<string, CaseArchitecture> = {
  conciera: {
    anchor: 'architecture',
    place: { before: 'design-decisions' },
    label: 'Architecture',
    heading: 'The model talks. Rules write.',
    intro: 'Every channel feeds one conversation engine. The language model can read the clinic’s data and reply, and it has no way to change the diary. A separate layer of booking rules decides what is saved. Pick a part to see what it does.',
    initial: 'rules',
    layers: [
      {
        id: 'channels',
        label: 'Channels',
        handsOver: 'One conversation, whatever the channel',
        parts: [
          {
            id: 'chat',
            title: 'Web chat',
            note: 'Offered in pilots',
            role: 'Text chat on the clinic’s site. The patient can type a yes or tap Confirm.',
            guards: ['Repeated taps on Confirm', 'A question typed in answer to “Shall I book it?”'],
          },
          {
            id: 'browser-call',
            title: 'Browser call',
            note: 'WebRTC · offered in pilots',
            role: 'A voice call from the browser. The patient speaks as they would on the phone.',
            guards: ['A spoken yes before the visit has been read back in full'],
          },
          {
            id: 'phone',
            title: 'Phone',
            note: 'SIP · built, not offered yet',
            role: 'Ordinary phone calls, on the same engine and the same checks as a browser call.',
            guards: ['A spoken yes before the visit has been read back in full'],
          },
          {
            id: 'whatsapp',
            title: 'WhatsApp',
            note: 'Built, not offered yet',
            role: 'Messages on WhatsApp, on the same engine and the same checks as web chat.',
            guards: ['Repeated confirmations'],
          },
        ],
      },
      {
        id: 'conversation',
        label: 'Conversation',
        handsOver: 'A proposed visit, never a booking',
        parts: [
          {
            id: 'model',
            title: 'Language model',
            note: 'Reads and replies',
            role: 'Works out what the patient means, looks things up and answers. It has no tool that creates, changes or cancels an appointment.',
            guards: ['Booking references it invents are rejected', 'Instructions hidden in a message are treated as text', 'Typed phone numbers are kept out of the model'],
          },
          {
            id: 'lookups',
            title: 'Read-only lookups',
            note: 'Services, prices, free times',
            role: 'The clinic’s service list, with prices and durations, and the free times in its diary. The model reads these and cannot change them.',
            guards: ['A price or duration the model would otherwise guess'],
          },
          {
            id: 'policy',
            title: 'Clinic settings',
            note: 'Clinicians, sites, hours',
            role: 'Each clinic sets whether patients choose their clinician, which of its sites they can visit and the working hours of each.',
            guards: ['An offer the clinic doesn’t allow'],
          },
        ],
      },
      {
        id: 'rules',
        label: 'Booking rules',
        handsOver: 'One write, after a fresh check',
        parts: [
          {
            id: 'rules',
            title: 'Confirmation and checks',
            note: 'Fixed rules, in code',
            role: 'Ties each yes to one exact appointment, checks that the time is still free, and only then lets the visit through.',
            guards: ['A confirmation older than ten minutes', 'A detail changed after the patient said yes', 'A second tap on Confirm', 'A result that never came back'],
          },
        ],
      },
      {
        id: 'clinic',
        label: 'The clinic',
        parts: [
          {
            id: 'diary',
            title: 'Clinic’s booking system',
            note: 'Stays the source of truth',
            role: 'The visit is saved once, in the system the clinic already uses. A pilot connects to one booking system at a time, with the vendor’s permission.',
            guards: ['No answer from the system: the patient isn’t told they are booked'],
          },
          {
            id: 'staff',
            title: 'Clinic team',
            note: 'Journal, transcripts, hand-off',
            role: 'A journal of the calls and conversations Conciera handled, a transcript of each call, and a hand-off when the patient needs a person.',
            guards: ['A request that needs a person, not a booking'],
          },
        ],
      },
    ],
    caption: 'A simplified view. It shows responsibilities, not services or vendors.',
  },
}

/** A second hero button on a case page, next to the live product. */
export const caseHeroLinks: Record<string, { label: string, href: string }> = {
  conciera: { label: 'See the architecture', href: '#architecture' },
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
    short: 'Enlarges and restyles the SoundCloud layout. Free on the Chrome Web Store.',
    icon: `${SC}/soundcloud-ui-toolkit-icon-128.png`,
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
    short: 'Convert a playlist to WAV or AIFF without changing the originals.',
    icon: `${RB}/simple-rekordbox-converter-logo-256w.webp`,
    image: {
      src: `${RB}/macos-app-conversion-preview-v2-2-960w.webp`,
      srcset: `${RB}/macos-app-conversion-preview-v2-2-640w.webp 640w, ${RB}/macos-app-conversion-preview-v2-2-960w.webp 960w, ${RB}/macos-app-conversion-preview-v2-2-1280w.webp 1280w`,
      alt: 'Rekordbox Converter macOS app listing what happens to each track before converting',
    },
    link: { label: 'Rekordbox Converter details and setup', href: '/products/rekordbox-playlist-converter' },
  },
  directus: {
    title: 'Directus Website Builder',
    body: 'Editors can publish multilingual pages without asking a developer to redeploy the site for each copy change.',
    short: 'Multilingual pages without a redeploy. Repository on GitHub.',
    illustrationAlt:
      'Illustration of a content editor with English, German and Spanish tabs, a page title field and a published status, marked live without a redeploy',
    link: { label: 'Directus Website Builder repository on GitHub', href: 'https://github.com/slnnzmtl/directus-website-builder' },
  },
}

export const contact = {
  heading: 'What’s stuck in your product?',
  body: 'Tell me what you’re working on and where you could use a hand. I’ll take a look and suggest how we could get started.',
}

export const contactPage = {
  // POST /api/contact is served by contact-service/ (Caddy proxy) and saves to Directus.
  directSubmissionEnabled: true,
  seoTitle: 'Contact | Daniel Kazansky',
  seoDescription: 'Contact Daniel Kazansky about a SaaS feature, an AI integration or ongoing part-time engineering work.',
  availability: 'Part-time · Up to 20 hours/week',
  location: 'Remote',
  needLegend: 'What do you need?',
  messageLabel: 'Tell me about it',
  messagePlaceholder: 'We’re launching a new checkout in January and need help with the subscription flow.',
}
