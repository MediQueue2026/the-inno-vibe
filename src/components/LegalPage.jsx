import { Link } from 'react-router';
import { usePageTitle } from '../hooks/usePageTitle.js';

// Shared layout for the Privacy Policy and Terms of Service.
// `sections`: [{ id, title, body }]; the contents list is built from them.
export default function LegalPage({ title, updated, intro, sections }) {
  usePageTitle(title);
  return (
    <div className="legal section-wrap">
      <header className="legal-header">
        <ol className="breadcrumb" aria-label="Breadcrumb">
          <li><Link to="/">Home</Link></li>
          <li aria-current="page">{title}</li>
        </ol>
        <h1>{title}</h1>
        <p className="legal-updated">Last updated: {updated}</p>
        <p className="legal-intro">{intro}</p>
      </header>
      <div className="legal-layout">
        <nav className="legal-toc" aria-labelledby="legal-toc-title">
          <h2 id="legal-toc-title">On this page</h2>
          <ol>{sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol>
        </nav>
        <div className="legal-body">
          {sections.map((section, index) => (
            <section key={section.id} id={section.id}>
              <h2>{index + 1}. {section.title}</h2>
              {section.body}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
