// One square, which is one real thing. Its shape says what is wrong with it.
import type { CSSProperties } from 'react'
import type { Shape } from './questions'
import styles from './Square.module.css'

type Props = { shape?: Shape | 'fine' | 'corrected' | 'away'; order?: number; id?: string; flies?: boolean }

/** A square. `order` makes a group change one after another, and `flies` lets it travel to the next screen. */
export function Square({ shape = 'fine', order = 0, id, flies = false }: Props) {
  return (
    <i
      aria-hidden="true"
      className={styles.square}
      data-shape={shape}
      data-id={id}
      data-fly={flies || undefined}
      style={{ '--order': order } as CSSProperties}
    >
      <i />
    </i>
  )
}
