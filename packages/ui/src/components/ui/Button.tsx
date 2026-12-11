import type {ButtonHTMLAttributes} from 'react';
export function Button({variant='primary',className='',type='button',...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'secondary'}){return <button type={type} data-variant={variant} className={'ref-btn '+className} {...props}/>}
