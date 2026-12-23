import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPage, renderLuxuryTrains, renderDestination, renderDestinationCategory, renderDestinationPackage, renderPackage, renderReferencePackage, renderArticle, routes } from '../src/site.js';
import { locales } from '../src/content.js';
import { catalog } from '../src/catalog.js';
import { referencePackageRows } from '../src/reference-packages.js';
import { destinationCategories, destinationPackages } from '../src/destination-tree.js';
const { env } = await import('node:process');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(root, env.SITE_OUTPUT_DIR || 'dist');
// Keep unrelated existing dist files intact; overwrite only generated site paths.
await mkdir(out, { recursive: true });
await mkdir(path.join(out,'assets'),{recursive:true});
await writeFile(path.join(out,'assets','site.css'),`${await readFile(path.join(root,'assets','site.css'),'utf8')}\n${await readFile(path.join(root,'assets','design-reference.css'),'utf8')}\n${await readFile(path.join(root,'assets','additions.css'),'utf8')}`);
await writeFile(path.join(out, 'assets', 'site.js'), await readFile(path.join(root, 'src', 'site-client.js')));
for (const assetName of ['iata-logo.png', 'incredible-india-logo.png', 'line-logo.png']) {
  await copyFile(path.join(root, 'assets', assetName), path.join(out, 'assets', assetName));
}
const settings=JSON.parse(await readFile(path.join(root,'config','site-settings.json'),'utf8'));
const origin=env.SITE_URL?.replace(/\/$/,'');
const basePath=(env.SITE_BASE_PATH||'').replace(/\/$/,'');
const withBasePath=html=>basePath?html.replace(origin?new RegExp(`${origin.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?=/(?:ja|en)/)`,'g'):/\b__never_match__\b/g,`${origin||''}${basePath}`).replace(/\b(href|src)="\/(?!\/|topindiatours\/)/g,`$1="${basePath}/`):html;
for (const locale of locales) {
  const luxuryFolder=path.join(out,locale,routes.destinations,'luxury-trains');
  await mkdir(luxuryFolder,{recursive:true});
  await writeFile(path.join(luxuryFolder,'index.html'),withBasePath(renderLuxuryTrains(locale)),'utf8');
  for (const key of Object.keys(routes)) {
    const folder = path.join(out, locale, routes[key]);
    await mkdir(folder, { recursive: true });
    const html=withBasePath(renderPage(locale,key).replace('<!--CURRENCY_CONFIG-->',`<script>window.TOPINDIA_CURRENCY=${JSON.stringify(settings)};</script>`));
    await writeFile(path.join(folder, 'index.html'), html, 'utf8');
  }
  for (const [slug] of catalog[locale].destinations) {
    const folder=path.join(out,locale,routes.destinations,slug); await mkdir(folder,{recursive:true});
    await writeFile(path.join(folder,'index.html'),withBasePath(renderDestination(locale,slug)),'utf8');
  }
  for (const cat of destinationCategories) {
    const folder=path.join(out,locale,routes.destinations,cat.slug); await mkdir(folder,{recursive:true});
    await writeFile(path.join(folder,'index.html'),withBasePath(renderDestinationCategory(locale,cat.slug)),'utf8');
  }
  for (const pkgSlug of Object.keys(destinationPackages)) {
    const folder=path.join(out,locale,routes.destinations,'packages',pkgSlug); await mkdir(folder,{recursive:true});
    await writeFile(path.join(folder,'index.html'),withBasePath(renderDestinationPackage(locale,pkgSlug)),'utf8');
  }
  for (const [slug] of catalog[locale].packages) {
    const folder=path.join(out,locale,routes.tours,slug); await mkdir(folder,{recursive:true});
    await writeFile(path.join(folder,'index.html'),withBasePath(renderPackage(locale,slug)),'utf8');
  }
  for (const {slug} of referencePackageRows) {
    const folder=path.join(out,locale,routes.packages,slug); await mkdir(folder,{recursive:true});
    await writeFile(path.join(folder,'index.html'),withBasePath(renderReferencePackage(locale,slug)),'utf8');
  }
  for (const [slug] of catalog[locale].articles) {
    const folder=path.join(out,locale,routes.guide,slug); await mkdir(folder,{recursive:true});
    await writeFile(path.join(folder,'index.html'),withBasePath(renderArticle(locale,slug)),'utf8');
  }
}
const buildRedirectHtml = (subPath, title) => {
  const jaUrl = `${basePath}/ja/${subPath}`;
  const enUrl = `${basePath}/en/${subPath}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><link rel="alternate" hreflang="ja" href="${origin||''}${jaUrl}"><link rel="alternate" hreflang="en" href="${origin||''}${enUrl}"><script>(function(){var lang='';try{var s=localStorage.getItem('topindia_lang_choice');if(s==='ja'||s==='en')lang=s;}catch(e){}if(!lang){var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}if(tz==='Asia/Tokyo'||tz==='Japan')lang='ja';else if(tz==='Asia/Kolkata'||tz==='Asia/Calcutta')lang='en';else{var ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||navigator.userLanguage||''];for(var i=0;i<ls.length;i++){var l=String(ls[i]).toLowerCase();if(l==='ja'||l.indexOf('ja-')===0){lang='ja';break;}}if(!lang)lang='en';}}location.replace(lang==='ja'?'${jaUrl}':'${enUrl}');})();</script><noscript><meta http-equiv="refresh" content="0;url=${enUrl}"></noscript></head><body><p><a href="${jaUrl}">日本語</a> · <a href="${enUrl}">English</a></p></body></html>`;
};
await writeFile(path.join(out, 'index.html'), buildRedirectHtml('', 'TOPINDIATOURS'), 'utf8');
await mkdir(path.join(out,'packages'),{recursive:true});
await writeFile(path.join(out,'packages','index.html'), buildRedirectHtml('packages/', 'Packages | TOPINDIATOURS'), 'utf8');
await writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin||'https://[APPROVED-DOMAIN]'}${basePath}/sitemap.xml\n`);
{
  const sitemapOrigin=(origin||'https://[APPROVED-DOMAIN]')+basePath;
  const routesForLocale=locale=>[`${locale}/${routes.destinations}/luxury-trains/`,...Object.values(routes).map(slug=>`${locale}/${slug?slug+'/':''}`),...catalog[locale].destinations.map(([slug])=>`${locale}/${routes.destinations}/${slug}/`),...destinationCategories.map(cat=>`${locale}/${routes.destinations}/${cat.slug}/`),...Object.keys(destinationPackages).map(slug=>`${locale}/${routes.destinations}/packages/${slug}/`),...catalog[locale].packages.map(([slug])=>`${locale}/${routes.tours}/${slug}/`),...referencePackageRows.map(({slug})=>`${locale}/${routes.packages}/${slug}/`),...catalog[locale].articles.map(([slug])=>`${locale}/${routes.guide}/${slug}/`)];
  const ja=routesForLocale('ja'), en=routesForLocale('en');
  const urls=ja.map((url,i)=>`<url><loc>${sitemapOrigin}/${url}</loc><xhtml:link rel="alternate" hreflang="ja" href="${sitemapOrigin}/${url}"/><xhtml:link rel="alternate" hreflang="en" href="${sitemapOrigin}/${en[i]}"/><xhtml:link rel="alternate" hreflang="x-default" href="${sitemapOrigin}/${url}"/></url>`).join('');
  await writeFile(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`);
}
console.log(`Generated ${locales.length * (Object.keys(routes).length + destinationCategories.length + Object.keys(destinationPackages).length + referencePackageRows.length)} localized pages in dist/`);
await writeFile(path.join(out,'.nojekyll'),'');
