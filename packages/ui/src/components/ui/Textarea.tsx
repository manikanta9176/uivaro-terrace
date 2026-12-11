import type {TextareaHTMLAttributes} from 'react';
export function Textarea({label,...props}:TextareaHTMLAttributes<HTMLTextAreaElement>&{label:string}){return <label className="ref-field">{label}<textarea {...props}/></label>}
