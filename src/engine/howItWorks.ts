// The short technical note of each scene. It must say "In a real PIOS" for anything that this demo does not do.

/** A note that explains how one step works, for a reader who does not write code. */
export type Note = { title: string; text: string }

const TEAM = 'What the team does with it'

/** The notes of the story of the contracts. */
export const LIST_NOTES = {
  source: {
    title: 'Where the data comes from',
    text: 'The source publishes its list as open data, in files that a program can read. Each contract has its own id. This demo reads a saved copy of the real list.',
  },
  stopped: {
    title: 'How pages get lost',
    text: 'A program asks for one page after another. If it stops halfway, what it has still looks like a finished list. In this demo, the cut is made on purpose.',
  },
  bookmark: {
    title: 'How the reader knows where to stop',
    text: 'It keeps a bookmark: the newest update saved last time. It reads from the newest page back to that point.',
  },
  noAlarm: {
    title: 'Why no alarm goes off',
    text: 'Usual alarms look for errors. Here the program ended normally and saved valid contracts, so there is no error to find.',
  },
  noProof: {
    title: 'Why this is not proof yet',
    text: 'Ending without an error does not show that everything arrived. Only a comparison with the source can show it.',
  },
  recovered: {
    title: 'How it gets them back',
    text: 'It knows the page of each missing id, so it asks only for those pages. Then it compares the ids again, because trying is not proof.',
  },
  team: {
    title: TEAM,
    text: 'A client cannot repair a reader. The team can: it finds the cause, corrects it and repeats the failure in a drill. Then every client gets the better version.',
  },
} satisfies Record<string, Note>

/** When the guard checks a list, with the numbers of this reading. */
export const comparedNote = (published: number, saved: number): Note => ({
  title: 'When and how it checks',
  text: `In a real PIOS, it would run after every reading. It walks the list on its own, back to the last known update, and compares ids: ${published} published, ${saved} saved.`,
})

/** The notes of the stories of one saved text. */
export const TEXT_NOTES = {
  source: {
    title: 'Where the text comes from',
    text: 'In a real PIOS, this would be a public page or an official feed. In this demo, the text is a saved file.',
  },
  copied: {
    title: 'What the copy needs',
    text: 'In a real PIOS, it would be saved with its address and the time of the visit. With them, a program can find the same original again.',
  },
  schedule: {
    title: 'When the guard goes back',
    text: 'It does not watch all day. In a real PIOS, it could visit a new text every hour, and an older one once a day. It would also check before an alert uses the text.',
  },
  noVisit: {
    title: 'Why nobody finds out',
    text: 'A saved copy does not update itself. If no program goes back to the original, any difference stays hidden.',
  },
  compared: {
    title: 'How it finds the change',
    text: 'It splits both texts into sentences and looks for the ones that do not match. In a real PIOS, it would compare only when the page is not identical to the last visit.',
  },
  gone: {
    title: 'How it knows',
    text: 'A website answers with a code. 404 or 410 means that the page is not there. An error or silence proves nothing. In a real PIOS, it would ask again before saying so.',
  },
  noAnswer: {
    title: 'Why it does not guess',
    text: 'The problem may be the connection, or the website itself. In a real PIOS, it would try again later.',
  },
  team: {
    title: TEAM,
    text: 'The client decides about this text. The team looks for the pattern: if a source changes often, the guard should visit it more often, for every client that uses it.',
  },
} satisfies Record<string, Note>
