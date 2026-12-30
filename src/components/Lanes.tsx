// Shows what the reader does with each shape of the gazette. It must take every result from the real readers.
import { readShapes, type ShapeRead } from '../engine/gazetteShapes'
import styles from './Lanes.module.css'

type Props = { reader: keyof ShapeRead['saved']; howMany: number }

/** One lane for each shape: its squares go through the reader, or stop before it. */
export function Lanes({ reader, howMany }: Props) {
  return (
    <div className={styles.lanes}>
      <ul>
      {readShapes()
        .slice(0, howMany)
        .map(({ name, notices, saved }) => {
          const passes = saved[reader]
          return (
            <li key={name} data-saved={`${passes} of ${notices}`}>
              <span>{name}</span>
              <span className={styles.lane} aria-hidden="true">
                {Array.from({ length: notices }, (_, index) => (
                  <i key={index} data-passes={index < passes} style={{ animationDelay: `${0.4 + index * 0.16}s` }} />
                ))}
              </span>
              <b>{passes === notices ? 'Saved' : 'Skipped'}</b>
            </li>
          )
        })}
      </ul>
      <small>Invented examples, read by the real reader.</small>
    </div>
  )
}
