// Draws the way of a piece of information through PIOS, and where the guard would sit. It must say which parts we only suppose.
import styles from './Pipeline.module.css'
import type { Shape } from './questions'
import { Square } from './Square'

type Part = { name: string; text: string; basis: 'published' | 'supposed' | 'added'; shape: Shape | 'fine' | 'corrected' }

const BASIS = { published: 'Codara says so', supposed: 'We suppose it', added: 'We add it' }

const PARTS: Part[] = [
  { name: 'Sources', text: 'Official gazettes, press, social media and websites.', basis: 'published', shape: 'fine' },
  { name: 'Reading jobs', text: 'Programs that run at fixed hours and bring what is new.', basis: 'supposed', shape: 'missing' },
  { name: 'Saved notes', text: 'All that was read, with date and version, in each client’s own database.', basis: 'published', shape: 'missing' },
  { name: 'Audit gate', text: 'Compares with the source, recovers what is missing, and opens only with proof.', basis: 'added', shape: 'corrected' },
  { name: 'Intelligence Engine', text: 'Compares what is new with the usual numbers, to find early signals.', basis: 'published', shape: 'corrected' },
  { name: 'The client', text: 'A person opens the source of each alert, and confirms or dismisses it.', basis: 'published', shape: 'corrected' },
]

const SQUARES = [0, 1, 2, 3, 4, 5, 6, 7]
const LOST = 3

/** The pipeline, with the same eight items in each part. */
export function Pipeline() {
  return (
    <div className={styles.pipeline}>
      <ol>
        {PARTS.map(({ name, text, basis, shape }) => (
          <li key={name} data-part={name} data-basis={basis}>
            <span className={styles.squares}>
              {SQUARES.map((order) => (
                <Square key={order} flies order={order} shape={order >= SQUARES.length - LOST ? shape : 'fine'} />
              ))}
            </span>
            <b>{name}</b>
            <span>{text}</span>
            <small>{BASIS[basis]}</small>
          </li>
        ))}
      </ol>
      <p className={styles.back}>The guard also walks the source on its own, so a mistake of the reader cannot fool it.</p>
    </div>
  )
}
