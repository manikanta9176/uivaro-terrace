import type {ReactNode} from 'react';
export function Notice({children,onDismiss}:{children:ReactNode,onDismiss?:()=>void}){return <div className="ref-notice"><span role="status">{children}</span>{onDismiss&&<button type="button" onClick={onDismiss}>Dismiss</button>}</div>}
