import { useState } from 'react'
import type { FormEvent } from 'react'

const CONTACT_EMAIL = 'joeymcveigh150@gmail.com'
const FORM_NAME = 'walkthrough'

function encodeForm(form: HTMLFormElement) {
  const formData = new FormData(form)
  const body = new URLSearchParams()
  body.set('form-name', FORM_NAME)
  for (const [key, value] of formData.entries()) {
    body.append(key, String(value))
  }
  return body.toString()
}

export function Contact() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encodeForm(event.currentTarget),
      })

      if (!response.ok) {
        throw new Error(`Form submission failed (${response.status})`)
      }

      setSent(true)
    } catch {
      setError(
        `Something went wrong sending the form. Email us directly at ${CONTACT_EMAIL} and we’ll follow up.`,
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="section-kicker">Contact</p>
          <h1>Request a free walkthrough.</h1>
          <p>
            Tell us a little about the home, your timeline, and what “done” looks like.
            We’ll follow up to schedule a visit across Portland metro or the Willamette Valley.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0.5rem' }}>
        <div className="container">
          {sent ? (
            <div className="form-success reveal">
              <strong>Thanks — your walkthrough request is in.</strong>
              <p style={{ margin: '0.6rem 0 0' }}>
                We’ll get back to you soon. Prefer to talk now? Email{' '}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </p>
            </div>
          ) : (
            <form
              className="form reveal"
              name={FORM_NAME}
              method="POST"
              data-netlify="true"
              data-netlify-honeypot="bot-field"
              onSubmit={handleSubmit}
            >
              <input type="hidden" name="form-name" value={FORM_NAME} />
              <p className="honeypot" aria-hidden="true">
                <label>
                  Don’t fill this out if you’re human:
                  <input name="bot-field" tabIndex={-1} autoComplete="off" />
                </label>
              </p>
              <div className="form-row">
                <label>
                  Your name
                  <input name="name" required placeholder="Alex Rivera" />
                </label>
                <label>
                  Phone
                  <input name="phone" type="tel" placeholder="(503) 555-0130" />
                </label>
              </div>
              <label>
                Email
                <input name="email" type="email" required placeholder="you@email.com" />
              </label>
              <div className="form-row">
                <label>
                  City / neighborhood
                  <input name="city" required placeholder="Beaverton, Lake Oswego, SE Portland…" />
                </label>
                <label>
                  Timeline
                  <select name="timeline" defaultValue="2-4 weeks">
                    <option>ASAP</option>
                    <option>2-4 weeks</option>
                    <option>1-2 months</option>
                    <option>Flexible</option>
                  </select>
                </label>
              </div>
              <label>
                What’s going on with the home?
                <textarea
                  name="details"
                  required
                  placeholder="Downsizing, probate, listing soon, partial clear, etc."
                />
              </label>
              {error ? <p className="form-error">{error}</p> : null}
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send walkthrough request'}
              </button>
              <p className="form-note">
                Prefer email? Reach us at{' '}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </p>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
