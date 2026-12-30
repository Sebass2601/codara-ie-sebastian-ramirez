// Shows the real contract behind the chosen square, with its official link.
import { useEffect, useRef } from 'react'
import { dayAndHour, euros } from '../engine/format'
import type { Contract } from '../engine/types'
import styles from './ContractDetail.module.css'

/** One contract, or an invitation to choose one. */
export function ContractDetail({ contract }: { contract: Contract | null }) {
  const detail = useRef<HTMLDivElement>(null)

  // On a small screen the answer may be out of view. This moves the page only when it is.
  useEffect(() => {
    if (contract) detail.current?.scrollIntoView({ block: 'nearest' })
  }, [contract])

  return (
    <div className={styles.detail} aria-live="polite" ref={detail}>
      {contract ? (
        <div data-enter="1" key={contract.id}>
          <p className={styles.title} lang="es">
            {contract.title}
          </p>
          <p>
            <span lang="es">{contract.body}</span>
            <span>{euros(contract.amountEur)} before tax</span>
            <span>Deadline: {dayAndHour(contract.deadline)}</span>
            <a href={contract.url} target="_blank" rel="noreferrer">
              Open the official page
            </a>
          </p>
        </div>
      ) : (
        <p>Select any square in the list to see the real contract behind it.</p>
      )}
    </div>
  )
}
