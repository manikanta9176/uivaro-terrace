import type {ReactNode} from 'react';
export function Disclosure({label,children,open}:{label:string,children:ReactNode,open?:boolean}){return <details open={open}><summary>{label}</summary><p>{children}</p></details>}
