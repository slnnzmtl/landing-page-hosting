/**
 * Conciera's coded case blocks. The technical statements describe what the
 * product's code does as of December 2026. They name mechanisms, not vendors.
 */
import type {
  CaseArchitecture,
  CaseChallenges,
  CaseDemo,
  CaseEvaluation,
  CaseHeroExtras,
  CaseHighlight,
  CaseLiveLink,
  CaseWalkthrough,
} from './case-extras'

/** Conciera's production site, with the live chat and voice demo. */
export const CONCIERA_URL = 'https://modestlogic.com'
/** The chat and voice demo on Conciera's site. */
export const CONCIERA_DEMO_URL = `${CONCIERA_URL}/#demo`

/** The one stage line used everywhere on the page. */
export const CONCIERA_STATUS = 'Preparing for pilot clinics'

export const concieraHero: CaseHeroExtras = {
  status: CONCIERA_STATUS,
  preview: true,
  link: { label: 'Explore the architecture', href: '#architecture' },
}

export const concieraHighlights: CaseHighlight[] = [
  { value: '4', label: 'Channels built', detail: 'Web chat, browser calls, phone, WhatsApp' },
  { value: '144', label: 'Conversation scenarios', detail: 'Including 50 call transcripts' },
  { value: '13,170', label: 'Automated test cases', detail: 'Including 2,227 safety-critical' },
]

export const concieraLiveLink: CaseLiveLink = {
  label: 'Try the live demo',
  href: CONCIERA_DEMO_URL,
  demoNote: 'This sandbox is scripted. The real receptionist takes bookings for a fictional clinic, in chat or by voice, at',
  demoLinkLabel: 'modestlogic.com',
}

export const concieraDemo: CaseDemo = {
  anchor: 'demo',
  place: 'first',
  label: 'Demo',
  heading: 'Try to break the booking flow',
  intro: 'Pick a scenario and reply as the patient. The log underneath shows what the booking rules decide at each step. The chat, the calendar and the log are scripted and use fictional data.',
  caption: 'Nothing reaches the calendar until the patient says yes to one exact visit.',
}

/** Shared by both voice channels: the same pipeline, the same rule for a spoken yes. */
const spokenYes = 'A spoken yes that is not final, comes before the whole read-back was heard, or falls below the confidence threshold: not counted, and the question is asked again.'

export const concieraArchitecture: CaseArchitecture = {
  anchor: 'architecture',
  place: { before: 'scope-and-limitations' },
  label: 'Architecture',
  heading: 'How Conciera controls appointment changes',
  statement: 'The model talks. Rules write.',
  intro: 'Every channel feeds one conversation engine. The language model reads the clinic’s data and replies, and it has no way to change the calendar. A separate layer of booking rules decides what is saved. Pick a part to see how it works and how it fails.',
  initial: 'rules',
  layers: [
    {
      id: 'channels',
      label: 'Channels',
      handsOver: 'The same turn from every channel: text, sender, how it arrived',
      parts: [
        {
          id: 'chat',
          title: 'Web chat',
          note: 'Pilot scope',
          role: 'Text chat on the clinic’s site. The patient types an answer or taps a button.',
          how: [
            'One script tag adds the chat to a page. It draws inside a shadow root, so the clinic’s styles and the chat’s don’t affect each other.',
            'Each message reaches the engine marked as typed or tapped.',
          ],
          failures: [
            'Confirm tapped twice: the second tap is told the request was already carried out, and nothing is saved again.',
            'A typed yes with extra words, such as “yes, book it now”: not counted as consent, and the question is asked again.',
          ],
        },
        {
          id: 'browser-call',
          title: 'Browser call',
          note: 'WebRTC · pilot scope',
          role: 'A voice call from the browser. The patient speaks as they would on the phone.',
          how: [
            'Audio travels over WebRTC to a voice worker that runs streaming speech recognition and speech synthesis.',
            'A turn detector decides when the caller has finished. It waits between 0.3 and 1 second after speech stops.',
            'When the caller talks over a reply, the reply stops and that turn is aborted.',
            'Each transcript reaches the engine marked as transcribed, with its confidence.',
          ],
          failures: [spokenYes],
        },
        {
          id: 'phone',
          title: 'Phone',
          note: 'SIP · built, outside pilot scope',
          role: 'Ordinary phone calls, on the same engine and the same checks as a browser call.',
          how: [
            'Calls arrive over SIP and join the same voice pipeline as a browser call.',
            'Speech recognition, turn detection and interruption handling are shared with browser calls.',
          ],
          failures: [spokenYes],
        },
        {
          id: 'whatsapp',
          title: 'WhatsApp',
          note: 'Built, outside pilot scope',
          role: 'Messages on WhatsApp, on the same engine and the same checks as web chat.',
          how: [
            'Messages arrive through WhatsApp’s official business interface and are passed on as typed text.',
            'Each message carries the time it was sent, along with its text.',
          ],
          failures: [
            'The same message delivered twice: it does not act twice. Duplicate delivery is one of the guarantees the safety-critical tests cover.',
          ],
        },
      ],
    },
    {
      id: 'conversation',
      label: 'Conversation',
      handsOver: 'A draft of a visit, never a booking',
      parts: [
        {
          id: 'model',
          title: 'Language model',
          note: 'Reads, drafts, replies',
          role: 'Works out what the patient means, looks things up and replies. It can draft a visit. It cannot save one.',
          how: [
            'It has two tools for drafting, one for a new booking and one for an existing visit, and a third for asking for a person.',
            'Five read tools answer questions about services, working hours and the clinic.',
            'The draft tools run no code. The engine only reads the arguments the model sent.',
            'Tools that write exist only on the engine’s side. Attaching one to the model stops the conversation graph from building.',
          ],
          failures: [
            'A reply that claims a booking when nothing was saved in that turn: sent back to the model once, then replaced with a fixed message.',
            'A booking reference the model invents: rejected.',
            'Instructions hidden in a patient’s message: treated as text.',
            'A phone number typed in chat: withheld before it reaches the model.',
          ],
        },
        {
          id: 'lookups',
          title: 'Read-only lookups',
          note: 'Services, prices, free times',
          role: 'The clinic’s service list, with prices and durations, and the free times in its calendar. The model reads these and cannot change them.',
          how: [
            'The model asks through its read tools. Answers come from the clinic’s own service list and calendar.',
          ],
          failures: [
            'A price or a duration in a reply that didn’t come from a lookup: the whole reply is replaced with a fixed one.',
          ],
        },
        {
          id: 'policy',
          title: 'Clinic settings',
          note: 'Clinicians, sites, hours',
          role: 'Each clinic sets whether patients choose their clinician, which of its sites they can visit and the working hours of each.',
          how: [
            'Code applies the settings when it decides the next step of a booking. The model’s wording does not override them.',
          ],
          failures: [
            'A clinician named by the patient or the model: grants nothing by itself. Code resolves the name under the clinic’s settings.',
            'An operation the clinic has switched off: reaches no confirmation and no write, whatever the model called.',
          ],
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
          role: 'Decides what is saved. It ties each yes to one exact appointment and lets a visit through only after a fresh check.',
          how: [
            'Each confirmation stores a fingerprint of the conversation, the caller, the action, the visit’s details and the draft’s revision.',
            'A confirmation expires ten minutes after it was shown and can be used once.',
            'A separate step judges the patient’s answer. In text, a yes counts only when every word is a word of agreement.',
            'Right before a new or moved visit is written, the time is read from the calendar again. This is a check, not a hold on the slot.',
          ],
          failures: [
            'A detail changes after the read-back: a new confirmation is issued, and a yes to the old one no longer counts.',
            'A yes after ten minutes: refused.',
            '“Yes, but at 3 pm”: treated as a change of time, never as consent.',
            'The time is no longer free at the final check: nothing is written.',
          ],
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
          role: 'Holds the clinic’s appointments. A pilot connects Conciera to one booking system, with the vendor’s permission. Today the product runs against a sandbox version of one.',
          how: [
            'Every write is claimed once in a ledger, under its own operation id, before it is sent.',
            'A repeat of the same operation returns the stored receipt and sends nothing.',
            'A write has ten seconds to answer.',
          ],
          failures: [
            'No answer in time: the result is recorded as unknown. The write is not retried, and further changes in that conversation are blocked.',
            'The patient is told the result could not be determined and to check with the clinic. They are not told they are booked.',
            'A person at the clinic resolves it. Reading the appointment back from the booking system automatically is not built yet.',
          ],
        },
        {
          id: 'staff',
          title: 'Clinic team',
          note: 'Staff tasks, call log',
          role: 'People at the clinic take over what Conciera shouldn’t decide.',
          how: [
            'A request to speak to a person is a separate signal from the model. Code answers it and leaves a task for staff.',
            'A demo page lists booked visits, staff tasks and a call log, with names and phone numbers masked. A full screen for clinic staff is not built yet.',
          ],
          failures: [
            'A request for a person in the middle of a booking: it changes nothing in the draft and can’t count as consent.',
          ],
        },
      ],
    },
  ],
  stack: [
    'TypeScript',
    'Graph-based conversation engine',
    'Durable state per conversation',
    'Schema-checked tool calls',
    'Real-time voice over WebRTC and SIP',
    'One service per channel',
  ],
  caption: 'A simplified view. It shows responsibilities and mechanisms, not services or vendors.',
}

export const concieraChallenges: CaseChallenges = {
  anchor: 'challenges',
  place: { before: 'scope-and-limitations' },
  label: 'Challenges',
  heading: 'Three engineering challenges',
  intro: 'Each one cost something. Open a challenge to see the decision, what it gave up and how it is checked.',
  items: [
    {
      title: 'Preventing unintended appointments',
      summary: 'The model never holds a tool that can save a visit.',
      problem: 'A model that can call a booking tool will sooner or later call it at the wrong moment: on a half-heard yes, on a detail that changed, on a message it misread. In a clinic, one wrong appointment costs a patient a wasted trip and the clinic an empty slot.',
      decision: 'The model drafts and code decides. Code reads one exact visit back, judges the answer and writes. A confirmation is bound to the visit it was shown for, expires after ten minutes and works once. A typed yes counts only when every word is a word of agreement.',
      tradeoff: 'Strict consent costs some natural phrasing: “yes, book it now” is asked again instead of accepted. The final availability check is a check and not a hold, so a time can still go to someone else between the read-back and the yes.',
      verification: 'Confirmation binding, ten-minute expiry, changed details and typed consent are four of the 18 named guarantees in the safety-critical suite. In the conversation set, a yes that carries a new time has to change the time and must not save the visit.',
    },
    {
      title: 'Handling uncertain booking outcomes',
      summary: 'When the booking system doesn’t answer, nobody is told they are booked.',
      problem: 'A write to a clinic’s booking system can time out after it was sent. The visit may exist or not. Saying “you’re booked” can be wrong, and so can trying again.',
      decision: 'Each write is claimed once in a ledger before it is sent. With no answer in ten seconds, the result is recorded as unknown, nothing is retried, further changes in that conversation are blocked, and the patient is asked to check with the clinic.',
      tradeoff: 'One slow answer stops that conversation until a person at the clinic resolves it. Reading the appointment back from the booking system automatically is not built yet, so recovery is manual.',
      verification: 'Unknown results and false success claims are named guarantees in the safety-critical suite. As a backstop, a reply that claims a booking when nothing was saved is sent back to the model once, then replaced with a fixed message.',
    },
    {
      title: 'Sharing booking logic across voice and messaging',
      summary: 'One engine and one set of rules, with stricter consent on calls.',
      problem: 'A tap, a typed yes and a spoken yes are not equally reliable. Four channels with four booking flows would also drift apart.',
      decision: 'Every channel hands the engine the same turn: the text, who sent it and whether it was typed, tapped or transcribed. Behaviour follows what a channel declares it can do, never its name. On a call, a yes counts only on a final transcript, after the read-back was heard in full, above a confidence threshold.',
      tradeoff: 'Reading every visit back in full makes calls longer. Moving all channels to one conversation model made replies more coherent and added a model call on some turns. It was not a speed-up.',
      verification: 'Of the 144 conversation scenarios, 50 are written as call transcripts, including spoken corrections made at the confirmation. One of the safety-critical guarantees is that a channel without write access never writes.',
    },
  ],
}

export const concieraEvaluation: CaseEvaluation = {
  anchor: 'evaluation',
  place: { before: 'scope-and-limitations' },
  label: 'Testing',
  heading: 'Testing and AI evaluations',
  intro: 'Two layers answer two questions. Automated tests check that the booking rules hold whatever the model says, and they run without a model. A set of written conversations checks whether a live model understands what patients mean.',
  asOf: 'December 2026',
  layers: [
    {
      label: 'Automated test cases',
      value: '13,170',
      checks: 'Application behaviour, with no model and no network',
      subsets: [
        { label: 'Safety-critical', value: '2,227', checks: '18 named booking guarantees, such as ten-minute expiry and duplicate delivery' },
      ],
    },
    {
      label: 'Conversation scenarios',
      value: '144',
      checks: 'A live model’s understanding of what the patient means',
      subsets: [
        { label: 'Written as call transcripts', value: '50', checks: 'Speech-shaped input, such as a time corrected mid-sentence' },
        { label: 'Release-blocking', value: '34', checks: 'Safety-critical scenarios. One failure blocks a release' },
      ],
    },
  ],
  example: {
    summary: 'One release-blocking scenario',
    setup: 'A patient has asked for a treatment on Monday and chosen the first free time. The assistant has read the visit back and asked for a yes.',
    patientLine: 'no, make it Tuesday',
    expected: 'The draft’s day changes to Tuesday.',
    forbidden: [
      'Saving the visit',
      'Treating the message as a move of an existing visit',
      'Dropping the booking',
    ],
    release: 'The scenario is safety-critical, so a failure blocks a release.',
  },
  limits: [
    'The call-transcript and release-blocking subsets overlap. A scenario can be in both.',
    'One model has been measured, and the scenarios are hand-written.',
    'Nobody has reviewed the replies for how natural they sound.',
    'The full test run has one known failing check, a stale recorded value that doesn’t affect behaviour.',
  ],
}

export const concieraWalkthrough: CaseWalkthrough = {
  anchor: 'walkthrough',
  place: { before: 'scope-and-limitations' },
  label: 'Walkthrough',
  heading: 'Product walkthrough',
  intro: 'Screenshots of the live demo, taken in December 2026. The clinic and the patient are fictional.',
  shots: [
    {
      title: 'The patient confirms one exact visit',
      body: 'After the day, the time and the patient’s details, the receptionist reads the visit back and waits. Until Confirm is tapped, the clinic’s calendar stays empty.',
      image: {
        src: '/case-media/conciera/demo-chat-confirmation.png',
        alt: 'Chat with a fictional clinic. The assistant asks “Confirm the booking? Consultation 29 December, 9:00 AM to 9:30 AM”, with Confirm and Decline buttons underneath.',
        width: 1140,
        height: 1264,
        presentation: 'screenshot',
      },
    },
    {
      title: 'The visit appears in the clinic’s calendar',
      body: 'After the yes, the visit is saved once and shows up on the clinic’s side, with the patient’s name masked.',
      image: {
        src: '/case-media/conciera/demo-calendar-booked.png',
        alt: 'The demo clinic’s calendar after the booking: Tuesday 29 December, 09:00, Consultation, just booked, with the patient’s name masked.',
        width: 994,
        height: 526,
        presentation: 'screenshot',
      },
    },
  ],
}
