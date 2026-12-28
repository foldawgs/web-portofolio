import { useState, type FormEvent } from 'react';
import { projects } from '../../features/portfolio/content';
import { desktopApps } from '../../features/portfolio/useDesktopWindow';

const commands = new Map([
  ['help', 'help ? whoami ? ls ? projects ? clear'],
  ['whoami', 'After Hours'],
  ['ls', desktopApps.filter((app) => app.id !== 'terminal').map((app) => `${app.label}/`).join('   ')],
  ['projects', projects.map((project) => project.name).join('\n')],
]);

function useTerminal() {
  const [lines, setLines] = useState<string[]>(['Type help to see available commands.']);

  function runCommand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const command = String(new FormData(form).get('command') ?? '').trim();
    if (!command) return;
    if (command === 'clear') setLines([]);
    else setLines((previous) => [...previous, `? ${command}`, commands.get(command) ?? 'Command unavailable. Type help.']);
    form.reset();
  }

  return { lines, runCommand };
}

export function PortfolioTerminal() {
  const { lines, runCommand } = useTerminal();
  return <div className="portfolio-terminal">
    <pre aria-live="polite">{lines.join('\n')}</pre>
    <form onSubmit={runCommand}>
      <label htmlFor="portfolio-command">?</label>
      <input id="portfolio-command" name="command" aria-label="Terminal command" autoComplete="off" spellCheck={false} />
    </form>
  </div>;
}
