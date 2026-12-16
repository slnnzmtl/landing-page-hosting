/**
 * LinkedIn recommendations, word for word (grammar slips included).
 * `pull` is the sentence shown in large type before a review is opened, and
 * must appear exactly in `paragraphs`. Leave it out to show a short review whole.
 */
export interface Review {
  id: string
  name: string
  role: string
  context: string
  pull?: string
  paragraphs: string[]
}

export const reviews: Review[] = [
  {
    id: 'ariel-hellwitz',
    name: 'Ariel Hellwitz',
    role: 'Sr. Product Manager, Upwork',
    context: 'Same team · May 2026',
    pull: 'He brought a practitioner\'s eye to product conversations, flagging UX considerations early enough to actually act on them rather than patch them later.',
    paragraphs: [
      'I enjoyed my time partnering with Daniel Kazansky as the primary front end engineer on the Partner Certified Talent initiative at Upwork, where he brought a level of ownership and proactivity to the role that went beyond execution.',
      'What stood out most about Daniel was his commitment to quality and ability to issue spot/surface solutions. When challenges arose, he came to the table with options, regularly surfacing potential improvements to the user experience that the team hadn\'t yet identified. For a product centered on freelancers claiming Partner Certified Talent status, that kind of front end instinct mattered enormously. The experience had to feel intuitive and credible, and Daniel understood that.',
      'That proactive mindset made him an exceptional thought partner throughout the initiative. He brought a practitioner\'s eye to product conversations, flagging UX considerations early enough to actually act on them rather than patch them later. It made the collaboration feel genuinely two-directional and kept the quality of the experience high.',
      'Daniel is the kind of front end engineer who makes a product better not just through the code he ships, but through the perspective he brings to the table. Any team building consumer-facing experiences would be fortunate to have him.',
    ],
  },
  {
    id: 'ahmed-elsallamy',
    name: 'Ahmed ElSallamy',
    role: 'Senior Software Engineer',
    context: 'Managed Daniel · May 2026',
    pull: 'He has a rare ability to onboard quickly across different parts of a system and consistently deliver high-quality code under strict deadlines.',
    paragraphs: [
      'Daniel is a standout engineer who I had the privilege of partnering with on Upwork’s Reputation team. The projects we delivered together directly impacted millions of freelancers, and Daniel was a driving force behind that success.',
      'He has a rare ability to onboard quickly across different parts of a system and consistently deliver high-quality code under strict deadlines.',
      'He is smart, diligent, and the ultimate team player. He possesses a strong growth mindset, constantly seeking out feedback to refine his skills and elevate his work. Furthermore, Daniel was always looking for ways to unblock our team and willing to step in and help wherever necessary. He is a great engineer, a wonderful friend, and an absolute asset to any organization.',
    ],
  },
  {
    id: 'alexei-iudin',
    name: 'Alexei Iudin',
    role: 'AI Product Builder, ex-Upwork',
    context: 'Managed Daniel · June 2025',
    pull: 'I would recommend Daniel as a technically strong developer with great communication skills.',
    paragraphs: [
      'I had a chance to work with Daniel on a peer-to-peer platform. Daniel was responsible for developing and supporting the UI kit components based on Vue that other developers used on the project.',
      'This position required strong technical skills with a deep knowledge of the Vue framework and browser optimization techniques. The communication with Daniel was effortless it was very easy to find common ground and be effective with the project\'s progress.',
      'I would recommend Daniel as a technically strong developer with great communication skills.',
    ],
  },
  {
    id: 'alexandros-orfanoudakis',
    name: 'Alexandros Orfanoudakis',
    role: 'Software engineer, Upwork',
    context: 'Same team · May 2026',
    pull: 'He always delivered high quality work and was impactful from the moment he joined.',
    paragraphs: [
      'Had the pleasure of briefly working with Daniel at Upwork. He always delivered high quality work and was impactful from the moment he joined. Beyond his technical skills, he was genuinely a pleasure to collaborate with and built a great team environment.',
      'Hope to cross paths again Daniel!',
    ],
  },
  {
    id: 'sofiia-ovcharenko',
    name: 'Sofiia Ovcharenko',
    role: 'Digital Business Development Manager',
    context: 'Managed Daniel · July 2025',
    pull: 'Daniel is easy to work with, professional, and stays calm even when things get stressful.',
    paragraphs: [
      'I had the pleasure of working with Daniel, and I can confidently say they are a very responsible and reliable person. Always on time, always ready to help, and always delivering good results.',
      'Daniel is easy to work with, professional, and stays calm even when things get stressful. A great team player and someone you can count on.',
    ],
  },
  {
    id: 'victor-masin',
    name: 'Victor Masin',
    role: 'Co-Founder, Always Wonder',
    context: 'Different companies · May 2026',
    paragraphs: [
      'Had a pleasure to work with Daniel. Super professional, fast. He could support us to resolve complex problem.',
    ],
  },
]

export interface ReviewPart {
  text: string
  pulled: boolean
}

/** Split a paragraph around the pulled sentence, so the full text can highlight it. */
export function reviewParts(paragraph: string, pull?: string): ReviewPart[] {
  const at = pull ? paragraph.indexOf(pull) : -1
  if (!pull || at < 0) return [{ text: paragraph, pulled: false }]
  return [
    { text: paragraph.slice(0, at), pulled: false },
    { text: pull, pulled: true },
    { text: paragraph.slice(at + pull.length), pulled: false },
  ].filter(part => part.text)
}
