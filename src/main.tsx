import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {restoreCachedTypography} from './utils/fonts.ts';

restoreCachedTypography();

createRoot(document.getElementById('root')!).render(<App />);
