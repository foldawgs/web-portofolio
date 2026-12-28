import { createRoot } from 'react-dom/client';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import { PortfolioPage } from './pages/PortfolioPage';
import './styles.css';

createRoot(document.getElementById('root')!).render(<PortfolioPage />);
