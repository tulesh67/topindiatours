import assert from 'node:assert/strict';
import { content, locales } from '../src/content.js';
import { catalog } from '../src/catalog.js';
import { renderPage, renderDestination, renderDestinationCategory, renderDestinationPackage, renderPackage, renderReferencePackage, renderArticle, routes } from '../src/site.js';
import { referencePackageRows } from '../src/reference-packages.js';
import { grandparentGroups, destinationCategories, destinationPackages } from '../src/destination-tree.js';
import { destinationPhotos } from '../src/media.js';

const expected=new Set();
const basePath=process.env.SITE_BASE_PATH||'';
for(const locale of locales){
  for(const slug of Object.values(routes))expected.add(`/${locale}/${slug?slug+'/':''}`);
  for(const [slug] of catalog[locale].destinations)expected.add(`/${locale}/destinations/${slug}/`);
  for(const cat of destinationCategories)expected.add(`/${locale}/destinations/${cat.slug}/`);
  expected.add(`/${locale}/destinations/luxury-trains/`);
  for(const pkgSlug of Object.keys(destinationPackages))expected.add(`/${locale}/destinations/packages/${pkgSlug}/`);
  for(const [slug] of catalog[locale].packages)expected.add(`/${locale}/${routes.tours}/${slug}/`);
  for(const {slug} of referencePackageRows)expected.add(`/${locale}/${routes.packages}/${slug}/`);
  for(const [slug] of catalog[locale].articles)expected.add(`/${locale}/${routes.guide}/${slug}/`);
}
let checked=0;
function inspect(html,locale){
  assert.ok(html.includes(`<html lang="${locale}">`),'document language');
  assert.ok(html.includes('<title>')&&html.includes('name="description"'),'unique SEO metadata');
  assert.ok(html.includes('hreflang="ja"')&&html.includes('hreflang="en"'),'language alternates');
  assert.ok(html.includes('property="og:title"')&&html.includes('property="og:description"'),'Open Graph title and description');
  assert.ok(!html.includes('undefined'),'no missing translation values');
  assert.ok(!html.includes('CLIENT APPROVAL'),'no client approval notice');
  assert.ok(!html.includes('email delivery is awaiting'),'no pending email delivery notice');
  assert.ok(!html.includes('お客様のご確認が必要です'),'no ja client approval notice');
  assert.ok(html.includes('mailto:info@topindiatours.com'),'footer includes info@topindiatours.com mail link');
  assert.ok(html.includes('/assets/iata-logo.png')&&html.includes('/assets/incredible-india-logo.png')&&html.includes('/assets/line-logo.png'),'footer includes IATA, Incredible India, and LINE logos');
  assert.ok(html.includes('https://line.me/ti/p/ES6K8Mdcek'),'footer includes LINE app link');
  for(const match of html.matchAll(/href="(\/[^"#?]*)"/g)){
    let href=match[1];
    if(basePath&&href.startsWith(`${basePath}/`))href=href.slice(basePath.length);
    if(href.startsWith('/assets/'))continue;
    assert.ok(expected.has(href),`internal link exists: ${href}`);
  }
  checked++;
}
for(const locale of locales){
  assert.equal(catalog[locale].destinations.length,16,`${locale} destination count`);
  const homeHtml=renderPage(locale,'home');
  const navMatch=homeHtml.match(/<nav class="main-nav"[\s\S]*?<\/nav>/);
  assert.ok(navMatch,'main navigation exists');
  const navMarkup=navMatch[0];
  for(const oldRoute of [`/${locale}/${routes.tours}/`,`/${locale}/${routes.packages}/`,`/${locale}/${routes.experiences}/`,`/${locale}/${routes.guide}/`]){
    assert.ok(!navMarkup.includes(`href="${oldRoute}"`),`${locale} header nav removes ${oldRoute}`);
  }
  for(const gpSlug of ['regions','asian-countries','tours-by-interest','weekend-trips']){
    const gp=grandparentGroups.find(g=>g.slug===gpSlug);
    for(const parentSlug of gp.parents){
      assert.ok(navMarkup.includes(`/${locale}/destinations/${parentSlug}/`),`${locale} header dropdown links to ${parentSlug}`);
    }
  }
  for(const key of Object.keys(routes)){
    const html=renderPage(locale,key);inspect(html,locale);assert.ok(html.includes('class="cinema-hero'),`${locale} ${key} uses the reference cinematic theme`);
    if(key==='custom'||key==='contact'||key==='details'){
      for(const field of ['name','email','travelDates','travellers','destinations','budget','interests','requirements','preferredLanguage','message','website','formType'])assert.ok(html.includes(`name="${field}"`),`${locale} ${key} form includes ${field}`);
    }
    if(key==='custom'){
      assert.ok(html.includes('data-line-inquiry')&&html.includes('https://line.me/ti/p/ES6K8Mdcek'),`${locale} custom form includes Continue in LINE button`);
    }
  }
  for(const [slug] of catalog[locale].destinations){const html=renderDestination(locale,slug);inspect(html,locale);assert.ok(html.includes('class="cinema-hero'),`${locale} ${slug} uses the reference theme`);assert.equal(html.split('class="destination-highlight-photo"').length-1,3,`${locale} ${slug} has an image in each of three highlights`);assert.equal(html.split('class="destination-highlight-copy"').length-1,3,`${locale} ${slug} has three readable highlight cards`);}
  for(const [slug] of catalog[locale].destinations){if(['agra','varanasi'].includes(slug)){const html=renderDestination(locale,slug);assert.equal(html.split('destination-detail-photo').length-1,3,`${locale} ${slug} has three related gallery images`);}}
  for(const cat of destinationCategories){assert.ok(destinationPhotos[cat.photoKey],`photoKey exists for ${cat.slug}`);const html=renderDestinationCategory(locale,cat.slug);inspect(html,locale);assert.ok(html.includes('class="cinema-hero'),`${locale} ${cat.slug} uses cinematic theme`);}
  for(const pkgSlug of Object.keys(destinationPackages)){assert.ok(destinationPhotos[destinationPackages[pkgSlug].photoKey],`photoKey exists for ${pkgSlug}`);const html=renderDestinationPackage(locale,pkgSlug);inspect(html,locale);assert.ok(html.includes('class="itinerary'),`${locale} ${pkgSlug} has itinerary`);assert.ok(html.includes('class="day-accordion"'),`${locale} ${pkgSlug} has collapsible day accordions`);assert.ok(html.includes('class="day-toggle"'),`${locale} ${pkgSlug} uses chevron day toggle`);assert.ok(html.includes(locale==='ja'?'ワッツアップで相談内容を作成':'Continue on WhatsApp'),`${locale} ${pkgSlug} has Continue on WhatsApp button`);assert.ok(html.includes(locale==='ja'?'ラインで相談を続ける':'Continue in LINE')&&html.includes('https://line.me/ti/p/ES6K8Mdcek'),`${locale} ${pkgSlug} has Continue in LINE button`);assert.ok(!html.includes('>Book now'),`${locale} ${pkgSlug} replaces Book now`);assert.ok(html.includes('class="package-checklist"'),`${locale} ${pkgSlug} has inclusions/exclusions`);}
  const tours=renderPage(locale,'tours');
  for(const [slug,, , , , stops] of catalog[locale].packages){const href=`/${locale}/${routes.tours}/${slug}/`,html=renderPackage(locale,slug);inspect(html,locale);assert.equal(stops.length,3,`${locale} ${slug} has three photo stops`);assert.ok(tours.includes(href),`${locale} package card links to its own details`);assert.equal(html.split('class="package-stop"').length-1,3,`${locale} ${slug} displays three stop photos`);for(const id of stops)assert.ok(html.includes(`/${locale}/destinations/${id}/`),`${locale} ${slug} links to ${id}`);}
  for(const [slug] of catalog[locale].articles){const html=renderArticle(locale,slug);inspect(html,locale);assert.ok(html.includes('class="cinema-hero'),`${locale} ${slug} uses the reference theme`);}
  const packageIndex=renderPage(locale,'packages');inspect(packageIndex,locale);assert.ok(packageIndex.includes(`${referencePackageRows.length}`),`${locale} complete package directory`);
  for(const row of referencePackageRows){const html=renderReferencePackage(locale,row.slug);inspect(html,locale);assert.ok(!html.includes(row.sourceUrl),`${locale} ${row.slug} has no third-party referral URL`);assert.ok(!html.includes('Third-party reference listing')&&!html.includes('third-party reference'),`${locale} ${row.slug} has no reference disclaimer`);assert.ok(html.includes('disabled aria-disabled="true"'),`${locale} ${row.slug} keeps checkout inactive pending merchant credentials`);assert.ok(html.includes(content[locale].packages.priceNote),`${locale} ${row.slug} marks approved Topindiatours pricing`);const escapedTitle=row.title[locale].replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll("'",'&#39;');assert.ok(html.includes(escapedTitle),`${locale} ${row.slug} title translated`);}
}
for(const key of Object.keys(routes)){assert.ok(content.ja.seo[key]&&content.en.seo[key],`localized metadata for ${key}`);}
assert.equal(grandparentGroups.length,6,'6 grandparent destination groups');
assert.equal(destinationCategories.length,48,'48 parent destination categories');
assert.equal(Object.keys(destinationPackages).length,72,'72 destination packages');
assert.equal(new Set(Object.values(destinationPackages).map(p=>destinationPhotos[p.photoKey].src)).size,72,'every package uses a unique photo URL');
assert.equal(referencePackageRows.length,43,'reference catalog contains all 43 source archive listings');
console.log(`PASS: ${checked} localized page renderings, internal route links, metadata/hreflang/OG tags, 6 grandparents, 48 parent destinations, 72 packages, 16 place guides, 43 source listings and all inquiry fields.`);
