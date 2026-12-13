import fs from 'node:fs/promises';
import path from 'node:path';
import {render,site,pages,metadata,schema} from '../.prerender/render.js';
const dist=path.resolve(process.env.UIVARO_OUTPUT_DIR||'dist');const base=(process.env.UIVARO_ASSET_BASE||'/').replace(/\/$/,'');
const siteUrl=process.env.UIVARO_PREVIEW_URL || site.url;
const shell=await fs.readFile(path.join(dist,'index.html'),'utf8');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
for(const route of ['/',...pages.map(p=>p.path)]){
 const m=metadata(route,siteUrl);const tags=`<title>${escape(m.title)}</title><meta name="description" content="${escape(m.description)}"><meta name="robots" content="${m.index?'index,follow':'noindex,follow'}"><meta name="referrer" content="strict-origin-when-cross-origin"><link rel="canonical" href="${m.canonical}"><meta property="og:type" content="website"><meta property="og:title" content="${escape(m.title)}"><meta property="og:description" content="${escape(m.description)}"><meta property="og:url" content="${m.canonical}"><meta property="og:site_name" content="${escape(site.name)}"><meta property="og:image" content="${m.image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${escape(site.name)} template by Uivaro"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(m.title)}"><meta name="twitter:description" content="${escape(m.description)}"><meta name="twitter:image" content="${m.image}"><link rel="icon" href="${base}/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${base}/apple-touch-icon.png"><link rel="manifest" href="${base}/site.webmanifest"><script type="application/ld+json">${JSON.stringify({...schema(),url:siteUrl}).replaceAll('<','\\u003c')}</script>`;
 let html=shell.replace(/<title>.*?<\/title>/s,'').replace(/<meta name="description"[^>]*>/,'').replace('</head>',tags+'</head>').replace('<div id="root"></div>',`<div id="root">${render(route,base)}</div>`);
 const file=route==='/'?'index.html':route==='/404'?'404.html':route.slice(1)+'/index.html';await fs.mkdir(path.dirname(path.join(dist,file)),{recursive:true});await fs.writeFile(path.join(dist,file),html);
}
const publicRoutes=['/',...pages.filter(p=>metadata(p.path).index).map(p=>p.path)];
await fs.writeFile(path.join(dist,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+publicRoutes.map(p=>`<url><loc>${escape(metadata(p,siteUrl).canonical)}</loc></url>`).join('')+'</urlset>');
await fs.writeFile(path.join(dist,'robots.txt'),`User-agent: *\nAllow: /\nDisallow: /account/\nDisallow: /auth/\nDisallow: /api/\nSitemap: ${siteUrl}/sitemap.xml\n`);
console.log(`Prerendered ${pages.length+1} routes for ${site.name}`);

if (siteUrl !== site.url) {
 for (const file of ["llms.txt", "llms-full.txt", ".well-known/security.txt"]) {
  const target=path.join(dist,file);
  await fs.writeFile(target,(await fs.readFile(target,"utf8")).replaceAll(site.url,siteUrl));
 }
}

// Install an embedded preview from its own URL and use that design's icons.
if (base) {
  const manifestPath = path.join(dist, 'site.webmanifest');
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  manifest.start_url = base + '/';
  manifest.scope = base + '/';
  for (const icon of manifest.icons) {
    if (icon.src.startsWith('/') && !icon.src.startsWith('//')) icon.src = base + icon.src;
  }
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
}
