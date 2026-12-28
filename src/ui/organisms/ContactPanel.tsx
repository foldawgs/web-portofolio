import { useState } from 'react';
import { contact, portfolioOwner } from '../../features/portfolio/content';
import { Button } from '../atoms/Button';
import { DesktopIcon } from '../atoms/DesktopIcon';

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
    ? <a className="contact-social" key={link.label} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>
    : <span className="contact-social contact-placeholder" key={link.label}>{link.label} <small>Sample link</small></span>;
}

export function ContactPanel() {
  const email = portfolioOwner.email ?? contact.sampleEmail;
  const { status, copyEmail } = useCopyEmail(email);
  return <article className="panel-heading contact-card">
    <h1>Contact</h1>
    <p className="contact-availability">{contact.availability}</p>
    <div className="contact-address">
      <span className="contact-email-icon"><DesktopIcon icon="mail" /></span>
      <div className="contact-email">
        <small>{portfolioOwner.email ? 'Email' : 'Sample email'}</small>
        {portfolioOwner.email ? <a href={`mailto:${email}`}>{email}</a> : <span>{email}</span>}
      </div>
      <Button variant="outline" onClick={copyEmail}>Copy email</Button>
    </div>
    <div className="panel-links">
      {contact.links.map(renderContactLink)}
      {portfolioOwner.profileUrl &&
        <a className="contact-social" href={portfolioOwner.profileUrl} target="_blank" rel="noopener noreferrer">Profile ↗</a>}
    </div>
    <p role="status">{status}</p>
  </article>;
}
