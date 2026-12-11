import type {InputHTMLAttributes} from 'react';
export function Checkbox({label,...props}:Omit<InputHTMLAttributes<HTMLInputElement>,'type'>&{label:string}){return <label><input type="checkbox" {...props}/> {label}</label>}
