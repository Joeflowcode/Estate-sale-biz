import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Services } from './pages/Services'
import { Sales } from './pages/Sales'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Plan } from './pages/Plan'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/plan" element={<Plan />} />
      </Route>
    </Routes>
  )
}
