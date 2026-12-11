import React from 'react';import {renderToString} from 'react-dom/server';import App from '../../../packages/ui/src/App';
export {site} from '../../../packages/ui/src/site.config';export {pages,metadata,schema} from '../../../packages/ui/src/metadata';
export function render(route:string,base:string){return renderToString(<App initialPath={route} mountBase={base}/>)}
