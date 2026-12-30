// Turns a text into its SHA-256 fingerprint. It runs only on the server, and it must not change the text.
import { createHash } from 'node:crypto'
import type { Document } from './types'

/** The SHA-256 of the heading and the text. Two equal texts always give the same one. */
export const fingerprint = ({ heading, text }: Pick<Document, 'heading' | 'text'>) =>
  createHash('sha256').update(`${heading}\n${text}`).digest('hex')
