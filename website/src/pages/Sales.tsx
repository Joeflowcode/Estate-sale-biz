import { Link } from 'react-router-dom'

const sales = [
  {
    date: 'Coming soon',
    title: 'Portland metro preview list',
    detail: 'Our public sale calendar will appear here once the first bookings are confirmed.',
    status: 'Building pipeline',
  },
  {
    date: 'Weekends',
    title: 'Typical sale window',
    detail: 'Most Fir & Found sales run Friday–Sunday with a published discount schedule.',
    status: 'Standard format',
  },
  {
    date: 'Shoppers',
    title: 'Join the early list',
    detail: 'Email us to be notified when addresses and photo previews go live.',
    status: 'Notify me',
  },
]

export function Sales() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="section-kicker">Upcoming sales</p>
          <h1>Find your next Oregon estate sale.</h1>
          <p>
            Sale addresses are typically released the morning of day one for security.
            Check back here, or ask to be added to our shopper notes.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0.5rem' }}>
        <div className="container">
          <div className="sale-list">
            {sales.map((sale, index) => (
              <article
                key={sale.title}
                className="sale-row"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className="sale-date">{sale.date}</div>
                <div>
                  <h3>{sale.title}</h3>
                  <p>{sale.detail}</p>
                </div>
                <div className="pill">{sale.status}</div>
              </article>
            ))}
          </div>

          <div className="cta-strip" style={{ marginTop: '3rem' }}>
            <div>
              <h2 className="section-title">Hosting a sale instead?</h2>
              <p className="section-lead" style={{ marginBottom: 0 }}>
                If you need a home cleared in Oregon, start with a free walkthrough.
              </p>
            </div>
            <Link to="/contact" className="btn btn-primary">Request a walkthrough</Link>
          </div>
        </div>
      </section>
    </>
  )
}
