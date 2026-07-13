import { Link } from 'react-router-dom'

export function Plan() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="section-kicker">Business plan</p>
          <h1>Fir &amp; Found — launch plan for Oregon.</h1>
          <p>
            A practical operating plan for Joey McVeigh and partner: market, pricing,
            Oregon compliance, startup budget, and the first 90 days.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0.25rem' }}>
        <div className="container prose">
          <nav className="plan-toc" aria-label="Plan sections">
            <a href="#summary">1. Executive summary</a>
            <a href="#market">2. Market &amp; competition</a>
            <a href="#offer">3. Services &amp; pricing</a>
            <a href="#oregon">4. Oregon legal checklist</a>
            <a href="#money">5. Startup costs &amp; economics</a>
            <a href="#launch">6. 90-day launch plan</a>
          </nav>

          <h2 id="summary">1. Executive summary</h2>
          <p>
            Fir &amp; Found Estate Sales is a couple-operated estate liquidation company
            serving Portland metro and the Willamette Valley. We organize, price, stage,
            market, and staff estate sales, then settle accounts cleanly.
          </p>
          <ul>
            <li>Low capital model: client home = venue, client belongings = inventory</li>
            <li>Oregon advantage: no statewide sales tax for shoppers</li>
            <li>Year-one target: 18–24 sales, 8–12 referral partners, strong reviews</li>
            <li>Launch pricing default: hybrid setup fee + commission</li>
          </ul>

          <h2 id="market">2. Market &amp; competition</h2>
          <p>
            Demand comes from probate, downsizing, realtor listing clears, and relocation.
            Portland already has established companies — we compete on boutique attention,
            calm process, couple accountability, and clean payouts rather than racing to
            the lowest commission.
          </p>
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>What they need</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Heirs / adult children</td>
                <td>Trust, communication, speed to sell the house</td>
              </tr>
              <tr>
                <td>Seniors downsizing</td>
                <td>Compassion and physical help</td>
              </tr>
              <tr>
                <td>Executors / fiduciaries</td>
                <td>Documented process, insurance, clear accounting</td>
              </tr>
              <tr>
                <td>Realtors</td>
                <td>Reliable timing aligned to listing dates</td>
              </tr>
            </tbody>
          </table>

          <h2 id="offer">3. Services &amp; pricing</h2>
          <p>
            Core offer is full-service estate sales. Add-ons include downsizing sales,
            partial clears, donation/haul coordination, and selective buyouts.
          </p>
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Typical range</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Hybrid</td>
                <td>$350–$750 + 25–35%</td>
                <td>Default at launch</td>
              </tr>
              <tr>
                <td>Commission</td>
                <td>30–40% of gross</td>
                <td>Strong inventory</td>
              </tr>
              <tr>
                <td>Hourly / project</td>
                <td>$40–$85/hr or flat</td>
                <td>Low-value / labor-heavy</td>
              </tr>
              <tr>
                <td>Buyout</td>
                <td>Wholesale offer</td>
                <td>Speed over max return</td>
              </tr>
            </tbody>
          </table>

          <h2 id="oregon">4. Oregon legal checklist</h2>
          <p>
            Oregon does not issue a general statewide business license. Register the LLC,
            then satisfy local city/county requirements and carry proper insurance.
          </p>
          <ul>
            <li>File Oregon LLC with the Secretary of State (~$100) + annual report</li>
            <li>Get an EIN, business bank account, and written operating agreement</li>
            <li>Check city business license / tax registration (e.g., Portland if based there)</li>
            <li>Confirm home-occupation zoning for a home office</li>
            <li>General liability insurance; ask about care/custody coverage; consider a bond</li>
            <li>Use a written contract and settlement statement on every job</li>
            <li>Search the Oregon Business Xpress license directory for activity-specific permits</li>
          </ul>

          <h2 id="money">5. Startup costs &amp; economics</h2>
          <p>
            A lean professional launch typically lands between about <strong>$2,500 and $7,000</strong>
            including LLC, insurance, signage, POS, tables/racks, branding, and a cash reserve.
          </p>
          <p>
            Example unit economics: $12,000 gross sale at 35% commission ≈ $4,200 revenue;
            after ads/helpers/supplies, contribution often lands roughly in the $3,300–$3,800
            range before owner labor — highly dependent on inventory quality.
          </p>

          <h2 id="launch">6. 90-day launch plan</h2>
          <ul>
            <li><strong>Weeks 1–2:</strong> LLC, banking, insurance, contract, Google Business, website live</li>
            <li><strong>Weeks 3–4:</strong> Brand kit, EstateSales profiles, 20 realtor/attorney intros</li>
            <li><strong>Weeks 5–6:</strong> 1–2 pilot sales for process + reviews</li>
            <li><strong>Weeks 7–8:</strong> Case studies and review flywheel</li>
            <li><strong>Weeks 9–12:</strong> Realtor leave-behinds / coffees; aim for 3 booked sales in pipeline</li>
          </ul>

          <p>
            The full printable plan, launch checklist, and financial detail live in the repo at
            {' '}<code>docs/BUSINESS_PLAN.md</code> and <code>docs/LAUNCH_CHECKLIST.md</code>.
          </p>
          <p style={{ marginTop: '2rem' }}>
            <Link to="/contact" className="btn btn-primary">Start with a walkthrough</Link>
          </p>
        </div>
      </section>
    </>
  )
}
