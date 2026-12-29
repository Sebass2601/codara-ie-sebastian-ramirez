// Draws one square for each contract, above the hour it was updated. It must not say what a reader saw or missed.
import styles from './ContractsByHour.module.css'

type Contract = { id: string; updated: string }

/** Groups contracts by the hour they were updated, from the first hour to the last. */
export function groupByHour(contracts: Contract[]) {
  if (contracts.length === 0) return []
  const hourOf = (contract: Contract) => Number(contract.updated.slice(11, 13))
  const hours = contracts.map(hourOf)
  const first = Math.min(...hours)
  const last = Math.max(...hours)

  // Quiet hours stay in the row, so that the distance between columns is honest.
  return Array.from({ length: last - first + 1 }, (_, index) => {
    const hour = first + index
    return { hour, ids: contracts.filter((contract) => hourOf(contract) === hour).map(({ id }) => id) }
  })
}

/** A picture of the saved copy, with one square for each contract. */
export function ContractsByHour({ contracts }: { contracts: Contract[] }) {
  return (
    <figure className={styles.figure}>
      {/* Screen readers get the caption: a hundred unnamed squares would only be noise. */}
      <div className={styles.hours} aria-hidden="true">
        {groupByHour(contracts).map(({ hour, ids }) => (
          <div className={styles.hour} key={hour}>
            <div className={styles.stack}>
              {ids.map((id) => (
                <i className={styles.square} data-contract={id} key={id} />
              ))}
            </div>
            <span className={styles.label}>
              {hour}
              <span className={styles.minutes}>:00</span>
            </span>
          </div>
        ))}
      </div>
      <figcaption className={styles.caption}>
        Each square is a real public contract, above the hour it was updated.
      </figcaption>
    </figure>
  )
}
