'use client'
// Joins the panel of squares with the details of the chosen one.
import { useState } from 'react'
import type { Scene } from '../engine/story'
import type { ClientId, Contract } from '../engine/types'
import { Board } from './Board'
import { ContractDetail } from './ContractDetail'

type Props = { client: ClientId; contracts: Contract[]; scene: Scene }

/** The contracts of one client, where any square can be chosen. */
export function ContractsStage({ client, contracts, scene }: Props) {
  const [picked, setPicked] = useState<Contract | null>(null)
  return (
    <>
      <Board client={client} contracts={contracts} scene={scene} picked={picked} onPick={setPicked} />
      <ContractDetail contract={picked} />
    </>
  )
}
