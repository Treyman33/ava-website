import { Routes, Route } from "react-router-dom"
import { lazy, Suspense } from 'react'
import Home from './pages/Home.jsx'
import AboutMe from './pages/AboutMe.jsx'
import Lessons from './pages/Lessons.jsx'
import Testimonials from './pages/Testimonials.jsx'
import FAQs from './pages/FAQs.jsx'
import ScrollToTop from "./components/ScrollToTop.jsx";
const BudgetApp = lazy(() => import('./budget/BudgetApp.jsx'))

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutMe />} />
        <Route path="/lessons" element={<Lessons />} />
        <Route path="/testimonials" element={<Testimonials />} />
        <Route path="/FAQs" element={<FAQs />} />
        <Route path="/budget/*" element={<Suspense fallback={<p>Loading…</p>}><BudgetApp /></Suspense>} />
      </Routes>
    </>
  )
}
export default App
