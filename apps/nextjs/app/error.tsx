'use client';
export default function ErrorPage({reset}:{reset:()=>void}){return <main style={{padding:48,fontFamily:'sans-serif'}}><h1>Something didn’t load.</h1><p>Try again, or return to the template.</p><button onClick={reset}>Try again</button> <a href="/">Go home</a></main>}
