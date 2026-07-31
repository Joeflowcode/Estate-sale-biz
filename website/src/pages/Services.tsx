import { Link } from 'react-router-dom'

const services = [
  {
    title: 'Full-service estate sales',
    body: 'From walkthrough to settlement: sorting, research pricing, staging, marketing, staffing, and payout reporting.',
  },
  {
    title: 'Downsizing & moving sales',
    body: 'Ideal when someone is transitioning to a smaller home or care setting and needs help deciding what to sell.',
  },
  {
    title: 'Partial home clears',
    body: 'Room-by-room or furniture-focused sales timed with realtor listing dates and staging plans.',
  },
  {
    title: 'Cleanout coordination',
    body: 'After the sale, we coordinate donations and haul-away partners so leftovers do not become your next project.',
  },
  {
    title: 'Buyouts',
    body: 'When timelines are tight, we may offer a wholesale buyout so the home can clear quickly.',
  },
  {
    title: 'Referral partnerships',
    body: 'We work alongside realtors, probate attorneys, fiduciaries, and senior move managers.',
  },
]

export function Services() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="section-kicker">Services</p>
          <h1>Everything between a full house and a clear next chapter.</h1>
          <p>
            Most clients hire us for a complete estate sale. We also flex for downsizing,
            listing deadlines, and selective buyouts when the situation calls for it.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container">
          <div className="service-grid">
            {services.map((service) => (
              <article key={service.title} className="reveal">
                <h3>{service.title}</h3>
                <p>{service.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section band">
        <div className="container">
          <p className="section-kicker">Pricing</p>
          <h2 className="section-title">Transparent fees that protect both sides.</h2>
          <p className="section-lead">
            Industry estate sale commissions often land around 30–40% of gross sales.
            At launch we usually recommend a hybrid model — a modest setup fee plus commission —
            so prep labor is covered and incentives stay aligned.
          </p>
          <div className="process">
            <article>
              <h3>Hybrid</h3>
              <p>$350–$750 setup + 25–35% commission. Our default for most first-year sales.</p>
            </article>
            <article>
              <h3>Commission</h3>
              <p>30–40% of gross for strong inventories when estimates are clear.</p>
            </article>
            <article>
              <h3>Project / hourly</h3>
              <p>Best for low-value or labor-heavy homes where commission alone is unfair.</p>
            </article>
            <article>
              <h3>Buyout</h3>
              <p>One offer based on wholesale value when speed is the priority.</p>
            </article>
          </div>
          <p style={{ marginTop: '2rem' }}>
            <Link to="/contact" className="btn btn-honey">Get a custom proposal</Link>
          </p>
        </div>
      </section>
    </>
  )
}
