import {hydrateRoot} from 'react-dom/client';
import App from './App.jsx';

const props = JSON.parse(document.getElementById('initial-state').textContent);
hydrateRoot(document.getElementById('root'), <App {...props}/>);
