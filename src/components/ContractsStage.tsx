'use client'
// Joins the panel of squares with the details of the chosen one.
import { useState } from 'react'
import type { Scene } from '../engine/story'
import type { Contract } from '../engine/types'
import { Board } from './Board'
import { ContractDetail } from './ContractDetail'

type Props = { contracts: Contract[]; scene: Scene }

/** The contracts of the client, where any square can be chosen. */
export function ContractsStage({ contracts, scene }: Props) {
  const [picked, setPicked] = useState<Contract | null>(null)
  return (
    <>
      <Board contracts={contracts} scene={scene} picked={picked} onPick={setPicked} />
      <ContractDetail contract={picked} />
    </>
  )
}
