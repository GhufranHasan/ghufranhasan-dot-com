import { projectBriefUrl } from '@/data/enquiries'

export const mvpBriefPrompts = [
  'Who uses the product?',
  'What is their first task?',
  'What data must persist?',
  'What would make the first release useful?',
  'Which features can wait?',
]

export function formatMvpBrief(answers: readonly string[]) {
  return mvpBriefPrompts
    .map((prompt, index) => `${index + 1}. ${prompt}\n${(answers[index] ?? '').trim()}`)
    .join('\n\n')
}

export function createBriefEmail(answers: readonly string[]) {
  if (
    answers.length !== mvpBriefPrompts.length ||
    answers.some((answer) => !answer.trim() || answer.length > 400)
  ) {
    throw new Error('Please answer all five prompts, using no more than 400 characters each.')
  }
  return `${projectBriefUrl}&body=${encodeURIComponent(formatMvpBrief(answers))}`
}
