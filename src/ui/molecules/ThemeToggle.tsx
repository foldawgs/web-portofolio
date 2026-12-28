import { toggleTheme, useTheme } from '../../features/portfolio/theme';
import { Button } from '../atoms/Button';

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const theme = useTheme();
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  return <Button variant="outline" size="icon" className={compact ? 'theme-toggle-inline' : 'theme-toggle'} aria-label={label} title={label} onClick={toggleTheme}>
    <span className={`theme-symbol theme-symbol--${theme}`} aria-hidden="true">
      {theme === 'dark' ? '☼' : '☾'}
    </span>
  </Button>;
}
