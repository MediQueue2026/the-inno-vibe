import { Link } from 'react-router';
import LegalPage from '../components/LegalPage.jsx';

const sections = [
  {
    id: 'agreement',
    title: 'About these terms',
    body: <>
      <p>These terms apply when you use the TheInnoVibe website. “We”, “us” and “our” mean TheInnoVibe. By using the website, you agree to them. If you don’t agree, please don’t use it.</p>
      <p>Our products may have their own terms. Where they do, those terms apply to the product.</p>
    </>
  },
  {
    id: 'projects',
    title: 'Client projects',
    body: <p>The website describes our services in general terms and is not a binding offer. Scope, price, timeline, ownership of the work and support are set out in a separate written agreement for each project. If that agreement conflicts with these terms, the agreement applies.</p>
  },
  {
    id: 'acceptable-use',
    title: 'Using the website',
    body: <>
      <p>You agree not to:</p>
      <ul>
        <li>break the law or infringe anyone’s rights through the website;</li>
        <li>try to gain unauthorised access to it, or disrupt or overload it;</li>
        <li>use it to spread malware or other harmful code;</li>
        <li>pretend to be TheInnoVibe or suggest that we endorse you when we don’t.</li>
      </ul>
    </>
  },
  {
    id: 'previews',
    title: 'Test builds and previews',
    body: <>
      <p>Some products we link to are still being tested or developed. They may contain errors, change or go offline without notice, and any data in them may be lost.</p>
      <p>Don’t rely on them for medical, safety or other important decisions, and don’t enter real patient details or other sensitive information. Product images on this website may show concepts rather than finished features.</p>
    </>
  },
  {
    id: 'ownership',
    title: 'Content and ownership',
    body: <>
      <p>The TheInnoVibe name, logo, text, images and design on this website belong to us or are used with permission. You may view and share links to the website, but please ask before copying or reusing its content commercially.</p>
      <p>If we publish source code under an open-source licence, that licence governs how you may use the code.</p>
    </>
  },
  {
    id: 'ideas',
    title: 'Ideas you send us',
    body: <p>You keep ownership of the ideas and materials you send us. We will use them only to reply to you and discuss working together. If you need a confidentiality agreement, ask us before sharing confidential details.</p>
  },
  {
    id: 'links',
    title: 'Links to other websites',
    body: <p>We link to websites run by others, such as LinkedIn, GitHub and Instagram. We don’t control them and aren’t responsible for their content or practices.</p>
  },
  {
    id: 'liability',
    title: 'Disclaimer and liability',
    body: <>
      <p>We try to keep the website accurate and available, but we provide it “as is” and can’t promise that it will always be complete, up to date or free of errors.</p>
      <p>As far as the law allows, we are not liable for indirect losses, or for loss of data, profit or business, that result from using this website or the previews it links to. Nothing in these terms limits liability that cannot legally be limited.</p>
    </>
  },
  {
    id: 'changes',
    title: 'Changes and contact',
    body: <>
      <p>We may update these terms. We will post the new version here and change the date at the top. It applies from that date.</p>
      <p>Questions? Email <a href="mailto:theinnovibe@gmail.com?subject=Terms%20of%20Service">theinnovibe@gmail.com</a>. See also our <Link to="/privacy">Privacy Policy</Link>.</p>
    </>
  }
];

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="16 December 2026"
      intro="The rules for using this website and the product previews it links to. Client projects are covered by their own written agreement."
      sections={sections}
    />
  );
}
