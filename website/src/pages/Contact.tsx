import { useState } from 'react'
import type { FormEvent } from 'react'

export function Contact() {
  const [sent, setSent] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSent(true)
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
              <strong>Thanks — your walkthrough request is ready to send.</strong>
              <p style={{ margin: '0.6rem 0 0' }}>
                This demo form stays on-site for now. Email
                {' '}<a href="mailto:hello@firandfound.example">hello@firandfound.example</a>
                {' '}or replace this form with Formspree, Basin, or your own backend before launch.
              </p>
            </div>
          ) : (
            <form className="form reveal" onSubmit={handleSubmit}>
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
              <button type="submit" className="btn btn-primary">
                Send walkthrough request
              </button>
              <p className="form-note">
                Prefer email? Reach us at hello@firandfound.example — replace with your real inbox before launch.
              </p>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
