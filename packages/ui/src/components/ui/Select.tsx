import type {SelectHTMLAttributes} from 'react';
export function Select({label,choices,...props}:SelectHTMLAttributes<HTMLSelectElement>&{label:string,choices:readonly string[]}){return <label className="ref-field">{label}<select {...props}>{choices.map(choice=><option key={choice}>{choice}</option>)}</select></label>}
