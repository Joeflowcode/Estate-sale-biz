import { Link } from 'react-router-dom'

const heroImage =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=80'
const stagingImage =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=80'

export function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <img
            src={heroImage}
            alt=""
            width={2000}
            height={1333}
          />
        </div>
        <div className="container hero-content">
          <p className="hero-brand">
            Fir &amp; Found
            <span>Estate Sales</span>
          </p>
          <h1>Oregon homes, cleared with care.</h1>
          <p>
            A couple-run estate sale company helping families across Portland metro
            and the Willamette Valley sell what matters and move forward.
          </p>
          <div className="hero-actions">
            <Link to="/contact" className="btn btn-honey">
              Book a free walkthrough
            </Link>
            <Link to="/sales" className="btn btn-secondary" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.45)' }}>
              See upcoming sales
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="reveal">
            <p className="section-kicker">How we work</p>
            <h2 className="section-title">Full-house care, not a garage sale scramble.</h2>
            <p className="section-lead">
              We sort, research, price, stage, market, and staff your sale — then settle
              the numbers clearly so you can list the house or close the estate.
            </p>
            <ul className="feature-list">
              <li>
                <span className="num">01</span>
                <div>
                  <strong>Walkthrough &amp; plan</strong>
                  <p>We listen first: timeline, keepsakes, and what “done” looks like for your family.</p>
                </div>
              </li>
              <li>
                <span className="num">02</span>
                <div>
                  <strong>Price &amp; present</strong>
                  <p>Boutique staging and researched pricing so buyers see value — and you keep more of it.</p>
                </div>
              </li>
              <li>
                <span className="num">03</span>
                <div>
                  <strong>Sell &amp; settle</strong>
                  <p>Staffed sale days, card/cash checkout, and a clean settlement report with your payout.</p>
                </div>
              </li>
            </ul>
            <p style={{ marginTop: '1.75rem' }}>
              <Link to="/services" className="btn btn-primary">Explore services</Link>
            </p>
          </div>
          <div className="split-visual reveal" style={{ animationDelay: '0.15s' }}>
            <img
              src={stagingImage}
              alt="Warm, staged living room ready for an estate sale"
              width={1400}
              height={933}
            />
          </div>
        </div>
      </section>

      <section className="section band">
        <div className="container">
          <p className="section-kicker">Built for Oregon</p>
          <h2 className="section-title">Local families. Local buyers. No sales-tax surprise.</h2>
          <p className="section-lead">
            Oregon’s lack of statewide sales tax makes in-home estate shopping inviting —
            and our Portland-metro buyer network shows up ready to buy furniture, tools,
            mid-century finds, and everyday household goods.
          </p>
          <div className="process">
            <article>
              <h3>Estate sales</h3>
              <p>Full-service liquidation when a home needs to be emptied with dignity.</p>
            </article>
            <article>
              <h3>Downsizing</h3>
              <p>Moving sales for seniors and families who want help without the overwhelm.</p>
            </article>
            <article>
              <h3>Realtor clears</h3>
              <p>Timed cleanouts so listings go live broom-ready and beautifully empty.</p>
            </article>
            <article>
              <h3>Buyouts</h3>
              <p>Selective offers when speed matters more than maximizing every item.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cta-strip reveal">
          <div>
            <p className="section-kicker">Ready when you are</p>
            <h2 className="section-title">Two people. One clear process.</h2>
            <p className="section-lead" style={{ marginBottom: 0 }}>
              Joey and his partner run Fir &amp; Found together — so you always know who
              is accountable for your home, your timeline, and your payout.
            </p>
          </div>
          <Link to="/about" className="btn btn-secondary">Meet the couple</Link>
        </div>
      </section>
    </>
  )
}
