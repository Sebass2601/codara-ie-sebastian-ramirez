// Checks how the difference between two sentences is found.
import { expect, test } from 'vitest'
import { wordsThatDiffer } from './format'

test('shows the whole date when only the day has changed', () => {
  expect(wordsThatDiffer('Offers until 29 January 2027.', 'Offers until 15 January 2027.')).toEqual(['29 January 2027', '15 January 2027'])
})

test('shows only the words that are different when they are not a date', () => {
  expect(wordsThatDiffer('It costs two million euros.', 'It costs three million euros.')).toEqual(['two', 'three'])
  expect(wordsThatDiffer('The visit is on Monday.', 'The visit is on Monday at nine.')).toEqual(['Monday.', 'Monday at nine.'])
})
