import { usePageTitle } from '../hooks/usePageTitle.js';
import Hero from '../components/Hero.jsx';
import CinematicStory from '../components/CinematicStory.jsx';
import Services from '../components/Services.jsx';
import SelectedWork from '../components/SelectedWork.jsx';
import Testimonials from '../components/Testimonials.jsx';
import { testimonials } from '../testimonials.js';
import WhyTheInnoVibe from '../components/WhyTheInnoVibe.jsx';
import Faq from '../components/Faq.jsx';
import Connect from '../components/Connect.jsx';

// Order: hero, the film, what we do, proof, why us, questions, contact.
// Section numbers follow whichever sections are shown.
const sections = ['services', 'work', ...(testimonials.length ? ['proof'] : []), 'why', 'faq'];
const numberOf = id => String(sections.indexOf(id) + 1).padStart(2, '0');

export default function Home() {
  usePageTitle();
  return (
    <div className="cosmic-home">
      <Hero />
      {/* The process, told as a film. The step-by-step version is on About us. */}
      <CinematicStory />
      <Services number={numberOf('services')} band showModels />
      <SelectedWork number={numberOf('work')} />
      {/* Real client quotes only (testimonials.js). Without them this section would just
          repeat the project builds already shown in Selected work, so it stays hidden. */}
      {testimonials.length > 0 && <Testimonials number={numberOf('proof')} />}
      <WhyTheInnoVibe number={numberOf('why')} />
      <Faq number={numberOf('faq')} />
      <Connect />
    </div>
  );
}
