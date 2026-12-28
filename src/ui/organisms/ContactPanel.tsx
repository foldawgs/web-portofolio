import { useState } from 'react';
import { contact, portfolioOwner } from '../../features/portfolio/content';
import { Button } from '../atoms/Button';

function useCopyEmail(email: string) {
  const [status, setStatus] = useState('');
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus('Copied.');
    } catch {
      setStatus('Copy unavailable. Select the address to copy it.');
    }
  }
  return { status, copyEmail };
}

function renderContactLink(link: (typeof contact.links)[number]) {
  return link.url
    ? <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>
    : <span className="contact-placeholder" key={link.label}>{link.label} <small>Sample link</small></span>;
}

export function ContactPanel() {
  const email = portfolioOwner.email ?? contact.sampleEmail;
  const { status, copyEmail } = useCopyEmail(email);
  return <article className="panel-heading contact-card">
    <h1>Contact</h1>
    <p>{contact.availability}</p>
    <div className="contact-address">
      {portfolioOwner.email ? <a href={`mailto:${email}`}>{email}</a> : <span>{email} <small>Sample email</small></span>}
      <Button variant="outline" onClick={copyEmail}>Copy email</Button>
    </div>
    <div className="panel-links">{contact.links.map(renderContactLink)}</div>
    <p role="status">{status}</p>
  </article>;
}
