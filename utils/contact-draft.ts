export interface ContactNeed {
  id: string
  title: string
  /** What the first piece of work would be, shown once the need is picked. */
  firstStep: string
}

export interface ContactAnswers {
  need: string
  message: string
}

export const OTHER_NEED: ContactNeed = {
  id: 'other',
  title: 'Something else',
  firstStep: 'Describe it below in your own words.',
}

/** Builds the pickable needs from the homepage services, plus ongoing work and general inquiries. */
export function contactNeeds(services: Array<{ title: string, deliverable: string }>): ContactNeed[] {
  return [
    ...services.map((service, index) => ({
      id: `service-${index}`,
      title: service.title,
      firstStep: `We’d start with ${lowerFirst(service.deliverable)}`,
    })),
    {
      id: 'part-time',
      title: 'Join my team part-time',
      firstStep: 'Tell me about your team, the hours you have in mind and what you’d like me to own.',
    },
    OTHER_NEED,
  ]
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1)
}

export function contactDraft(answers: ContactAnswers, needs: ContactNeed[], email: string) {
  const need = needs.find(item => item.id === answers.need)
  const subject = need && need.id !== OTHER_NEED.id
    ? `Project inquiry: ${need.title}`
    : 'Project inquiry'

  const message = answers.message.trim()
  const body = message ? `Hi Daniel,\n\n${message}` : 'Hi Daniel,'

  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`

  return {
    subject,
    body,
    mailto,
    /** Plain text for the clipboard, with the subject on top. */
    text: `Subject: ${subject}\n\n${body}`,
  }
}
