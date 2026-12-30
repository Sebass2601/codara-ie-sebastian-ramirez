// Shows how many faults the campaign made and how many the guard found. It must only show the numbers of the engine.
import type { Campaign } from '../engine/campaign'
import styles from './CampaignTable.module.css'

/** One row for each kind of fault, and the healthy runs at the end. */
export function CampaignTable({ campaign: { faults, healthy } }: { campaign: Campaign }) {
  const total = (key: 'injected' | 'found') => faults.reduce((sum, fault) => sum + fault[key], 0)
  return (
    <div className={styles.campaign}>
      <h3>
        Then, one fault in every possible place: {total('found')} of {total('injected')} found
      </h3>
      <p>
        A rehearsal breaks one chosen thing. This campaign breaks each contract, each page, each fact and each sentence, one at a
        time, for two invented clients. It also runs {healthy.runs} healthy readings, because a guard that always complains would find everything too. In most
        of them, the source publishes more while PIOS reads.
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">What was broken</th>
            <th scope="col">Made</th>
            <th scope="col">Found</th>
            <th scope="col">Solved</th>
          </tr>
        </thead>
        <tbody>
          {faults.map(({ id, breaks, injected, found, solved }) => (
            <tr key={id}>
              <th scope="row">{breaks}</th>
              <td>{injected}</td>
              <td>{found}</td>
              <td>{solved}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">Nothing. False alarms in {healthy.runs} healthy readings</th>
            <td colSpan={3}>{healthy.falseAlarms}</td>
          </tr>
        </tbody>
      </table>
      <small>
        Solved means recovered, corrected, or held and marked for a person. The guard finds the faults that we know how to make. It
        does not prove that no others exist.
      </small>
    </div>
  )
}
