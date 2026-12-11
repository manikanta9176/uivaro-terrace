import React from 'react';import {createRoot} from 'react-dom/client';import App from '../../../packages/ui/src/App';
const base=import.meta.env.BASE_URL.replace(/\/$/,'');
createRoot(document.getElementById('root')!).render(<React.StrictMode><App initialPath={location.pathname.slice(base.length)||'/'} mountBase={base}/></React.StrictMode>);
