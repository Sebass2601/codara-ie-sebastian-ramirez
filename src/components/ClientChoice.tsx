'use client'
// Presents the two invented clients: who they are, what they want and what they read. It must count their real contracts, not repeat a number.
import { inMillions } from '../engine/format'
import { CLIENTS, type ClientId, type Contract } from '../engine/types'
import styles from './ClientChoice.module.css'
import { CLIENT } from './clients'
import type { Plays } from './questions'
import { Square } from './Square'

type Props = {
  contracts: Record<ClientId, Contract[]>
  plays: Record<ClientId, Plays>
  onChoose: (client: ClientId, card: Element) => void
}

/** Two large buttons, one for each client. */
export function ClientChoice({ contracts, plays, onChoose }: Props) {
  return (
    <div className={styles.choice}>
      <h1 tabIndex={-1} data-enter="1">Two companies decide with PIOS. Whose screen do you want to follow?</h1>
      <div className={styles.cards}>
        {CLIENTS.map((client) => {
          const own = contracts[client]
          const worth = own.reduce((sum, { amountEur }) => sum + amountEur, 0)
          const largest = Math.max(...own.map(({ amountEur }) => amountEur))
          return (
            <button type="button" key={client} data-client={client} onClick={(event) => onChoose(client, event.currentTarget)}>
              <span className={styles.name}>{CLIENT[client].name}</span>
              <span className={styles.who}>{CLIENT[client].who} (invented example)</span>
              <span className={styles.goal}>{CLIENT[client].goal}</span>
              <span className={styles.squares}>
                {own.map(({ id }) => (
                  <Square key={id} flies />
                ))}
              </span>
              <span className={styles.facts}>
                <b>{own.length} real public contracts</b>, worth {inMillions(worth)} before tax. The largest is worth {inMillions(largest)}.
                {plays[client]['changed-article'] && ' It also follows an article and a post.'}
              </span>
              <span className={styles.open}>Follow {CLIENT[client].name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
