import type {ReactNode} from 'react';
import {nextMetadata,schema} from '../../../packages/ui/src/metadata';
import './globals.css';
export const metadata=nextMetadata();
export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema()).replaceAll('<','\\u003c')}}/>{children}</body></html>}
