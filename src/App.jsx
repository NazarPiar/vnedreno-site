import Brest from './components/Brest.jsx';
import Calculator from './components/Calculator.jsx';
import Contact from './components/Contact.jsx';
import Faq from './components/Faq.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Process from './components/Process.jsx';
import Security from './components/Security.jsx';
import Services from './components/Services.jsx';
import Solutions from './components/Solutions.jsx';
import Ticker from './components/Ticker.jsx';
import Page from './Page.jsx';
import { useReveal, useSpotlight } from './hooks.js';
import { notFoundPage, pageByPath } from './pages.js';

function Landing() {
  useReveal();
  useSpotlight();

  return (
    <div className="page" id="top">
      <Header />
      <main id="main">
        <Hero />
        <Ticker />
        <Solutions />
        <Services />
        <Brest />
        <Process />
        <Calculator />
        <Security />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

function normalizePath(path) {
  const clean = path.replace(/\/index\.html$/, '/').replace(/^\/404\.html$/, '/404/');
  return clean.endsWith('/') ? clean : `${clean}/`;
}

export default function App({ path = '/' }) {
  const normalized = normalizePath(path);
  const page = pageByPath[normalized] || (normalized === '/' ? pageByPath['/'] : notFoundPage);
  if (page.type === 'home') return <Landing />;
  return <Page page={page} />;
}
