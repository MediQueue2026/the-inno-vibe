import { Reveal } from '../hooks/useReveal.jsx';
import { faqs } from '../faqs.js';
import { projects } from '../projects.js';

const builds = projects.filter(project => project.liveUrl && !project.landingOnly);

// Native <details> elements: keyboard accessible, and the shared `name` keeps one open at a time.
export default function Faq({ number = '05' }) {
  return (
    <section className="faq section-wrap" id="faq" aria-labelledby="faq-title">
      <Reveal className="faq-intro">
        <span className="eyebrow"><span className="section-number">{number} /</span> FAQ</span>
        <h2 id="faq-title">Questions, <span className="gradient-text">answered.</span></h2>
        <p>What people usually want to know before starting a software project with us.</p>
        <a className="text-link" href="mailto:theinnovibe@gmail.com?subject=Question%20for%20TheInnoVibe">Ask us something else <span aria-hidden="true">↗</span></a>
      </Reveal>
      <Reveal className="faq-list">
        {faqs.map((faq, index) => (
          <details className="faq-item" name="faq" key={faq.question} open={index === 0}>
            <summary><h3>{faq.question}</h3><span className="faq-icon" aria-hidden="true"></span></summary>
            <div className="faq-answer">
              <p>{faq.answer}</p>
              {faq.showBuilds && (
                <ul>
                  {builds.map(project => (
                    <li key={project.id}><a href={project.liveUrl} target="_blank" rel="noopener">{project.title} <span aria-hidden="true">↗</span></a></li>
                  ))}
                </ul>
              )}
            </div>
          </details>
        ))}
      </Reveal>
    </section>
  );
}
