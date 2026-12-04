import './styles/tokens.css';
import './styles/base.css';
import './styles/shell.css';
import './styles/level.css';
import './styles/trace.css';
import './styles/report.css';
import './styles/mobile.css';
import './styles/motion.css';
import { mountApp } from './app';

const root = document.querySelector<HTMLDivElement>('#app');
if (root) {
  mountApp(root);
}
