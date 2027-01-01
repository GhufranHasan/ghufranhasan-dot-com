export function validEmail(value: string) {
  const [local] = value.split('@')
  return value.length <= 254 && local.length <= 64 &&
    !/^\.|\.@|\.\./.test(value) &&
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value)
}

export const tokenPattern = /^[a-f0-9]{64}$/

type Input = { action: 'subscribe'; email: string; website: string } | { action: 'confirm'; token: string }

export async function submit(input: Input): Promise<string> {
  try {
    const response = await fetch('/api/newsletter/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      cache: 'no-store',
      signal: AbortSignal.timeout(55000),
    })
    const { state } = await response.json()
    if (response.ok && ['check_email', 'confirmed', 'suppressed'].includes(state)) return state
    return ['expired', 'invalid', 'limited', 'unavailable'].includes(state) ? state : 'retry'
  } catch {
    return 'retry'
  }
}
