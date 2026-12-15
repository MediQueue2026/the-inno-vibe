import { useState } from 'react';
import { Reveal } from '../hooks/useReveal.jsx';
import { team } from '../team.js';

const initials = name => name.split(/\s+/).map(word => word[0]).join('').slice(0, 2).toUpperCase();

// Groups a member by their title, so filters stay right when roles change in team.js.
const disciplineOf = role => /qa|quality|test/i.test(role) ? 'Quality'
  : /manager|lead|owner|coordinator/i.test(role) ? 'Management'
  : 'Engineering';

const roleIcons = {
  database: <><ellipse cx="12" cy="5.5" rx="7" ry="2.8" /><path d="M5 5.5v13c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-13" /><path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" /></>,
  stack: <><path d="M12 3 3 7.5l9 4.5 9-4.5L12 3z" /><path d="m3 12 9 4.5 9-4.5" /><path d="m3 16.5 9 4.5 9-4.5" /></>,
  quality: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2.8h6V4" /><path d="m8.5 12.5 2.3 2.3 4.7-4.8" /></>,
  manager: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16M15 4v16" /><path d="M5.5 8h1.5M11 8h2M11 11.5h2M17 8h1.5M17 11.5h1.5M17 15h1.5" /></>,
  code: <><path d="m8 7-5 5 5 5M16 7l5 5-5 5" /><path d="m13.5 4-3 16" /></>
};
const iconFor = role => /data/i.test(role) ? 'database'
  : /full ?stack/i.test(role) ? 'stack'
  : /qa|quality|test/i.test(role) ? 'quality'
  : /manager|lead|owner/i.test(role) ? 'manager'
  : 'code';

function RoleIcon({ role, size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {roleIcons[iconFor(role)]}
    </svg>
  );
}

const socials = [
  { key: 'linkedin', label: 'LinkedIn', icon: <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM2.9 9.8h4.2V21H2.9V9.8zM9.6 9.8h4v1.6c.6-1 1.9-1.9 3.8-1.9 3.6 0 4.6 2.2 4.6 5.5v6h-4.2v-5.4c0-1.5-.3-2.8-1.9-2.8-1.700 0-2.100 1.300-2.100 2.700V21H9.600V9.800z" /> },
  { key: 'github', label: 'GitHub', icon: <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.080 3.290 9.390 7.860 10.910.580.110.790-.250.790-.550v-2.140c-3.200.700-3.870-1.360-3.870-1.360-.520-1.330-1.280-1.680-1.280-1.680-1.050-.720.080-.700.080-.700 1.160.080 1.770 1.190 1.770 1.190 1.030 1.770 2.700 1.260 3.360.960.100-.750.400-1.260.730-1.550-2.550-.290-5.240-1.280-5.240-5.690 0-1.260.450-2.280 1.190-3.090-.120-.290-.520-1.460.110-3.050 0 0 .970-.310 3.160 1.180a11 11 0 0 1 5.760 0c2.190-1.490 3.150-1.180 3.150-1.180.630 1.590.230 2.760.120 3.050.740.810 1.180 1.830 1.180 3.090 0 4.420-2.690 5.390-5.250 5.680.410.360.780 1.060.780 2.140v3.150c0 .310.210.670.800.550A11.510 11.510 0 0 0 23.500 12C23.500 5.650 18.350.500 12 .500z" /> }
];

// Links to the member's profile, or shows a dimmed icon until a URL is added in team.js.
function SocialLink({ social, member }) {
  const icon = <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">{social.icon}</svg>;
  const url = member[social.key];
  return url
    ? <a className="member-social" href={url} target="_blank" rel="noopener" aria-label={`${member.name} on ${social.label}`}>{icon}</a>
    : <span className="member-social is-empty" aria-hidden="true">{icon}</span>;
}

function MemberCard({ member, index }) {
  const discipline = disciplineOf(member.role);
  return (
    <article className={`member-card is-${discipline.toLowerCase()}`} style={{ '--i': index }}>
      <div className="member-head">
        {member.photo
          ? <img className="member-photo" src={member.photo} alt="" />
          : <span className="member-photo member-initials" aria-hidden="true">{initials(member.name)}</span>}
        <div className="member-id">
          <h3>{member.name}</h3>
          <span className="member-role"><RoleIcon role={member.role} /> {member.role}</span>
        </div>
      </div>
      <p className="member-bio">{member.bio}</p>
      <div className="member-foot">
        <span className="member-discipline-badge">{discipline}</span>
        <div className="member-socials">
          {socials.map(social => <SocialLink key={social.key} social={social} member={member} />)}
        </div>
      </div>
    </article>
  );
}

function TeamDirectory() {
  const [filter, setFilter] = useState('All');
  const groups = ['All', ...['Engineering', 'Quality', 'Management'].filter(group => team.some(member => disciplineOf(member.role) === group))];
  const shown = filter === 'All' ? team : team.filter(member => disciplineOf(member.role) === filter);
  const roleCount = new Set(team.map(member => member.role)).size;

  return (
    <div className="team-directory">
      <div className="team-toolbar">
        <p className="team-summary"><strong>{team.length} specialists</strong> · {roleCount} disciplines · one shared vibe</p>
        <div className="team-filters" role="group" aria-label="Filter the team by discipline">
          {groups.map(group => {
            const count = group === 'All' ? team.length : team.filter(member => disciplineOf(member.role) === group).length;
            return (
              <button key={group} type="button" aria-pressed={filter === group} onClick={() => setFilter(group)}>
                {group} <span>{count}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">Showing {shown.length} of {team.length} team members</p>
      <div className="team-cards" key={filter}>
        {shown.map((member, index) => <MemberCard key={member.name} member={member} index={index} />)}
      </div>
    </div>
  );
}

// Background for the team section: two quiet network clusters (people connected by lines)
// either side of the headline. Purely decorative.
const networkNodes = [[40, 70], [150, 36], [250, 112], [96, 176], [206, 236], [56, 300], [168, 350], [272, 300]];
const networkLinks = [[0, 1], [1, 2], [0, 3], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6], [4, 7], [6, 7]];
const pulsingNodes = new Set([1, 4, 6]);

function Network({ side }) {
  return (
    <svg className={`team-network team-network-${side}`} viewBox="0 0 320 400">
      {networkLinks.map(([a, b], index) => (
        <line key={index} x1={networkNodes[a][0]} y1={networkNodes[a][1]} x2={networkNodes[b][0]} y2={networkNodes[b][1]} pathLength="1" style={{ '--i': index }} />
      ))}
      {networkNodes.map(([x, y], index) => (
        <g key={index} style={{ '--i': index }}>
          {pulsingNodes.has(index) && <circle className="node-pulse" cx={x} cy={y} r="7" />}
          <circle className={pulsingNodes.has(index) ? 'node node-key' : 'node'} cx={x} cy={y} r={pulsingNodes.has(index) ? 7 : 4} />
        </g>
      ))}
    </svg>
  );
}

function TeamDecor() {
  return (
    <div className="team-decor" aria-hidden="true">
      <Network side="left" />
      <Network side="right" />
    </div>
  );
}

// The "Our team" part of the About us page: heading, filterable directory and the join card.
export default function TeamSection() {
  return (
    <>
      <section className="page-section team-section" id="team">
        <TeamDecor />
        <div className="section-wrap">
          <Reveal className="team-heading">
            <span className="eyebrow"><span className="section-number">04 /</span> OUR TEAM</span>
            <h2>The people<br /><span className="gradient-text">behind the vibe.</span></h2>
            <p>A small team that brings product design and software engineering together to build technology with purpose.</p>
          </Reveal>
          <TeamDirectory />
        </div>
      </section>

      <section className="page-section" id="join">
        <div className="section-wrap">
          <Reveal className="info-card join-card">
            <div className="join-card-copy">
              <span className="eyebrow join-eyebrow"><span className="status-dot"></span> CAREERS & COLLABORATION</span>
              <h3>Want to build with us?</h3>
              <p>We’re always happy to hear from engineers, designers and problem-solvers who care about purposeful technology.</p>
            </div>
            <div className="join-card-actions">
              <a className="button button-primary" href="mailto:theinnovibe@gmail.com?subject=Joining%20TheInnoVibe">Get in touch <span aria-hidden="true">↗</span></a>
              <span className="join-email-hint">theinnovibe@gmail.com</span>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
