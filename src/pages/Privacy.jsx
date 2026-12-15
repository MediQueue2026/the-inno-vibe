import { Link } from 'react-router';
import LegalPage from '../components/LegalPage.jsx';

// Keep this true to what the site does. Update it (and the date) before adding analytics,
// cookies, a contact form, or any new third-party service.
const email = <a href="mailto:theinnovibe@gmail.com?subject=Privacy%20request">theinnovibe@gmail.com</a>;

const sections = [
  {
    id: 'scope',
    title: 'What this policy covers',
    body: <>
      <p>This policy covers the TheInnoVibe website and the emails you send us through it. “We”, “us” and “our” mean TheInnoVibe.</p>
      <p>It does not cover our separate products, such as MediQueue and sahakara, or other websites we link to. Those may handle information differently.</p>
    </>
  },
  {
    id: 'information',
    title: 'Information we handle',
    body: <>
      <p>You can browse this website without an account, and it has no forms that collect your details. Information reaches us in two ways:</p>
      <ul>
        <li><strong>Emails you send us.</strong> We receive your email address, your name if you include it, and whatever you write or attach.</li>
        <li><strong>Technical data.</strong> Like most websites, the servers that deliver this one may automatically record details such as your IP address, browser type, the page requested and the time of the request.</li>
      </ul>
      <p>Please don’t email us sensitive information, such as health records or passwords.</p>
    </>
  },
  {
    id: 'use',
    title: 'How we use it',
    body: <>
      <ul>
        <li>To reply to you and discuss your project, question or interest in joining us.</li>
        <li>To keep a record of what we have agreed with you.</li>
        <li>To keep the website running, secure and working properly.</li>
        <li>To meet legal obligations that apply to us.</li>
      </ul>
      <p>We don’t sell your personal information or use it for advertising.</p>
    </>
  },
  {
    id: 'cookies',
    title: 'Cookies and tracking',
    body: <p>This website does not set cookies and does not use analytics or advertising trackers. If that changes, we will update this policy first and ask for your consent where the law requires it.</p>
  },
  {
    id: 'third-parties',
    title: 'Services we rely on',
    body: <>
      <ul>
        <li><strong>Google Fonts.</strong> Your browser loads our fonts from Google, which means Google receives your IP address and basic browser details.</li>
        <li><strong>Gmail.</strong> Our email is provided by Google, so messages you send us are processed and stored by Google.</li>
        <li><strong>Website hosting.</strong> Our hosting provider processes the technical data described above.</li>
      </ul>
      <p>See <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google’s Privacy Policy</a> for how Google handles information. These providers may process it in countries other than yours.</p>
      <p>We may also share information if the law requires it, or to protect someone’s rights or safety.</p>
    </>
  },
  {
    id: 'retention',
    title: 'How long we keep it',
    body: <p>We keep emails for as long as we need them to deal with your enquiry, work with you or meet legal obligations. You can ask us to delete them sooner.</p>
  },
  {
    id: 'security',
    title: 'Security',
    body: <p>We take reasonable steps to protect the information we hold and limit who can see it. No website or email service is completely secure, so we can’t guarantee absolute security.</p>
  },
  {
    id: 'rights',
    title: 'Your choices and rights',
    body: <>
      <p>You can ask us for a copy of the personal information we hold about you, or ask us to correct or delete it. Email {email}. We may need to confirm your identity first.</p>
      <p>Depending on where you live, you may have other rights, including the right to complain to your local data protection authority.</p>
    </>
  },
  {
    id: 'children',
    title: 'Children',
    body: <p>This website is not aimed at children, and we don’t knowingly collect their personal information. If you think a child has emailed us personal details, let us know and we will delete them.</p>
  },
  {
    id: 'changes',
    title: 'Changes and contact',
    body: <>
      <p>If we change this policy, we will post the new version here and update the date at the top.</p>
      <p>For any privacy question, email {email}. See also our <Link to="/terms">Terms of Service</Link>.</p>
    </>
  }
];

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="16 December 2026"
      intro="In short: this website has no accounts, forms, cookies or analytics. We mainly see personal information when you choose to email us."
      sections={sections}
    />
  );
}
