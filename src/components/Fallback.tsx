import type { ReactElement } from 'react'

/**
 * v2.12.11: the plain, self-contained screen used when something goes wrong:
 * an address that does not exist (src/app/(frontend)/not-found.tsx), a page
 * that fails in the browser (error.tsx) and a failure of the whole layout
 * (src/app/global-error.tsx). It carries its own styles and needs no script,
 * no font and no picture to show, so it can never come up blank. Every link is
 * a plain link, so tapping one loads a fresh copy of the site.
 */
export const FALLBACK_CSS = `
.tnc-fb{min-height:100vh;min-height:100svh;margin:0;display:flex;align-items:center;justify-content:center;padding:32px 20px;box-sizing:border-box;
  background:#0B1112;background:radial-gradient(135% 105% at 50% 32%,#172624 0%,#0f1a1a 52%,#080c0d 100%);
  color:#c9d4d6;font-family:Figtree,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:17px;line-height:1.6;text-align:center}
.tnc-fb *{box-sizing:border-box}
.tnc-fb-card{width:100%;max-width:560px}
.tnc-fb-brand{display:block;margin:0 0 28px;font-family:Georgia,"Times New Roman",serif;font-size:22px;letter-spacing:.02em;color:#fff;text-decoration:none}
.tnc-fb-label{display:block;margin:0 0 12px;font-size:12px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:#4FD8D2}
.tnc-fb h1{margin:0 0 14px;font-family:Georgia,"Times New Roman",serif;font-weight:400;font-size:34px;line-height:1.15;color:#fff}
.tnc-fb p{margin:0 0 26px}
.tnc-fb-links{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:0 0 22px;padding:0;list-style:none}
.tnc-fb-links a,.tnc-fb-links button{display:inline-block;min-width:150px;padding:14px 22px;border-radius:999px;border:1px solid rgba(127,246,240,.55);
  background:rgba(127,246,240,.04);color:#7FF6F0;font:600 13px/1.2 Figtree,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;letter-spacing:.16em;
  text-transform:uppercase;text-decoration:none;cursor:pointer}
.tnc-fb-links a.tnc-fb-main{background:#4FD8D2;border-color:#4FD8D2;color:#04292b}
.tnc-fb-call{margin:0;font-size:16px}
.tnc-fb-call a{color:#7FF6F0;font-weight:600;text-decoration:none;white-space:nowrap}
.tnc-fb a:focus-visible,.tnc-fb button:focus-visible{outline:2px solid #7FF6F0;outline-offset:3px}
`

type Props = {
  label: string
  heading: string
  text: string
  phone: string
  phoneHref: string
  practice: string
  /** Shown first when given: "Try again" on the error screens. */
  retry?: { label: string; onClick: () => void }
  /** The plain links offered. Home and Contact unless told otherwise. */
  links?: { label: string; href: string }[]
}

const SITE_LINKS = [{ label: 'Home', href: '/' }, { label: 'Contact', href: '/contact' }]

export function FallbackBody({ label, heading, text, phone, phoneHref, practice, retry, links = SITE_LINKS }: Props): ReactElement {
  return (
    <main className="tnc-fb" id="top">
      <div className="tnc-fb-card">
        <a className="tnc-fb-brand" href={links[0]?.href ?? '/'}>{practice}</a>
        <span className="tnc-fb-label">{label}</span>
        <h1>{heading}</h1>
        <p>{text}</p>
        <ul className="tnc-fb-links">
          {retry ? <li><button type="button" onClick={retry.onClick}>{retry.label}</button></li> : null}
          {links.map((l, i) => (
            <li key={l.href}><a className={i === 0 ? 'tnc-fb-main' : undefined} href={l.href}>{l.label}</a></li>
          ))}
        </ul>
        {phone ? (
          <p className="tnc-fb-call">Or call us on <a href={phoneHref}>{phone}</a></p>
        ) : null}
      </div>
    </main>
  )
}
