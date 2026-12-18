/**
 * v2.12.11: the two rules of the enquiry email that are worth testing on their
 * own (scripts/qa-enquiry.ts): who it goes to, and whether SMTP2GO really took it.
 */

/**
 * Nobody gets the same enquiry twice: each list loses its repeats (case is
 * ignored), and an address that is in both To and CC stays in To only.
 */
export function splitRecipients(to: string[], cc: string[]): { to: string[]; cc: string[] } {
  const seen = new Set<string>()
  const keep = (list: string[]) => list.filter((a) => { const k = a.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true })
  const toList = keep(to)
  return { to: toList, cc: keep(cc) }
}

export type Smtp2goAnswer = {
  request_id?: string
  data?: { succeeded?: number; failed?: number; failures?: unknown[]; error?: string; error_code?: string; email_id?: string }
}

/**
 * v2.12.11: was the email really accepted? Only when SMTP2GO answers 200, says at
 * least one message succeeded AND says none failed. Before this, a 200 with one
 * recipient accepted and another refused counted as sent, and so did any answer
 * that named a success at all. Anything else returns the reason, in a form that
 * is safe to store and to log: SMTP2GO's own code and words, never the key and
 * never the visitor's details.
 */
export function readSendResult(status: number, json: Smtp2goAnswer | null, apiKey = ''): { sent: boolean; reason: string } {
  const d = json?.data ?? {}
  const succeeded = Number(d.succeeded ?? 0)
  const failed = Number(d.failed ?? 0)
  if (status === 200 && succeeded >= 1 && failed === 0) return { sent: true, reason: '' }
  const parts = [`SMTP2GO answered ${status}`]
  if (d.error_code) parts.push(String(d.error_code))
  if (d.error) parts.push(String(d.error))
  if (status === 200) parts.push(`succeeded ${succeeded}, failed ${failed}`)
  const failures = Array.isArray(d.failures) ? d.failures.map((f) => (typeof f === 'string' ? f : JSON.stringify(f))).filter(Boolean) : []
  if (failures.length) parts.push(failures.join('; '))
  if (json?.request_id) parts.push(`request ${json.request_id}`)
  let reason = parts.join(': ').replace(/\s+/g, ' ').trim()
  if (apiKey) reason = reason.split(apiKey).join('[key]')
  return { sent: false, reason: reason.slice(0, 600) }
}
