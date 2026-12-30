'use client'
// Presents the client before its story: who it is, what it wants, and what PIOS must do for it. It must not reveal what will happen.
import { useState } from 'react'
import { day } from '../engine/format'
import type { Contract } from '../engine/types'
import { CLIENT } from './client'
import { ContractDetail } from './ContractDetail'
import styles from './MeetClient.module.css'
import { moveWithArrows } from './moveWithArrows'
import tool from './Tool.module.css'

const ABOUT = [
  { title: 'The client', text: `${CLIENT.who}. It builds for towns, regions and ministries, and each contract is months of work for its people.` },
  { title: 'Its goal', text: 'Find the public works that it can win, and send every offer in time. After the deadline, the best offer is worth nothing.' },
  { title: 'The task of PIOS', text: 'Read the official list, keep every work that is open, and put them on one screen. Nobody has to search page by page.' },
]

type Props = { contracts: Contract[]; written: string; onBack: () => void; onDone: () => void }

/** The first panel of the story. Its squares are the contracts that travel to the next one. */
export function MeetClient({ contracts, written, onBack, onDone }: Props) {
  const [picked, setPicked] = useState<Contract | null>(null)
  return (
    <div className={tool.tool}>
      <h1 className={tool.wide} tabIndex={-1} data-enter="1">
        A company that lives from the works it wins.
      </h1>
      <p className={`${tool.lead} ${tool.wide}`} data-enter="2">
        Every week it decides which public works to compete for, and PIOS is where it looks first. The company is an invented example.
        The contracts are real.
      </p>

      <section className={tool.lane} aria-label="The client and PIOS" data-enter="3">
        <ol className={styles.about}>
          {ABOUT.map(({ title, text }) => (
            <li key={title}>
              <b>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${tool.lane} ${styles.works}`} data-enter="4">
        <p>
          <b>{contracts.length} public works are open to offers</b>
          <span>In the official list of {day(written)}. Each square is one of them, and one of them could be the work of next year.</span>
        </p>
        <div className={styles.squares} role="group" aria-label="The open contracts" onKeyDown={moveWithArrows}>
          {contracts.map((contract) => (
            <button
              type="button"
              key={contract.id}
              data-fly
              aria-label={contract.title}
              aria-pressed={picked?.id === contract.id}
              tabIndex={contract.id === (picked?.id ?? contracts[0].id) ? 0 : -1}
              onClick={() => setPicked(contract)}
            />
          ))}
        </div>
        <div className={styles.detail}>
          <ContractDetail contract={picked} />
        </div>
      </section>

      <div className={tool.controls}>
        <button type="button" onClick={onBack}>
          Back
        </button>
        <button type="button" className={tool.main} onClick={onDone}>
          Begin the story
        </button>
        <p className={styles.before}>This morning, the company opens PIOS and trusts what it sees.</p>
      </div>
    </div>
  )
}
