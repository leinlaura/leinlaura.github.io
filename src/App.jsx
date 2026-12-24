import { Routes, Route } from 'react-router-dom'
import { ABOUT }    from './data/about'
import { PROJECTS } from './data/projects'
import { DEMOS }    from './data/demos'

import Header        from './components/Header'
import Hero          from './components/Hero'
import Projects      from './components/Projects'
import Harness       from './components/Harness'
import Lab           from './components/Lab'
import ProjectDetail from './components/ProjectDetail'
import DemoDetail    from './components/DemoDetail'
import AiBrief       from './components/AiBrief'

function MainLayout() {
  return (
    <>
      <Header name={ABOUT.name} links={ABOUT.links} />
      <Hero   name={ABOUT.name} tagline={ABOUT.tagline} bio={ABOUT.bio} stats={ABOUT.stats} />
      <Projects projects={PROJECTS} />
      <Harness />
      <Lab demos={DEMOS} />
      <footer className="site-foot">{'// eof'}</footer>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/"              element={<MainLayout />} />
      <Route path="/project/:slug" element={<ProjectDetail />} />
      <Route path="/demo/:slug"    element={<DemoDetail />} />
      <Route path="/ai"            element={<AiBrief />} />
    </Routes>
  )
}
