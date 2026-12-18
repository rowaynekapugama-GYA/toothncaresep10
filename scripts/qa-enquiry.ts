/**
 * v2.12.11: the two rules of the enquiry email, checked without sending anything.
 *   npm run qa:enquiry
 * 1. An enquiry counts as emailed only when SMTP2GO answers 200, says at least one
 *    message succeeded and says none failed.
 * 2. Nobody is sent the same enquiry twice: To and CC are each free of repeats, and
 *    an address in both stays in To.
 */
import { readSendResult, splitRecipients } from '../src/lib/enquiry-send'

let failed = 0
const ok = (name: string, pass: boolean) => { console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`); if (!pass) failed++ }
const KEY = 'api-TESTKEY0000000000000000000000'

ok('200, succeeded 1, failed 0: sent', readSendResult(200, { data: { succeeded: 1, failed: 0, failures: [] } }).sent)
ok('200, succeeded 2, failed 0: sent', readSendResult(200, { data: { succeeded: 2, failed: 0 } }).sent)
ok('200, succeeded 1, failed 1: NOT sent', !readSendResult(200, { data: { succeeded: 1, failed: 1, failures: ['someone@example.com'] } }).sent)
ok('200, succeeded 0, failed 1: NOT sent', !readSendResult(200, { data: { succeeded: 0, failed: 1 } }).sent)
ok('200, succeeded 0, failed 0: NOT sent', !readSendResult(200, { data: { succeeded: 0, failed: 0 } }).sent)
ok('200 with no data: NOT sent', !readSendResult(200, {}).sent && !readSendResult(200, null).sent)
ok('201 with succeeded 1: NOT sent (only 200 counts)', !readSendResult(201, { data: { succeeded: 1, failed: 0 } }).sent)
ok('400 with an error: NOT sent', !readSendResult(400, { data: { error: 'Sender domain not verified', error_code: 'E_ApiResponseCodes.NON_VALIDATING_IN_PAYLOAD' } }).sent)
ok('401: NOT sent', !readSendResult(401, { data: { error: 'The API Key passed was not valid', error_code: 'E_ApiResponseCodes.API_KEY_INVALID' } }).sent)
const r = readSendResult(400, { request_id: 'abc-123', data: { error: `Sender domain not verified for key ${KEY}`, error_code: 'E_ApiResponseCodes.NON_VALIDATING_IN_PAYLOAD' } }, KEY)
ok('the reason names the status, the code, the message and the request', /answered 400/.test(r.reason) && /NON_VALIDATING_IN_PAYLOAD/.test(r.reason) && /Sender domain not verified/.test(r.reason) && /abc-123/.test(r.reason))
ok('the reason never holds the key', !r.reason.includes(KEY) && r.reason.includes('[key]'))
const p = readSendResult(200, { data: { succeeded: 1, failed: 1, failures: ['reception@example.com'] } })
ok('a part failure says how many and who SMTP2GO refused', /succeeded 1, failed 1/.test(p.reason) && /reception@example\.com/.test(p.reason))
ok('the reason is never longer than 600 characters', readSendResult(500, { data: { error: 'x'.repeat(5000) } }).reason.length <= 600)

const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
ok('To reception, CC GYA', eq(splitRecipients(['reception@x.au'], ['gya@y.com']), { to: ['reception@x.au'], cc: ['gya@y.com'] }))
ok('an address in both lists stays in To only', eq(splitRecipients(['reception@x.au', 'gya@y.com'], ['gya@y.com']), { to: ['reception@x.au', 'gya@y.com'], cc: [] }))
ok('case is ignored when comparing', eq(splitRecipients(['Reception@X.au'], ['reception@x.AU', 'gya@y.com']), { to: ['Reception@X.au'], cc: ['gya@y.com'] }))
ok('repeats inside a list are dropped', eq(splitRecipients(['a@x.au', 'a@x.au'], ['b@y.com', 'B@y.com']), { to: ['a@x.au'], cc: ['b@y.com'] }))
ok('no CC is fine', eq(splitRecipients(['a@x.au'], []), { to: ['a@x.au'], cc: [] }))

console.log(failed ? `\n${failed} enquiry check${failed === 1 ? '' : 's'} failed` : '\nenquiry email rules: all checks passed')
process.exit(failed ? 1 : 0)
