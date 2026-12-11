import type {InputHTMLAttributes} from 'react';
export function Field({label,...props}:InputHTMLAttributes<HTMLInputElement>&{label:string}){return <label className="ref-field">{label}<input {...props}/></label>}
