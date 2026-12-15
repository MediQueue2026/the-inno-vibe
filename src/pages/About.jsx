import { Link } from 'react-router';
import { Reveal } from '../hooks/useReveal.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useCountUp } from '../hooks/useCountUp.js';
import PageHero, { AnimatedWords } from '../components/PageHero.jsx';
import SpaceBackground from '../components/SpaceBackground.jsx';
import Approach from '../components/Approach.jsx';
import TeamSection from '../components/TeamSection.jsx';
import lockup from '../assets/theinnovibe-brand-lockup.jpg';
import { services } from '../services.js';
import { projects } from '../projects.js';

const values = [
  {
    number: '01',
    title: 'Empathy First',
    subtitle: 'UNDERSTAND BEFORE CODING',
    text: 'We study real workflows and user friction before writing a single line of code.'
  },
  {
    number: '02',
    title: 'Lean & Purposeful',
    subtitle: 'NO ARTIFICIAL BLOAT',
    text: 'Every screen and feature must earn its place by solving a genuine human need.'
  },
  {
    number: '03',
    title: 'Engineered to Last',
    subtitle: 'HIGH RELIABILITY',
    text: 'Clean architecture, thorough testing, and systems built to scale seamlessly.'
  },
  {
    number: '04',
    title: 'Iterative Growth',
    subtitle: 'SHIP & REFINE',
    text: 'We test early with real users, iterate fast, and continuously measure impact.'
  }
];

function Stat({ value, label }) {
  const shown = useCountUp(value);
  return <div><dt>{label}</dt><dd aria-label={String(value)}>{shown}</dd></div>;
}

function AboutOrbit() {
  const stats = [
    { value: services.length, label: 'Services' },
    { value: new Set(projects.map(project => project.domain)).size, label: 'Domains' },
    { value: projects.length, label: 'Products' }
  ];
  return (
    <div className="about-orbit">
      <div className="orbit-stage">
        <span className="orbit-ring orbit-ring-outer" aria-hidden="true"></span>
        <div className="orbit-ring orbit-ring-chips" aria-hidden="true">
          {['Think', 'Build', 'Vibe'].map((word, index) => (
            <span key={word} className={`orbit-chip orbit-chip-${index + 1}`}><span>{word}</span></span>
          ))}
        </div>
        <img
          className="orbit-medallion"
          src={lockup}
          alt="TheInnoVibe logo: a glowing blue light bulb above the TheInnoVibe wordmark and the tagline Think, Build, Vibe"
          width="1000"
          height="1000"
        />
      </div>
      <dl className="about-stats">
        {stats.map(stat => <Stat key={stat.label} {...stat} />)}
      </dl>
    </div>
  );
}

export default function About() {
  usePageTitle('About us');
  return (
    <>
      <SpaceBackground />
      <PageHero
        variant="about"
        eyebrow="ABOUT US"
        crumb="About us"
        title={<><AnimatedWords text="A technology startup" /><br /><span className="gradient-text"><AnimatedWords text="building for real life." start={3} /></span></>}
        actions={<>
          <Link className="button button-primary" to="/domains">See what we build <span aria-hidden="true">→</span></Link>
        </>}
        jumps={[
          { href: '#who-we-are', label: 'Who we are' },
          { href: '#values', label: 'Our values' },
          { href: '#approach', label: 'How we build' },
          { href: '#team', label: 'Our team' }
        ]}
        visual={<AboutOrbit />}
      >
        We turn complex challenges into purposeful digital systems built around people.
      </PageHero>

      <section className="about section-wrap" id="who-we-are">
        <Reveal className="about-intro-col">
          <span className="eyebrow about-eyebrow">
            <span className="about-pulse" aria-hidden="true"></span>
            <span className="section-number">01 /</span> WHO WE ARE
          </span>
          <h2>
            Real challenges.<br />
            Fresh thinking.<br />
            <span className="gradient-text">Engineered into solutions.</span>
          </h2>
          <p className="about-lead">
            We’re TheInnoVibe — a technology studio creating software that simplifies everyday life.
          </p>
          <p className="about-body-text">
            We combine human-centered design and resilient engineering across healthcare, home management, and education to build systems that are genuinely easy to use.
          </p>
          <div className="about-domains-strip">
            <span className="about-domains-label">Focus spaces:</span>
            <span className="about-domain-pill">Healthcare</span>
            <span className="about-domain-pill">Everyday living</span>
            <span className="about-domain-pill">Education</span>
          </div>
        </Reveal>

        <div className="about-direction" id="mission">
          <Reveal as="article" className="info-card mission-card">
            <div className="info-card-top">
              <span className="value-icon" aria-hidden="true">◎</span>
              <span className="info-card-badge">PURPOSE</span>
            </div>
            <h3>Our mission</h3>
            <p>To turn real-world challenges into purposeful software engineered for the people who use it every day.</p>
          </Reveal>
          <Reveal as="article" className="info-card vision-card">
            <div className="info-card-top">
              <span className="value-icon" aria-hidden="true">✧</span>
              <span className="info-card-badge">DIRECTION</span>
            </div>
            <h3>Our vision</h3>
            <p>Everyday digital systems that feel calmer, clearer, and genuinely friction-free.</p>
          </Reveal>
        </div>
      </section>

      <section className="page-section section-wrap" id="values">
        <span className="eyebrow"><span className="section-number">02 /</span> OUR CORE VALUES</span>
        <Reveal className="approach-heading values-section-heading">
          <h2>Principles that guide<br /><span className="gradient-text">every product we build.</span></h2>
          <p>The engineering mindset, ethical standards, and cultural philosophy behind our work.</p>
        </Reveal>
        <div className="about-values-grid">
          {values.map(val => (
            <Reveal as="article" key={val.number} className="about-value-card">
              <div className="about-value-top">
                <span className="about-value-num">{val.number}</span>
                <span className="about-value-sub">{val.subtitle}</span>
              </div>
              <h3>{val.title}</h3>
              <p>{val.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <Approach number="03" />
      <TeamSection number="04" />

      <section className="page-section section-wrap" id="join">
        <div className="card-grid">
          <Reveal as="article" className="info-card closing-card">
            <span className="eyebrow"><span className="status-dot"></span> WORK WITH US</span>
            <h3>Have a project in mind?</h3>
            <p>Tell us the problem you want to solve and who it’s for. You don’t need a technical spec.</p>
            <Link className="button button-primary" to="/#connect">Start a project <span aria-hidden="true">→</span></Link>
          </Reveal>
          <Reveal as="article" className="info-card closing-card">
            <span className="eyebrow"><span className="status-dot"></span> CAREERS & COLLABORATION</span>
            <h3>Want to build with us?</h3>
            <p>We’re always happy to hear from engineers, designers and problem-solvers who care about purposeful technology.</p>
            <a className="button button-secondary" href="mailto:theinnovibe@gmail.com?subject=Joining%20TheInnoVibe">Get in touch <span aria-hidden="true">↗</span></a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
