import { Reveal } from '../hooks/useReveal.jsx';
import { whatsappUrl } from '../whatsapp.js';

const EMAIL = 'theinnovibe@gmail.com';
// A promise shown next to the call to action. Only change it to something the team
// can reliably keep: a missed promise costs more trust than no promise.
const RESPONSE_TIME = '1 business day';

const steps = [
  { title: 'Share the vision', text: 'Tell us the problem you want to solve and who it is for.' },
  { title: 'Scope the roadmap', text: 'We map the clearest, most effective path from concept to release.' },
  { title: 'Build & launch', text: 'We design, engineer, and deploy — then iterate with you.' }
];

const values = ['Ideas', 'Technology', 'People', 'Solutions'];

// Final call to action, shown once at the end of the home page.
export default function Connect() {
  return (
    <section className="connect" id="connect" aria-labelledby="connect-title">
      <div className="connect-bg" aria-hidden="true"></div>

      <Reveal className="connect-panel section-wrap">
        <div className="connect-copy">
          <span className="eyebrow connect-eyebrow">
            <span className="connect-pulse" aria-hidden="true"></span>
            LET&apos;S BUILD TOGETHER
          </span>
          <h2 id="connect-title">
            Have an idea <span className="connect-gradient">worth building?</span>
          </h2>
          <p className="connect-lead">
            Tell us about your project. We&apos;ll help turn your idea into a polished, high-performing digital product.
          </p>
          <div className="connect-buttons">
            <a className="button button-primary" href={`mailto:${EMAIL}?subject=New%20project%20enquiry`}>
              Start a Project <span aria-hidden="true">&rarr;</span>
            </a>
            {whatsappUrl && (
              <a className="button button-secondary" href={whatsappUrl} target="_blank" rel="noopener">
                Chat on WhatsApp <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
          <ul className="connect-assurances" aria-label="What happens after you get in touch">
            <li><span className="connect-assurance-dot" aria-hidden="true"></span><span>We reply within <strong>{RESPONSE_TIME}</strong></span></li>
          </ul>
        </div>

        <ol className="connect-steps" aria-label="How we work together">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="connect-step-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="connect-values" aria-label="What we bring together">
          {values.map(value => <span key={value}>{value}</span>)}
          <span className="connect-values-arrow" aria-hidden="true">&rarr;</span>
          <strong>A brighter tomorrow</strong>
        </div>
      </Reveal>
    </section>
  );
}
