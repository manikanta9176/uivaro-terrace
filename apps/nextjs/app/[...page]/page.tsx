import App from '../../../../packages/ui/src/App';
import {pages,nextMetadata} from '../../../../packages/ui/src/metadata';
export const dynamicParams=false;
export function generateStaticParams(){return pages.map(p=>({page:p.path.slice(1).split('/')}))}
export async function generateMetadata({params}:{params:Promise<{page:string[]}>}){return nextMetadata('/'+(await params).page.join('/'))}
export default async function Page({params}:{params:Promise<{page:string[]}>}){return <App initialPath={'/'+(await params).page.join('/')}/> }
