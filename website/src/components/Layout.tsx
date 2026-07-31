import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { BrandMark } from './BrandMark'

const links = [
  { to: '/services', label: 'Services' },
  { to: '/sales', label: 'Sales' },
  { to: '/about', label: 'About' },
  { to: '/plan', label: 'Business Plan' },
  { to: '/contact', label: 'Contact' },
]

export function Layout() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <header className="site-header">
        <div className="container nav">
          <Link to="/" className="brand" onClick={() => setOpen(false)}>
            <BrandMark className="brand-mark" />
            Fir &amp; Found
          </Link>
          <button
            className="nav-toggle"
            type="button"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen((v) => !v)}
          >
            Menu
          </button>
          <nav className={`nav-links${open ? ' open' : ''}`}>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => (isActive ? 'active' : undefined)}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
            <Link to="/contact" className="btn btn-primary" onClick={() => setOpen(false)}>
              Free walkthrough
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="footer-brand">Fir &amp; Found Estate Sales</div>
              <p>
                Couple-run estate sales across Portland metro and the Willamette Valley.
                We clear homes with care, fair pricing, and clean payouts.
              </p>
            </div>
            <div>
              <h3>Explore</h3>
              <p><Link to="/services">Services</Link></p>
              <p><Link to="/sales">Upcoming sales</Link></p>
              <p><Link to="/about">Our story</Link></p>
              <p><Link to="/plan">Business plan</Link></p>
            </div>
            <div>
              <h3>Get in touch</h3>
              <p><Link to="/contact">Request a walkthrough</Link></p>
              <p>Oregon · Portland metro &amp; beyond</p>
              <p>
                <a href="mailto:joeymcveigh150@gmail.com">joeymcveigh150@gmail.com</a>
              </p>
            </div>
          </div>
          <div className="footer-meta">
            <span>© {new Date().getFullYear()} Fir &amp; Found Estate Sales</span>
            <span>Serving families across Oregon</span>
          </div>
        </div>
      </footer>
    </>
  )
}
