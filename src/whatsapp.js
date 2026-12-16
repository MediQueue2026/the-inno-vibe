// The number is not stored in the repo. Set VITE_WHATSAPP_NUMBER, with the country code
// (e.g. +94 7X XXX XXXX), in .env.local on your computer and in the hosting provider's
// environment variables. While it is missing, the WhatsApp links stay hidden across the site.
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER ?? '';

const MESSAGE = "Hi TheInnoVibe, I'd like to discuss a project.";

// wa.me only accepts digits, so spaces, dashes and the + are removed.
const digits = WHATSAPP_NUMBER.replace(/\D/g, '');

export const whatsappUrl = digits ? `https://wa.me/${digits}?text=${encodeURIComponent(MESSAGE)}` : '';
