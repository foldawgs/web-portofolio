import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { contact, portfolioOwner, projects } from '../../features/portfolio/content';
import { desktopApps } from '../../features/portfolio/useDesktopWindow';
import { Button } from '../atoms/Button';

const examples = ['help', 'whoami', 'projects', 'contact'];

const commands = new Map([
  ['help', 'help · whoami · ls · projects · contact · clear'],
  ['whoami', `${portfolioOwner.name} — ${portfolioOwner.role}${portfolioOwner.isSample ? ' (sample profile)' : ''}`],
  ['ls', desktopApps.filter((app) => app.id !== 'terminal').map((app) => `${app.label}/`).join('   ')],
  ['projects', projects.map((project) => project.name).join('\n')],
  ['contact', portfolioOwner.email ?? `${contact.sampleEmail} (sample email)`],
]);

function useTerminal() {
  const [lines, setLines] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLPreElement>(null);

  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [lines]);

  function run(command: string) {
    if (!command) return;
    if (command === 'clear') setLines([]);
    else setLines((previous) => [...previous, `› ${command}`, commands.get(command) ?? 'Command unavailable. Type help.']);
  }

  function runCommand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const command = String(new FormData(form).get('command') ?? '').trim().toLowerCase();
    run(command);
    form.reset();
  }

  function runExample(event: MouseEvent<HTMLButtonElement>) {
    run(event.currentTarget.dataset.command ?? '');
    input.current?.focus();
  }

  return { lines, input, output, runCommand, runExample };
}

function renderExample(runExample: ReturnType<typeof useTerminal>['runExample'], command: string) {
  return <Button key={command} variant="ghost" data-command={command} onClick={runExample}>{command}</Button>;
}

export function PortfolioTerminal() {
  const { lines, input, output, runCommand, runExample } = useTerminal();
  return <div className="portfolio-terminal">
    <nav className="terminal-examples" aria-label="Example commands">{examples.map(renderExample.bind(null, runExample))}</nav>
    <pre ref={output} role="log">{lines.join('\n')}</pre>
    <form onSubmit={runCommand}>
      <label htmlFor="portfolio-command" aria-hidden="true">guest@after-hours ›</label>
      <input ref={input} id="portfolio-command" name="command" aria-label="Terminal command"
        placeholder="Type a command" autoComplete="off" spellCheck={false} />
    </form>
  </div>;
}
