import { Link } from 'react-router-dom'

const portrait =
  'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80'

export function About() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="section-kicker">About</p>
          <h1>Two partners, one Oregon estate sale company.</h1>
          <p>
            Fir &amp; Found is Joey McVeigh and his girlfriend building a business around
            something Oregon families need constantly: a calm, competent way to clear a home.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container about-grid">
          <div className="portrait reveal">
            <img
              src={portrait}
              alt="Two people sitting together outdoors"
              width={1200}
              height={1500}
            />
          </div>
          <div className="reveal" style={{ animationDelay: '0.12s' }}>
            <p className="section-kicker">Our story</p>
            <h2 className="section-title">Built as a partnership from day one.</h2>
            <p>
              We’re starting Fir &amp; Found because estate sales sit at the intersection of
              logistics, design sense, and people skills — and those strengths split naturally
              across a two-person team.
            </p>
            <p>
              One of us leans into operations, crowd flow, and the physical side of clearing a house.
              The other leans into client communication, staging, and the details that make a sale
              feel considered instead of chaotic. Together we price, market, and settle every job.
            </p>
            <p>
              We’re based in Oregon and focused on Portland metro and the Willamette Valley —
              close enough to show up in person, careful enough to treat every home like it still
              belongs to a family story.
            </p>
            <blockquote className="quote">
              “We want the end of a houseful of belongings to feel orderly, respectful, and
              financially honest.”
            </blockquote>
            <p style={{ marginTop: '1.75rem' }}>
              <Link to="/plan" className="btn btn-secondary">Read the business plan</Link>
              {' '}
              <Link to="/contact" className="btn btn-primary">Work with us</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
