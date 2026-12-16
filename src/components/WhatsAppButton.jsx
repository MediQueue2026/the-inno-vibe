import { whatsappUrl } from '../whatsapp.js';

// Small floating chat icon, fixed to the bottom right of every page.
export default function WhatsAppButton() {
  if (!whatsappUrl) return null;
  return (
    <a className="whatsapp-float" href={whatsappUrl} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21l1.6-4.8A9 9 0 1 1 8 19.5L3 21z" /><path d="M9 8.2c-.9.9-.5 2.700.9 4.200s3.400 2.300 4.500 1.500l.7-1-2-1.200-.9.800c-.9-.4-1.600-1.100-2-2l.8-.9L10 7.500l-1 .7z" /></svg>
      <span className="whatsapp-float-tip" aria-hidden="true">Chat with us on WhatsApp</span>
    </a>
  );
}
