import { content, routes } from './content.js';
import { catalog } from './catalog.js';
import { destinationPhotos, destinationHighlightPhotos, experiencePhotos, experienceAlt, packagePhotos } from './media.js';
import { destinationDetails } from './destination-details.js';
import { referencePackageRows, packageRegions } from './reference-packages.js';
import { grandparentGroups, destinationCategories, destinationPackages } from './destination-tree.js';
import { env } from 'node:process';

const esc = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rootPath = path => `${env.SITE_BASE_PATH || ''}${path}`;
const link = (locale, route) => rootPath(`/${locale}/${route ? route + '/' : ''}`);
function packageDuration(duration,locale) {
  const original=duration?.[locale]||'';
  const source=duration?.en||'';
  const daysMatch=source.match(/^(\d+)\s*days?\b/i);
  const compact=source.match(/^(\d+)N\s*\/\s*(\d+)D\b/i);
  const nightsRange=source.match(/^(\d+)\s*[–-]\s*(\d+)\s*nights?\b/i);
  const format=(days,nights)=>locale==='ja'?`${days}日間・${nights}泊`:`${days} ${days===1?'day':'days'} / ${nights} ${nights===1?'night':'nights'}`;
  if(daysMatch||compact){
    const days=Number(daysMatch?daysMatch[1]:compact[2]);
    if(days<1)return original;
    const label=format(days,days-1);
    if(/\(as titled\)/i.test(source))return label+(locale==='ja'?'（掲載タイトルの表記）':' (as titled)');
    return label;
  }
  if(nightsRange){
    const min=Number(nightsRange[1]),max=Number(nightsRange[2]);
    return locale==='ja'?`${min+1}〜${max+1}日間・${min}〜${max}泊（4コース）`:`${min+1}–${max+1} days / ${min}–${max} nights (four course options)`;
  }
  return original;
}
const approval = () => '';
const photoCredit = (media,t) => media.credit ? `<small class="photo-credit">${esc(t.destinations.photoCredit)}: <a href="${esc(media.creditUrl)}" target="_blank" rel="noopener noreferrer">${esc(media.credit)}</a> · <a href="${esc(media.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(media.license)}</a></small>` : '';
const card = (title, body, href, label) => `<article class="card"><span class="card-mark" aria-hidden="true"></span><h3>${esc(title)}</h3><p>${esc(body)}</p>${href ? `<a class="text-link" href="${href}">${esc(label)} <span aria-hidden="true">↗</span></a>`:''}</article>`;
const navDropdownGroups = {
  regions: { label: { en: 'Regions', ja: '地域別' } },
  'asian-countries': { label: { en: 'Asian Countries', ja: 'アジア周辺国' } },
  'tours-by-interest': { label: { en: 'Tour of Interest', ja: 'テーマ別' } },
  'weekend-trips': { label: { en: 'Weekend Trips', ja: '都市別' } },
};
const navItems = ['home', 'about', 'destinations', 'regions', 'asian-countries', 'tours-by-interest', 'weekend-trips', 'custom', 'faqs', 'contact'];
const experienceDestinations=['varanasi','chettinad','jaipur','bodh-gaya','meghalaya','kerala','chettinad'];

function referencePackageMedia(row) {
  const place=row.photos.map(id=>destinationPhotos[id]).find(Boolean);
  if(!place)return null;
  const key=row.photos.find(id=>destinationPhotos[id]);
  const group=referencePackageRows.filter(item=>item.photos.find(id=>destinationPhotos[id])===key);
  const alternatives=place.gallery||destinationHighlightPhotos[key]||[place];
  return alternatives[group.indexOf(row)%alternatives.length]||place;
}

const paymentPending = (label, note) => `<div class="package-payment"><button class="button button-dark" type="button" disabled aria-disabled="true">${esc(label)}</button><small>${esc(note)}</small></div>`;

function cinematicHero(locale,key,t,copy={}) {
  const title=copy.title||t[key].title, lead=copy.lead??t[key].intro, note=copy.note??(key==='home'?t.home.sub:t[key].text);
  const home=key==='home'&&!copy.title;
  const destination=catalog[locale].destinations.find(row=>row[1]===title);
  const photoSet=(copy.photos||(destination?[destinationPhotos[destination[0]]]:packagePhotos)).filter(Boolean).slice(0,7);
  const basis=`${100/photoSet.length}%`;
  const slides=photoSet.map((photo,i)=>`<img class="cinema-slide" src="${photo.src}" alt="${esc(photo.alt?.[locale]||'')}" style="flex:0 0 ${basis};max-width:${basis}" ${i===0?'fetchpriority="high"':'loading="eager"'} decoding="async">`).join('');
  const controls=home&&photoSet.length>1?`<div class="cinema-controls" role="group" aria-label="${locale==='ja'?'写真スライド':'Photo slideshow'}"><button type="button" data-slide-prev aria-label="${locale==='ja'?'前の写真':'Previous photo'}">←</button><button type="button" data-slide-toggle aria-label="${locale==='ja'?'スライドを一時停止':'Pause slideshow'}">Ⅱ</button><button type="button" data-slide-next aria-label="${locale==='ja'?'次の写真':'Next photo'}">→</button></div>`:'';
  return `<section class="cinema-hero ${home?'cinema-home':'cinema-inner'}${key==='packages'?' cinema-packages':''}"><div class="cinema-scene" aria-hidden="true"><div class="cinema-slides" data-home-slider style="width:${photoSet.length*100}%">${slides}</div><span class="cinema-shade"></span></div><p class="vertical-accent" lang="ja">${esc(t.common.vertical)}</p><div class="cinema-copy"><p class="eyebrow">${esc(locale==='ja'?'インド / '+t.nav[key==='details'?'tours':key]:`INDIA / ${t.nav[key==='details'?'tours':key]}`)}</p><h1>${esc(title)}</h1><p class="cinema-lead">${esc(lead)}</p>${note?`<p class="cinema-note">${esc(note)}</p>`:''}${home?`<div class="actions"><a class="button button-cinema" href="${link(locale,routes.destinations)}">${esc(t.cta.explore)} <span>→</span></a><a class="button button-cinema-outline" href="${link(locale,routes.custom)}">${esc(t.cta.plan)}</a></div>`:`<a class="button button-cinema-outline cinema-contact" href="${link(locale,key==='details'?routes.contact:routes.custom)}">${esc(key==='details'?t.cta.inquire:t.cta.plan)} <span>→</span></a>`}</div>${controls}${home?`<span class="cinema-scroll">${esc(t.common.scroll)} <i></i></span>`:''}</section>`;
}

function siteHeader(locale,t,key,alternate) {
  const prev=locale==='ja'?'en':'ja';
  const caret='<svg class="nav-caret" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const navMarkup=navItems.map(k=>{
    if(navDropdownGroups[k]){
      const gp=grandparentGroups.find(g=>g.slug===k);
      const label=navDropdownGroups[k].label[locale];
      const items=(gp?.parents||[]).map(ps=>destinationCategories.find(c=>c.slug===ps)).filter(Boolean).map(cat=>`<li><a href="${rootPath(`/${locale}/${routes.destinations}/${cat.slug}/`)}">${esc(cat.title[locale])}</a></li>`).join('')+(k==='weekend-trips'?`<li><a href="${rootPath(`/${locale}/${routes.destinations}/luxury-trains/`)}">${locale==='ja'?'豪華列車の旅':'Luxury train trips'}</a></li>`:'');
      return `<div class="nav-dropdown" data-nav-dropdown><button class="nav-drop-btn" type="button" aria-expanded="false" aria-haspopup="true"><span>${esc(label)}</span>${caret}</button><ul class="nav-drop-menu">${items}</ul></div>`;
    }
    return `<a href="${link(locale,routes[k])}" ${k===key?'aria-current="page"':''}>${esc(t.nav[k])}</a>`;
  }).join('');
  const nav=`<nav class="main-nav" id="site-nav" aria-label="${esc(locale==='ja'?'メインナビゲーション':'Main navigation')}">${navMarkup}</nav>`;
  return `<header class="site-header"><a class="wordmark" href="${link(locale,'')}" aria-label="TOPINDIATOURS — ${esc(t.common.home)}">${esc(t.brand)}<small>JOURNEYS IN INDIA</small></a><button class="menu-toggle" type="button" aria-controls="site-nav" aria-expanded="false" data-menu aria-label="${esc(t.common.menu)}"><span></span><span></span></button>${nav}<div class="header-tools"><a class="language-switch" href="${alternate}" hreflang="${prev}" lang="${prev}" aria-label="${esc(t.common.langSwitch)}">${esc(t.common.langSwitch)} <span aria-hidden="true">↗</span></a></div></header>`;
}

const whatsappIcon = `<svg class="contact-icon" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#25d366"/><path d="M8 24l1.3-4.4a9.7 9.7 0 1 1 3.7 3.2L8 24Z" fill="none" stroke="white" stroke-width="1.7" stroke-linejoin="round"/><path d="M12.2 11.1c.4-.4.9-.3 1.2.2l1.1 2c.2.4.1.8-.3 1.2l-.6.6c.8 1.6 2 2.8 3.7 3.5l.7-.9c.3-.4.7-.5 1.1-.3l2 1c.5.2.6.7.3 1.2-.6 1.2-1.7 1.6-3 1.2-4-1.1-7.3-4.2-8.3-7.5-.3-.9.8-1.9 2.1-2.2Z" fill="white"/></svg>`;
function packagePriceActions(locale,title,duration,route,href) {
  const ja=locale==='ja';
  const url=new URL(href,env.SITE_URL||'https://tulesh67.github.io').href;
  const message=[ja?'料金を確認したいです。':'Please share the price for this package.',title,duration,route,url].filter(Boolean).join('\n');
  const whatsapp='https://wa.me/919953444582?text='+encodeURIComponent(message);
  return `<details class="package-price-actions"><summary>${ja?'料金を確認する':'Check price'}</summary><div class="package-price-options"><a href="${esc(whatsapp)}" target="_blank" rel="noopener noreferrer">${whatsappIcon}<span>${ja?'ワッツアップ':'WhatsApp'}</span></a><a href="https://line.me/ti/p/ES6K8Mdcek" target="_blank" rel="noopener noreferrer" data-package-line="${esc(encodeURIComponent(message))}"><img src="/assets/line-logo.png" alt="" width="32" height="32"><span>${ja?'ライン':'LINE'}</span></a><small role="status" aria-live="polite">${ja?'ラインにコピーした内容を貼り付けてください。':'For LINE, paste the copied details.'}</small></div></details>`;
}

const emailIcon = `<svg class="contact-icon" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#31564b"/><rect x="6" y="9" width="20" height="14" rx="2" fill="none" stroke="white" stroke-width="1.8"/><path d="m7 11 9 7 9-7" fill="none" stroke="white" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

function siteFooter(locale,t,key) {
  const prev=locale==='ja'?'en':'ja';
  const columns=t.footer.columns.map(([heading,items])=>{const links=items==='highlights'?t.about.services.map(([label],i)=>`<li><a href="${link(locale,routes.about)}#about-service-${i}">${esc(label)}</a></li>`).join(''):items.map(item=>`<li><a href="${link(locale,routes[item])}">${esc(t.nav[item])}</a></li>`).join('');return `<section class="footer-link-column"><h2>${esc(heading)}</h2><ul>${links}</ul></section>`}).join('');
  const socialMarks=[['X','<path d="M5 4h4l10 16h-4L5 4Zm0 16L19 4h-2L4 20h1Z"/>'],['Facebook','<path d="M13.4 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.2v3h2.8v8h3.4Z"/>'],['Instagram','<path d="M8 3.5h8A4.5 4.5 0 0 1 20.5 8v8a4.5 4.5 0 0 1-4.5 4.5H8A4.5 4.5 0 0 1 3.5 16V8A4.5 4.5 0 0 1 8 3.5Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1"/>'],['YouTube','<path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.8 4.7 12 4.7 12 4.7s-5.8 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.8.5 7.6.5 7.6.5s5.8 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8ZM10 15.5v-7l6 3.5-6 3.5Z"/>'],['LinkedIn','<path d="M5 8H2v11h3V8ZM3.5 2.7a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM21 12.7c0-3-1.6-4.4-3.8-4.4a3.3 3.3 0 0 0-3 1.7V8h-3v11h3v-5.5c0-1.5.3-3 2.2-3s1.9 1.7 1.9 3.1V19h3v-6.3Z"/>']].map(([label,svg])=>`<span class="social-mark" role="img" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg></span>`).join('');
  const lineFooterLink=`<a class="footer-line-link" data-line-inquiry href="https://line.me/ti/p/ES6K8Mdcek" target="_blank" rel="noopener noreferrer" aria-label="${esc(locale==='ja'?'LINE公式':'LINE')}"><img src="/assets/line-logo.png" alt="LINE" width="32" height="32" loading="lazy" decoding="async"><span>${esc(locale==='ja'?'LINEで相談 ↗':'LINE ↗')}</span></a>`;
  return `<footer class="site-footer" data-contact-form-url="${link(locale,routes.contact)}#contact-inquiry"><nav class="footer-links-panel" aria-label="${esc(locale==='ja'?'フッターナビゲーション':'Footer navigation')}">${columns}</nav><div class="footer-top"><a class="wordmark" href="${link(locale,'')}" aria-label="${esc(t.brand)} — ${esc(t.common.home)}">${esc(t.brand)}<small>JOURNEYS IN INDIA</small></a><p>${esc(t.eyebrow)}</p><a class="button button-outline" href="${link(locale,routes.custom)}">${esc(t.cta.plan)} →</a></div><div class="footer-contact-social"><div class="footer-contact"><div class="footer-contact-item"><a class="footer-line-link" data-contact-channel="whatsapp" href="https://wa.me/919953444582" target="_blank" rel="noopener noreferrer">${whatsappIcon}<span>WhatsApp</span></a>${lineFooterLink}</div><div class="footer-contact-item"><span>${esc(t.footer.emailLabel)}</span><a data-contact-channel="email" href="mailto:${esc(t.footer.email)}">${esc(t.footer.email)} ↗</a></div></div><div class="footer-social-partners" aria-label="${esc(t.footer.partnersLabel)}"><div class="footer-partner-logos"><img class="footer-partner-logo" src="/assets/incredible-india-logo.png" alt="Incredible India" width="149" height="41" loading="lazy" decoding="async"><img class="footer-partner-logo" src="/assets/iata-logo.png" alt="IATA" width="65" height="41" loading="lazy" decoding="async"></div><div class="footer-social"><span>${esc(t.common.socialLabel)}</span><div aria-label="${esc(t.common.socialLabel)}">${socialMarks}</div></div></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} TOPINDIATOURS</span><span class="site-credit">${esc(t.common.siteCredit)}</span><a href="${link(prev,routes[key]||'') }" hreflang="${prev}" lang="${prev}">${esc(t.common.langSwitch)}</a></div></footer>`;
}

function form(locale, t, page, journey='') {
  const isCustom = page === 'custom'; const fields = page==='details'?t.custom:t[page];
  const topic = page === 'contact' ? `<label>${esc(fields.topic)}<select name="topic"><option value="">${esc(fields.select)}</option>${fields.topics.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label>` : '';
  const common = `<label>${esc(fields.dates)}<input name="travelDates" autocomplete="off" placeholder="${locale==='ja'?'例：2027年10月':'e.g. October 2027'}"></label>
    <label>${esc(fields.travelers)}<input name="travellers" type="number" min="1" max="50" inputmode="numeric"></label>
    <label class="span-all">${esc(fields.destinations)}<input name="destinations" autocomplete="off"></label>
    <label>${esc(fields.budget)}<input name="budget" placeholder="${locale==='ja'?'ご希望があればご記入ください':'Share a range if you have one'}"></label>
    <label>${esc(fields.interests)}<input name="interests"></label>
    <label class="span-all">${esc(fields.requirements)}<textarea name="requirements" rows="3"></textarea></label>
    <label>${esc(fields.language)}<select name="preferredLanguage"><option value="${locale}">${locale==='ja'?'日本語':'English'}</option><option value="${locale==='ja'?'en':'ja'}">${locale==='ja'?'English':'日本語'}</option></select></label>`;
  const assistantAddon=page==='details'?`<label class="assistant-addon"><input type="checkbox" name="assistantAddon" value="Requested"><span>${locale==='ja'?'日本語アシスタント希望':'Add a Japanese-language assistant'}</span></label>`:'';
  const showMessagingButtons=isCustom||page==='details';
  const submitLabel=showMessagingButtons?(locale==='ja'?'ワッツアップで相談内容を作成':t.custom.submit):fields.submit;
  const contactActions=page==='contact' ? `<div class="contact-channels"><span class="contact-channels-title">${esc(submitLabel)}</span><a href="https://wa.me/919953444582" data-contact-channel="whatsapp" target="_blank" rel="noopener noreferrer">${whatsappIcon}<span>WhatsApp</span></a><a href="mailto:${esc(t.footer.email)}" data-contact-channel="email">${emailIcon}<span>Email</span></a><a href="https://line.me/ti/p/ES6K8Mdcek" target="_blank" rel="noopener noreferrer" data-line-inquiry><img class="contact-icon" src="/assets/line-logo.png" alt="" width="32" height="32"><span>LINE</span></a></div>` : '';
  const lineButton=showMessagingButtons?`<button class="button button-dark button-line" type="button" data-line-inquiry data-line-url="https://line.me/ti/p/ES6K8Mdcek">${esc(locale==='ja'?'ラインで相談を続ける':t.custom.lineSubmit)} <span aria-hidden="true">→</span></button>`:'';
  return `<form ${page==='contact'?'id="contact-inquiry"':''} class="inquiry-form" ${showMessagingButtons?'data-whatsapp-inquiry':''} data-inquiry ${page==='contact'?'data-contact-form':''} novalidate><div class="form-grid">
    <label>${esc(fields.name)} <i>${esc(fields.required)}</i><input name="name" autocomplete="name" required></label>
    <label>${esc(fields.email)} <i>${esc(fields.required)}</i><input name="email" type="email" autocomplete="email" required></label>
    ${common}${topic}${assistantAddon}
    <label class="span-all">${esc(fields.message)} <i>${esc(fields.required)}</i><textarea name="message" rows="3" required></textarea></label>
    <label class="form-trap" aria-hidden="true">Leave blank<input name="website" tabindex="-1" autocomplete="off"></label>
  </div><input type="hidden" name="journey" value="${esc(journey)}"><input type="hidden" name="formType" value="${isCustom?'custom-trip':page==='details'?'tour-package':'contact'}">${page==='contact'?contactActions:`<div class="form-actions"><button class="button button-dark" type="submit">${esc(submitLabel)} <span aria-hidden="true">→</span></button>${lineButton}</div>`}${isCustom?`<p class="form-note">${esc(fields.whatsappNote)} <a data-contact-channel="whatsapp" href="https://wa.me/919953444582" target="_blank" rel="noopener noreferrer">+91 99534 44582</a></p>`:''}<p class="form-status" role="status" aria-live="polite"></p></form>`;
}

function renderReferencePackageIndex(locale,t,p) {
  const categories={standard:p.standard,culture:p.culture,nature:p.nature,spiritual:p.spiritual,special:p.special};
  const regions=packageRegions[locale];
  const filters=`<div class="reference-filters"><label>${esc(p.duration)}<select data-ref-duration><option value="all">${esc(p.allDurations)}</option><option value="day">${esc(p.dayTrips)}</option><option value="short">${esc(p.shortTrips)}</option><option value="long">${esc(p.longTrips)}</option><option value="service">${esc(p.otherServices)}</option></select></label><label>${esc(p.interest)}<select data-ref-interest><option value="all">${esc(p.allInterests)}</option>${Object.entries(categories).map(([key,label])=>`<option value="${key}">${esc(label)}</option>`).join('')}</select></label><label>${esc(p.region)}<select data-ref-region><option value="all">${esc(p.allRegions)}</option>${Object.entries(regions).map(([key,label])=>`<option value="${key}">${esc(label)}</option>`).join('')}</select></label><button class="button button-outline" type="button" data-ref-clear>${esc(p.clearFilters)}</button></div>`;
  const cards=referencePackageRows.map(row=>{
    const href=rootPath(`/${locale}/${routes.packages}/${row.slug}/`);
    const media=referencePackageMedia(row);
    const price=row.prices[0]||p.noPrice;
    return `<article class="reference-package-card" data-ref-card data-duration="${row.durationClass}" data-interest="${esc(row.category)}" data-region="${esc(row.region)}"><div class="reference-package-title"><a class="package-card-image" href="${href}" aria-label="${esc(row.title[locale])}">${media?`<img src="${media.src}" alt="${esc(media.alt[locale])}" width="1000" height="650" loading="lazy" decoding="async">`:row.slug==='agastya-online-appraisal'?`<div class="package-service-art" role="img" aria-label="${esc(p.onlineServiceArt)}"><span aria-hidden="true">◌</span></div>`:''}</a><div><div class="package-card-meta"><span>${esc(categories[row.category]||p.otherServices)} · ${esc(regions[row.region]||p.allRegions)}</span>${packagePriceActions(locale,row.title[locale],packageDuration(row.duration,locale),'',href)}</div><h2><a href="${href}">${esc(row.title[locale])}</a></h2><p>${esc(packageDuration(row.duration,locale))}</p><p class="reference-price">${esc(price)}</p><b><a href="${href}">${esc(p.details)} ↗</a></b></div></div>${paymentPending(p.payWithRazorpay,p.paymentSetupPending)}</article>`;
  }).join('');
  return `<section class="section reference-catalog"><div class="reference-catalog-heading"><p class="reference-disclosure">${esc(p.text)}</p><p class="small-note">${esc(p.checked)}</p></div>${filters}<p class="reference-results" role="status" aria-live="polite" data-ref-results>${referencePackageRows.length} ${esc(p.results)}</p><div class="reference-package-grid">${cards}</div></section>`;
}

export function renderReferencePackage(locale,slug) {
  const t=content[locale],p=t.packages,row=referencePackageRows.find(x=>x.slug===slug);
  if(!row)return '';
  const url=`/${locale}/${routes.packages}/${slug}/`,prev=locale==='ja'?'en':'ja',origin=env.SITE_URL?.replace(/\/$/,''),abs=x=>origin?origin+x:x;
  const media=referencePackageMedia(row);
  const title=row.title[locale],desc=`${title} — ${p.detailIntro}`;
  const priceList=row.prices.length?`<ul>${row.prices.map(price=>`<li>${esc(price)}</li>`).join('')}</ul>`:`<p>${esc(p.noPrice)}</p>`;
  const note=row.note?`<p class="small-note">${esc(row.note)}</p>`:'';
  const alternate=`/${prev}/${routes.packages}/${slug}/`;
  const image=media?`<figure class="reference-package-hero"><img src="${media.src}" alt="${esc(media.alt[locale])}" width="1400" height="850" fetchpriority="high" decoding="async"><figcaption>${esc(media.alt[locale])}</figcaption>${photoCredit(media,t)}</figure>`:row.slug==='agastya-online-appraisal'?`<figure class="reference-package-hero package-service-art" role="img" aria-label="${esc(p.onlineServiceArt)}"><span aria-hidden="true">◌</span><figcaption>${esc(p.onlineServiceArt)}</figcaption></figure>`:'';
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | TOPINDIATOURS</title><meta name="description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)} | TOPINDIATOURS"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${abs(url)}"><link rel="canonical" href="${abs(url)}"><link rel="alternate" hreflang="ja" href="${abs(`/ja/${routes.packages}/${slug}/`)}"><link rel="alternate" hreflang="en" href="${abs(`/en/${routes.packages}/${slug}/`)}"><link rel="alternate" hreflang="x-default" href="${abs(`/ja/${routes.packages}/${slug}/`)}"><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head><body><a class="skip-link" href="#main">${esc(locale==='ja'?'本文へ移動':'Skip to content')}</a>${siteHeader(locale,t,'packages',alternate)}<main id="main">${cinematicHero(locale,'packages',t,{title,lead:packageDuration(row.duration,locale),note:''})}<section class="section reference-package-detail">${image}<div class="reference-detail-columns"><article><h2>${esc(p.duration)}</h2><p>${esc(packageDuration(row.duration,locale))}</p></article><article><h2>${esc(p.region)}</h2><p>${esc(packageRegions[locale][row.region]||p.allRegions)}</p></article><article class="reference-price-panel"><h2>${esc(p.price)}</h2>${priceList}<p>${esc(p.priceNote)}</p><a class="package-badge badge-accent package-price-jump" href="#package-inquiry">${locale==='ja'?'料金はお問い合わせください':'Enquire about pricing'} <span aria-hidden="true">↓</span></a>${paymentPending(p.payWithRazorpay,p.paymentSetupPending)}</article></div>${note}<section class="reference-source"><h2>${esc(p.source)}</h2><p>${esc(p.sourceDetails)}</p></section><section class="package-booking-card" id="package-inquiry" tabindex="-1"><h2>${locale==='ja'?'このツアーを相談・予約する':'Book or customize this trip'}</h2>${form(locale,t,'details',[title,packageDuration(row.duration,locale)].join(' · '))}</section><nav class="destination-detail-actions"><a class="button button-outline" href="${link(locale,routes.packages)}">${esc(t.cta.back)}</a><a class="button button-dark" href="${link(locale,routes.custom)}">${esc(t.cta.plan)} →</a></nav></section></main>${siteFooter(locale,t,'packages')}<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'TouristTrip','name':title,'description':desc,'url':abs(url),'inLanguage':locale})}</script></body></html>`;
}

const excerpt = (txt='', max=165) => txt.length > max ? `${txt.slice(0, max).trimEnd()}…` : txt;
const categoryMedia = photoKey => destinationPhotos[photoKey] || destinationPhotos.jaipur;

function renderDestinationsHub(locale, t, p) {
  const allLabel = locale === 'ja' ? 'すべて表示' : 'All categories';
  const pkgWord = locale === 'ja' ? '件のツアー' : 'packages';
  const exploreLabel = locale === 'ja' ? 'ツアー一覧を見る' : 'Explore packages';
  const chips = `<div class="filter-bar" role="group" aria-label="${locale === 'ja' ? 'カテゴリーで絞り込む' : 'Filter by category'}"><button class="filter-chip active" type="button" data-gp-filter="all">${esc(allLabel)}</button>${grandparentGroups.map(gp => `<button class="filter-chip" type="button" data-gp-filter="${esc(gp.slug)}">${esc(gp.label[locale])}</button>`).join('')}</div>`;
  const gpSections = grandparentGroups.map((gp, gpIdx) => {
    const parents = gp.parents.map(ps => destinationCategories.find(c => c.slug === ps)).filter(Boolean);
    const cards = parents.map((cat, i) => {
      const media = categoryMedia(cat.photoKey);
      const photo = media.gallery?.[0] || media;
      const href = rootPath(`/${locale}/${routes.destinations}/${cat.slug}/`);
      const countText = `${cat.packages.length} ${pkgWord}`;
      return `<article class="destination-card"><a class="destination-image-link" href="${href}" aria-label="${esc(cat.title[locale])}"><img class="destination-photo" src="${photo.src}" alt="${esc(photo.alt[locale])}" width="1000" height="650" loading="lazy" decoding="async"></a><div class="destination-card-copy"><a class="destination-number destination-region-link" href="${href}">${String(i + 1).padStart(2, '0')} / ${esc(gp.label[locale])} · ${esc(countText)}</a><h3><a class="destination-title-link" href="${href}">${esc(cat.title[locale])}</a></h3><p>${esc(excerpt(cat.description[locale]))}</p><a class="text-link" href="${href}">${esc(exploreLabel)} ↗</a></div></article>`;
    }).join('');
    return `<section class="gp-section" data-gp-section="${esc(gp.slug)}"><header class="section-head gp-header"><div><p class="eyebrow">${String(gpIdx + 1).padStart(2, '0')} / ${esc(gp.eyebrow[locale])}</p><h2>${esc(gp.label[locale])}</h2></div><p>${esc(gp.summary[locale])}</p></header><div class="destination-grid">${cards}</div></section>`;
  }).join('');
  const classicHeading = locale === 'ja' ? '注目エリア・文化遺産の詳細ガイド' : 'Featured place guides';
  const classicSub = locale === 'ja' ? '各地の歴史や見どころ、建築背景をより深く知ることができます。' : 'In-depth cultural profiles for signature heritage places across India.';
  const classicCards = catalog[locale].destinations.map((x, i) => {
    const media = destinationPhotos[x[0]];
    const destinationHref = rootPath(`/${locale}/destinations/${x[0]}/`);
    return `<article class="destination-card"><a class="destination-image-link" href="${destinationHref}" aria-label="${esc(locale === 'ja' ? `${x[1]}の詳しい情報` : `View details for ${x[1]}`)}"><img class="destination-photo" src="${media.src}" alt="${esc(media.alt[locale])}" width="1000" height="650" loading="lazy" decoding="async"></a><div class="destination-card-copy"><a class="destination-number destination-region-link" href="${destinationHref}">${String(i + 1).padStart(2, '0')} / ${esc(x[2])}</a><h3><a class="destination-title-link" href="${destinationHref}">${esc(x[1])}</a></h3><p>${esc(x[4])}</p><a class="text-link" href="${destinationHref}">${locale === 'ja' ? '旅先について' : 'Explore place'} ↗</a></div></article>`;
  }).join('');
  return `<section class="page-intro"><p class="eyebrow">INDIA &amp; ASIA / DESTINATIONS</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro)}</p><p>${esc(p.text)}</p></section><section class="section">${chips}${gpSections}<section class="gp-section classic-places"><header class="section-head gp-header"><div><p class="eyebrow">HERITAGE / PLACES</p><h2>${esc(classicHeading)}</h2></div><p>${esc(classicSub)}</p></header><div class="destination-grid">${classicCards}</div></section>${approval(t, p.note)}</section>`;
}

function renderHomeSectionsAfterIntro(locale, t, p) {
  const isJa = locale === 'ja';
  const featuredSlugs = [
    'triangulo-dorado',
    'triangulo-dorado-con-varanasi',
    'mejores-de-rajasthan-con-taj-mahal',
    'viaje-a-kerala',
    'viaje-a-leh-y-ladakh',
    'paquete-completo-de-viaje-a-nepal',
  ];
  const featuredCards = featuredSlugs.map(slug => {
    const pkg = destinationPackages[slug];
    if (!pkg) return '';
    const media = categoryMedia(pkg.photoKey);
    const photo = media.gallery?.[0] || media;
    const href = rootPath(`/${locale}/${routes.destinations}/packages/${pkg.slug}/`);
    const daysCount = pkg.itinerary[locale].length;
    const metaTag = `${packageDuration(pkg.duration,locale)} · ${isJa ? `${daysCount}日間の詳細日程` : `${daysCount}-day itinerary`}`;
    return `<article class="home-pkg-card"><a class="home-pkg-media" href="${href}"><img src="${photo.src}" alt="${esc(photo.alt[locale])}" width="1000" height="650" loading="lazy" decoding="async"><span class="home-pkg-badge">${esc(packageDuration(pkg.duration,locale))}</span></a><div class="home-pkg-body"><div class="package-card-meta"><span class="home-pkg-meta">${esc(metaTag)}</span>${packagePriceActions(locale,pkg.title[locale],packageDuration(pkg.duration,locale),pkg.route[locale],href)}</div><h3><a href="${href}">${esc(pkg.title[locale])}</a></h3><p class="home-pkg-route">${esc(pkg.route[locale])}</p><p class="home-pkg-desc">${esc(excerpt(pkg.overview[locale][0] || pkg.route[locale], 115))}</p><a class="text-link" href="${href}">${esc(isJa ? '日程・詳細を見る' : 'View itinerary')} →</a></div></article>`;
  }).join('');

  const gpCards = grandparentGroups.map((gp, idx) => {
    const sampleParent = gp.parents.map(ps => destinationCategories.find(c => c.slug === ps)).find(Boolean);
    const media = categoryMedia(sampleParent?.photoKey || 'jaipur');
    const photo = media.gallery?.[0] || media;
    const topParents = gp.parents.slice(0, 3).map(ps => destinationCategories.find(c => c.slug === ps)).filter(Boolean);
    const parentPills = topParents.map(cat => `<a class="home-mini-pill" href="${rootPath(`/${locale}/${routes.destinations}/${cat.slug}/`)}">${esc(cat.title[locale])}</a>`).join('');
    const gpHref = rootPath(`/${locale}/${routes.destinations}/${sampleParent?.slug || ''}${sampleParent ? '/' : ''}`);
    return `<article class="home-gp-card"><a class="home-gp-thumb" href="${gpHref}"><img src="${photo.src}" alt="${esc(photo.alt[locale])}" width="1000" height="650" loading="lazy" decoding="async"><span class="home-gp-num">${String(idx + 1).padStart(2, '0')}</span></a><div class="home-gp-body"><span class="eyebrow">${esc(gp.eyebrow[locale])}</span><h3><a href="${gpHref}">${esc(gp.label[locale])}</a></h3><p>${esc(gp.summary[locale])}</p><div class="home-gp-pills">${parentPills}</div><a class="text-link" href="${rootPath(`/${locale}/${routes.destinations}/`)}">${esc(isJa ? `全${gp.parents.length}エリアを見る` : `All ${gp.parents.length} categories`)} ↗</a></div></article>`;
  }).join('');

  const spotlightPlaces = [
    { slug: 'viaje-a-rajasthan', photoKey: 'udaipur', tag: isJa ? '王宮と砂漠' : 'Palaces & Desert', title: isJa ? 'ラージャスターン' : 'Rajasthan', desc: isJa ? 'ジャイプール、ウダイプール、ジャイサルメールを巡る王道の宮殿旅。' : 'Pink City palaces, lakeside Udaipur and golden desert forts.' },
    { slug: 'viajes-a-kerala', photoKey: 'kerala', tag: isJa ? '水辺と癒し' : 'Backwaters & Spice', title: isJa ? 'ケーララ' : 'Kerala', desc: isJa ? 'ハウスボートで巡る運河、ムンナールの茶畑、本場のアーユルヴェーダ。' : 'Houseboat lagoons, misty tea hills and coastal serenity.' },
    { slug: 'viaje-a-bhutan', photoKey: 'bhutan', tag: isJa ? 'ヒマラヤの王国' : 'Himalayan Kingdom', title: isJa ? 'ブータン' : 'Bhutan', desc: isJa ? 'タクツァン僧院と祈りの谷を巡る、心静かなヒマラヤの旅。' : 'Cliffside monasteries, alpine passes and living Buddhist culture.' },
    { slug: 'hampi', photoKey: 'hampi', tag: isJa ? '世界遺産・秘境' : 'Quiet Heritage', title: isJa ? 'ハンピ' : 'Hampi', desc: isJa ? '巨岩とトゥンガバドラ川のほとりに広がるヴィジャヤナガル王国の遺跡群。' : 'Monumental granite boulders and Vijayanagara temple ruins.' },
  ];
  const spotlightCards = spotlightPlaces.map(item => {
    const media = categoryMedia(item.photoKey);
    const photo = media.gallery?.[0] || media;
    const href = rootPath(`/${locale}/${routes.destinations}/${item.slug}/`);
    return `<article class="home-spot-card"><a class="home-spot-link" href="${href}"><img src="${photo.src}" alt="${esc(photo.alt[locale])}" width="900" height="650" loading="lazy" decoding="async"><span class="home-spot-shade"></span><div class="home-spot-copy"><span>${esc(item.tag)}</span><h3>${esc(item.title)}</h3><p>${esc(item.desc)}</p><b>${esc(isJa ? '旅先を見る' : 'Explore')} ↗</b></div></a></article>`;
  }).join('');

  const themeChips = [
    { slug: 'viaje-en-tren-maharaja-express', en: 'Maharajas’ Express', ja: 'マハラジャズ・エクスプレス' },
    { slug: 'viaje-en-tren-palace-on-wheels', en: 'Palace on Wheels', ja: 'パレス・オン・ホイールズ' },
    { slug: 'safari-para-ver-tigres', en: 'Tiger Safaris', ja: 'タイガーサファリ' },
    { slug: 'tratamiento-ayurvedico', en: 'Ayurveda & Wellness', ja: 'アーユルヴェーダ' },
    { slug: 'viaje-con-yoga-y-meditacion', en: 'Yoga & Rishikesh', ja: 'ヨガ・リシケシュ' },
    { slug: 'ruta-de-budista-y-jainista', en: 'Buddhist Trail', ja: '仏教遺産ルート' },
    { slug: 'paquete-de-luna-de-miel', en: 'Honeymoon Escapes', ja: 'ハネムーン' },
  ].map(ch => `<a class="home-dark-chip" href="${rootPath(`/${locale}/${routes.destinations}/${ch.slug}/`)}">${esc(ch[locale])} ↗</a>`).join('');

  const pillars = isJa
    ? [
        ['01', '完全プライベート手配', '専属ドライバーと厳選ホテルで、安心・快適なペースでご案内します。'],
        ['02', '日本語・英語サポート', '主要都市での日本語ガイド手配や24時間現地サポートに対応。'],
        ['03', '柔軟なオーダーメイド', '日程、興味、ご予算に合わせて既存の旅程を自由にアレンジ可能。'],
        ['04', 'インド＆周辺アジア網羅', '北・南インドからネパール、ブータン、豪華列車まで72プラン掲載。'],
      ]
    : [
        ['01', 'Private Car & Verified Stays', 'Comfortable air-conditioned transport with experienced drivers and handpicked hotels.'],
        ['02', 'Japanese & English Support', 'Bilingual planning support and experienced local guides on request across major cities.'],
        ['03', 'Tailored to Your Pace', 'Customize any of our 72 routes around your preferred dates, interests and budget.'],
        ['04', 'India, Himalayas & Luxury Rail', 'From the Golden Triangle and Kerala to Nepal, Bhutan and iconic heritage trains.'],
      ];
  const pillarCards = pillars.map(([num, title, copy]) => `<div class="home-pillar"><span>${num}</span><h3>${esc(title)}</h3><p>${esc(copy)}</p></div>`).join('');

  return `
    <section class="section home-section-tinted">
      <header class="section-head">
        <div>
          <p class="eyebrow">01 / ${esc(isJa ? 'おすすめの定番旅程' : 'SIGNATURE JOURNEYS')}</p>
          <h2>${esc(isJa ? '厳選インド＆ヒマラヤ周遊ツアー' : 'Curated India & Himalayan Circuits')}</h2>
        </div>
        <p>${esc(isJa ? '王道のゴールデン・トライアングルからラージャスターン、ケーララ、ラダック、ネパールまで、詳細日程つきの人気プラン。' : 'Explore our most requested itineraries—each complete with day-by-day plans, inclusions and transparent details.')}</p>
      </header>
      <div class="home-packages-grid">${featuredCards}</div>
      <div class="home-section-cta"><a class="button button-dark" href="${link(locale, routes.destinations)}">${esc(isJa ? '全72ツアー・48エリアを見る' : 'Explore all 72 itineraries')} →</a></div>
    </section>

    <section class="section">
      <header class="section-head">
        <div>
          <p class="eyebrow">02 / ${esc(isJa ? '6つのカテゴリーから探す' : 'DISCOVER BY CATEGORY')}</p>
          <h2>${esc(isJa ? '旅のスタイルから見つけるインドとアジア' : 'Six Ways to Experience India & Asia')}</h2>
        </div>
        <p>${esc(isJa ? '地域別・州別・アジア周辺国・テーマ別・都市別ショート・豪華列車の6つの入口からお選びいただけます。' : 'Browse by region, state circuit, neighbouring Asian country, travel interest, weekend city base or luxury train.')}</p>
      </header>
      <div class="home-gp-grid">${gpCards}</div>
    </section>

    <section class="section home-section-tinted">
      <header class="section-head">
        <div>
          <p class="eyebrow">03 / ${esc(isJa ? '憧れの都市と隠れた名所' : 'ICONIC & QUIET CORNERS')}</p>
          <h2>${esc(isJa ? '王宮の都から、静かな手仕事の町へ' : 'From Royal Palaces to Living Traditions')}</h2>
        </div>
        <p>${esc(isJa ? '名高い歴史都市と、まだ知られていない静かな風景をバランスよく組み合わせて旅を組み立てられます。' : 'Pair celebrated landmarks with calmer river valleys, backwaters and timeless temple towns.')}</p>
      </header>
      <div class="home-showcase-grid">${spotlightCards}</div>
    </section>

    <section class="home-dark-band">
      <div class="home-dark-inner">
        <div class="home-dark-intro">
          <p class="eyebrow">04 / ${esc(isJa ? '特別なテーマ・豪華列車' : 'LUXURY RAIL & CURATED THEMES')}</p>
          <h2>${esc(isJa ? '旅の目的やこだわりから、理想の一本を。' : 'Tailored around how you want to travel.')}</h2>
          <p>${esc(isJa ? '豪華寝台列車、野生のトラに出会うサファリ、アーユルヴェーダやヨガ、仏教聖地巡礼まで、ご希望に合わせてご提案します。' : 'Whether stepping aboard a royal train, tracking Bengal tigers, or retreating to the Himalayas, every detail is shaped with care.')}</p>
          <div class="home-dark-chips">${themeChips}</div>
          <a class="button button-cinema" href="${link(locale, routes.custom)}">${esc(t.cta.plan)} →</a>
        </div>
        <div class="home-pillars-grid">${pillarCards}</div>
      </div>
    </section>

    <section class="feature-strip">
      <div>
        <p class="eyebrow">05 / TOPINDIATOURS</p>
        <h2>${esc(isJa ? 'あなただけのインド旅行を、一緒に形にしませんか？' : 'Ready to shape your private journey?')}</h2>
        <p>${esc(isJa ? 'ご希望の時期、日数、訪れたい場所をお知らせください。経験豊富なチームが最適な旅程をご案内します。' : 'Share your preferred travel dates, pace and interests—our team will craft a personalized route for you.')}</p>
      </div>
      <div class="home-strip-actions">
        <a class="button button-dark" href="${link(locale, routes.custom)}">${esc(t.cta.plan)} →</a>
        <a class="button button-outline" href="${link(locale, routes.faqs)}">${esc(isJa ? 'よくある質問' : 'Read FAQs')}</a>
      </div>
    </section>
  `;
}

function body(locale, key, t) {
  const p=t[key];
  switch(key) {
    case 'home': return `<section class="hero"><div class="hero-copy"><p class="eyebrow">${esc(t.eyebrow)}</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro)}</p><p>${esc(p.sub)}</p><div class="actions"><a class="button button-light" href="${link(locale,routes.destinations)}">${esc(t.cta.explore)} <span>→</span></a><a class="button button-outline" href="${link(locale,routes.custom)}">${esc(t.cta.plan)}</a></div></div><div class="hero-art" role="img" aria-label="${esc(t.common.image)}"><span class="art-sun"></span><span class="art-ridge ridge-one"></span><span class="art-ridge ridge-two"></span><span class="art-caption">INDIA · ${locale.toUpperCase()}</span></div></section><section class="section intro-band"><p class="eyebrow">${esc(t.eyebrow)}</p><h2>${esc(p.panel)}</h2><p class="section-lead">${esc(p.panelText)}</p></section>${renderHomeSectionsAfterIntro(locale, t, p)}`;
    case 'about': {
      const story=(p.storyParagraphs||[p.storyText]).map(copy=>`<p>${esc(copy)}</p>`).join('');
      const services=p.services.map(([title,copy],i)=>`<article class="card" id="about-service-${i}"><span class="card-mark" aria-hidden="true"></span><h3>${esc(title)}</h3><p>${esc(copy)}</p></article>`).join('');
      return `<section class="page-intro"><p class="eyebrow">${esc(p.pageEyebrow)}</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro)}</p></section><section class="section two-col about-story"><div><p class="eyebrow">01 / ${esc(p.established)}</p><h2>${esc(p.story)}</h2></div><div class="about-story-copy">${story}<aside class="about-founder"><p class="eyebrow">${esc(p.founderTitle)}</p><p>${esc(p.founderProfile)}</p></aside></div></section><section class="section about-purpose"><header class="section-head"><div><p class="eyebrow">02 / ${esc(p.purposeLabel)}</p><h2>${esc(p.missionVisionTitle)}</h2></div></header><div class="card-grid">${card(p.mission,p.missionText)}${card(p.vision,p.visionText)}</div></section><section class="section about-services" id="about-travel-highlights"><header class="section-head"><div><p class="eyebrow">03 / ${esc(p.servicesLabel)}</p><h2>${esc(p.servicesTitle)}</h2></div></header><div class="card-grid">${services}</div></section><section class="section about-difference"><div class="split-callout"><div><p class="eyebrow">04 / ${esc(p.differentiatorLabel)}</p><h2>${esc(p.differentiator)}</h2></div><p>${esc(p.differentiatorText)}</p></div><div class="card-grid">${card(p.approach,p.approachText)}${card(p.support,p.supportText)}</div><header class="section-head values-heading"><h2>${esc(p.valuesTitle)}</h2></header><div class="card-grid">${p.values.map(([title,copy])=>card(title,copy)).join('')}</div></section>`;
    }
    case 'destinations': return renderDestinationsHub(locale, t, p);
    case 'packages': return renderReferencePackageIndex(locale,t,p);
    case 'tours': return `<section class="page-intro"><p class="eyebrow">JOURNEYS / INDIA</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro)}</p><p>${esc(p.text)}</p></section><section class="section"><div class="filter-bar" role="group" aria-label="${locale==='ja'?'ツアーを絞り込む':'Filter packages'}">${[locale==='ja'?'すべて':'All packages',locale==='ja'?'日数':'Duration',locale==='ja'?'テーマ':'Interest',locale==='ja'?'地域':'Region'].map((x,i)=>`<button class="filter-chip ${i===0?'active':''}" data-package-filter="${i===0?'all':i===1?'duration':i===2?'interest':'region'}">${esc(x)}</button>`).join('')}</div><div class="card-grid package-grid">${catalog[locale].packages.map(x=>{const media=destinationPhotos[x[5][0]],href=rootPath(`/${locale}/${routes.tours}/${x[0]}/`),placeHref=rootPath(`/${locale}/${routes.destinations}/${x[5][0]}/`);return `<article class="card package-card" data-package="${esc(x[2]+' '+x[3]+' '+x[4])}"><a class="package-image-link" href="${placeHref}" aria-label="${esc(locale==='ja'?`${media.alt.ja}：旅先の詳細を見る`:`${media.alt.en}: view destination details`)}"><img class="package-photo" src="${media.src}" alt="${esc(media.alt[locale])}" width="1000" height="650" loading="lazy" decoding="async"></a><div class="package-card-copy"><span class="card-mark"></span><small>${esc(x[2])} · ${esc(x[4])}</small><h3><a class="destination-title-link" href="${href}">${esc(x[1])}</a></h3><p>${esc(x[3])} · ${esc(t.common.price)}</p><a class="text-link" href="${href}">${esc(t.cta.details)} ↗</a></div></article>`}).join('')}</div>${approval(t,p.note)}</section><section class="feature-strip"><div><h2>${esc(t.custom.title)}</h2><p>${esc(t.custom.intro)}</p></div><a class="button button-dark" href="${link(locale,routes.custom)}">${esc(t.cta.plan)} →</a></section>`;
    case 'details': return `<section class="page-intro"><p class="eyebrow">${esc(t.nav.tours)} / ${esc(p.route)}</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro)}</p></section><section class="section"><div class="itinerary"><div class="itinerary-title"><p class="eyebrow">${esc(p.route)}</p><span>${esc(t.common.placeholder)}</span></div>${p.days.map((x,i)=>`<article class="day-row"><span class="day-num">${esc(t.common.day)} ${String(i+1).padStart(2,'0')}</span><div><h2>${esc(x[0])}</h2><p>${esc(x[1])}</p></div></article>`).join('')}</div><div class="detail-columns"><article><h2>${esc(p.included)}</h2><p>${esc(p.includedText)}</p></article><article><h2>${esc(p.excluded)}</h2><p>${esc(p.excludedText)}</p></article><article><h2>${esc(p.price)}</h2><p data-price>${esc(t.common.price)}</p><div class="currency-control"><label for="currency">${esc(t.common.currency)}</label><select id="currency" data-currency><option value="INR">INR · ${esc(t.common.rupee)}</option><option value="JPY">JPY · ${esc(t.common.yen)}</option></select><small data-currency-note>${esc(t.common.pending)}</small></div></article></div><article class="card"><h3>${locale==='ja'?'ホテルと交通':'Hotels and transport'}</h3><p>${t.common.pending}</p></article>${approval(t,p.note)}<div class="section-head"><h2>${locale==='ja'?'ツアーについて問い合わせる':'Ask about this journey'}</h2></div>${form(locale,t,key)}</section>`;
    case 'experiences': return `<section class="page-intro"><p class="eyebrow">INDIA / MOMENTS</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro)}</p><p>${esc(p.text)}</p></section><section class="section"><div class="experience-grid">${p.items.map((x,i)=>{const media=experiencePhotos[i%experiencePhotos.length],place=experienceDestinations[i],href=rootPath(`/${locale}/destinations/${place}/`),placeName=catalog[locale].destinations.find(d=>d[0]===place)?.[1]||place;return `<article class="experience-card"><a class="experience-image-link" href="${href}" aria-label="${esc(locale==='ja'?`${placeName}の詳しい情報`:`View ${placeName} details`)}"><img class="experience-photo" src="${media.src}" alt="${esc(experienceAlt[locale][i%experienceAlt[locale].length])}" width="1000" height="650" loading="lazy" decoding="async"></a>${photoCredit(media,t)}<div class="experience-card-copy"><span>0${i+1}</span><h2><a class="destination-title-link" href="${href}">${esc(x[0])}</a></h2><p>${esc(x[1])}</p><a class="text-link" href="${href}">${locale==='ja'?`${esc(placeName)}の見どころを見る`:`Explore ${esc(placeName)}`} ↗</a></div></article>`}).join('')}</div>${approval(t)}</section>`;
    case 'custom': return `<section class="page-intro"><p class="eyebrow">PLAN / TOGETHER</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro)}</p><p>${esc(p.text)}</p></section><section class="section form-section"><div><p class="eyebrow">01 / ${esc(p.formTitle)}</p><h2>${esc(p.formTitle)}</h2><p>${esc(t.validation.pending)}</p>${approval(t,t.validation.pending)}</div>${form(locale,t,key)}</section>`;
    case 'guide': return `<section class="page-intro"><p class="eyebrow">NOTES FOR YOUR JOURNEY</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro)}</p><p>${esc(p.text)}</p></section><section class="section guide-list">${catalog[locale].articles.map((x,i)=>`<a class="guide-item" href="${rootPath(`/${locale}/${routes.guide}/${x[0]}/`)}"><span>0${i+1} / ${esc(x[2])}</span><div><h2>${esc(x[1])}</h2><p>${esc(x[3])}</p></div><b aria-hidden="true">↗</b></a>`).join('')}${approval(t,p.text)}</section>`;
    case 'faqs': return `<section class="page-intro"><p class="eyebrow">HELP / FAQ</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro)}</p></section><section class="section faq-list">${p.items.map((x,i)=>`<details><summary><span>${String(i+1).padStart(2,'0')}</span>${esc(x[0])}<b aria-hidden="true">＋</b></summary><p>${esc(x[1])}</p></details>`).join('')}${p.sources?.length?`<aside class="faq-sources"><h2>${locale==='ja'?'参考情報':'Further information'}</h2><ul>${p.sources.map(([label,url])=>`<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a></li>`).join('')}</ul><p>${locale==='ja'?'リンク先の対象条件やサービス内容は変更される場合があります。渡航前に最新情報をご確認ください。':'Eligibility and service details may change; check current information before travel.'}</p></aside>`:''}</section>`;
    case 'contact': return `<section class="page-intro"><p class="eyebrow">CONTACT / TOPINDIATOURS</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.intro)}</p><p>${esc(p.text)}</p></section><section class="section form-section"><div><p class="eyebrow">01 / ${esc(p.formTitle)}</p><h2>${esc(p.formTitle)}</h2><h3>${esc(p.address)}</h3><p>${esc(p.addressText)}</p><p><strong>${esc(t.footer.emailLabel)}:</strong> <a class="text-link" href="mailto:${esc(t.footer.email)}">${esc(t.footer.email)} ↗</a></p>${approval(t,p.addressText)}<h3>${esc(p.reviews)}</h3><p>${esc(p.reviewsText)}</p></div>${form(locale,t,key)}</section>`;
  }
}

export function renderPage(locale,key) {
  const t=content[locale]||content.ja; const safeKey=routes[key]!==undefined?key:'home'; const title=t.seo[safeKey];
  const canonical=link(locale,routes[safeKey]); const alternate=link(locale==='ja'?'en':'ja',routes[safeKey]);
  let mainContent=body(locale,safeKey,t);
  const hero=safeKey==='packages'?cinematicHero(locale,safeKey,t,{note:''}):cinematicHero(locale,safeKey,t);
  if(safeKey==='home') mainContent=mainContent.replace(/<section class="hero">[\s\S]*?<\/section>/,hero);
  else mainContent=hero+mainContent.replace(/<section class="page-intro">[\s\S]*?<\/section>/,'');
  const currencySwitch=`<div class="currency-control"><label for="currency-list">${esc(t.common.currency)}</label><select id="currency-list" data-currency><option value="INR">INR · ${esc(t.common.rupee)}</option><option value="JPY">JPY · ${esc(t.common.yen)}</option></select><small data-currency-note>${esc(t.common.pending)}</small></div>`;
  if(safeKey==='tours')mainContent=mainContent.replace('<div class="card-grid package-grid">',`${currencySwitch}<div class="card-grid package-grid">`);
  if(safeKey==='contact') mainContent+=`<section class="section"><div class="map-placeholder" role="img" aria-label="${esc(t.contact.mapText)}"><span>${esc(t.contact.map)}</span><p>${esc(t.contact.mapText)}</p></div></section>`;
  const origin=env.SITE_URL?.replace(/\/$/,''); const abs=url=>origin?origin+url:url;
  return `<!doctype html><html lang="${locale}"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${esc(t[safeKey].intro)}"><meta name="theme-color" content="#f6f3ed">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(title)} | TOPINDIATOURS"><meta property="og:description" content="${esc(t[safeKey].intro)}"><meta property="og:locale" content="${locale==='ja'?'ja_JP':'en_IN'}"><meta property="og:url" content="${abs(canonical)}">
  <title>${esc(title)} | TOPINDIATOURS</title><link rel="canonical" href="${abs(canonical)}"><link rel="alternate" hreflang="ja" href="${abs(link('ja',routes[safeKey]))}"><link rel="alternate" hreflang="en" href="${abs(link('en',routes[safeKey]))}"><link rel="alternate" hreflang="x-default" href="${abs(link('ja',routes[safeKey]))}">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;500;600&family=Noto+Sans+JP:wght@300;400;500;600&family=Shippori+Mincho:wght@400;500&display=swap" rel="stylesheet"><link rel="stylesheet" href="${rootPath('/assets/site.css')}"><!--CURRENCY_CONFIG--><script defer src="${rootPath('/assets/site.js')}"></script></head>
  <body><a class="skip-link" href="#main">${esc(locale==='ja'?'本文へ移動':'Skip to content')}</a>${siteHeader(locale,t,safeKey,alternate)}<main id="main">${mainContent}</main>${siteFooter(locale,t,safeKey)}<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'TravelAgency','name':'TOPINDIATOURS','inLanguage':locale,'url':abs(canonical)})}</script></body></html>`;
}

export function renderDestination(locale, slug) {
  const t=content[locale], item=catalog[locale].destinations.find(x=>x[0]===slug); if(!item)return '';
  const url=`/${locale}/destinations/${slug}/`, other=`/${locale==='ja'?'en':'ja'}/destinations/${slug}/`, origin=env.SITE_URL?.replace(/\/$/,''); const abs=x=>origin?origin+x:x;
  const title=item[1], profile=destinationDetails[locale][slug], desc=profile.intro, media=destinationPhotos[slug];
  const gallery=media.gallery||[media];
  const galleryMarkup=gallery.map((photo,i)=>`<figure class="destination-detail-figure"><img class="destination-detail-photo" src="${photo.src}" alt="${esc(photo.alt[locale])}" width="1400" height="850" ${i===0?'fetchpriority="high"':'loading="lazy"'} decoding="async"><figcaption>${esc(photo.alt[locale])}${photoCredit(photo,t)}</figcaption></figure>`).join('');
  const highlights=profile.highlights.map(([heading,copy],i)=>{const photo=destinationHighlightPhotos[slug]?.[i];return `<article class="destination-highlight">${photo?`<img class="destination-highlight-photo" src="${photo.src}" alt="${esc(photo.alt[locale])}" width="1000" height="650" loading="lazy" decoding="async">${photoCredit(photo,t)}`:''}<div class="destination-highlight-copy"><span class="eyebrow">${esc(item[2])}</span><h3>${esc(heading)}</h3><p>${esc(copy)}</p></div></article>`}).join('');
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | ${esc(t.nav.destinations)} | TOPINDIATOURS</title><meta name="description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)} | TOPINDIATOURS"><meta property="og:description" content="${esc(desc)}"><link rel="canonical" href="${abs(url)}"><link rel="alternate" hreflang="ja" href="${abs(`/ja/destinations/${slug}/`)}"><link rel="alternate" hreflang="en" href="${abs(`/en/destinations/${slug}/`)}"><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head><body><a class="skip-link" href="#main">${esc(locale==='ja'?'本文へ移動':'Skip to content')}</a>${siteHeader(locale,t,'destinations',other)}<main id="main">${cinematicHero(locale,'destinations',t,{title,lead:desc,note:`${item[2]} · ${item[3]}`})}<section class="section"><article class="destination-detail"><header class="destination-detail-heading"><p class="eyebrow">${esc(item[2])} / ${esc(item[3])}</p><h2>${esc(t.destinations.placeDetails)}</h2></header><div class="destination-photo-gallery">${galleryMarkup}</div><section class="destination-highlights" aria-labelledby="destination-highlights-title"><header class="section-head"><h2 id="destination-highlights-title">${esc(t.destinations.detailHeading)}</h2></header><div class="destination-highlights-grid">${highlights}</div></section>${approval(t,t.common.pending)}<nav class="destination-detail-actions" aria-label="${esc(locale==='ja'?'旅先の次のステップ':'Destination next steps')}"><a class="button button-outline" href="/${locale}/${routes.destinations}/">${esc(t.destinations.backToDestinations)}</a><a class="button button-dark" href="${link(locale,routes.custom)}">${esc(t.destinations.planThisPlace)} <span aria-hidden="true">→</span></a></nav></article></section></main>${siteFooter(locale,t,'destinations')}<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'TouristDestination','name':title,'description':desc,'inLanguage':locale})}</script></body></html>`;
}

export function renderPackage(locale, slug) {
  const t=content[locale], item=catalog[locale].packages.find(x=>x[0]===slug); if(!item)return '';
  const stops=item[5].map(id=>catalog[locale].destinations.find(d=>d[0]===id)).filter(Boolean);
  if(stops.length!==3)return '';
  const url=`/${locale}/${routes.tours}/${slug}/`, prev=locale==='ja'?'en':'ja', origin=env.SITE_URL?.replace(/\/$/,''), abs=x=>origin?origin+x:x;
  const photos=stops.map(place=>{const media=destinationPhotos[place[0]],photo=media.gallery?.[0]||media;return `<article class="package-stop"><a class="package-stop-image" href="/${locale}/${routes.destinations}/${place[0]}/" aria-label="${esc(locale==='ja'?`${place[1]}の詳細を見る`:`View ${place[1]} destination details`)}"><img src="${photo.src}" alt="${esc(photo.alt[locale])}" width="1000" height="650" loading="lazy" decoding="async"></a>${photoCredit(photo,t)}<div class="package-stop-copy"><span>${esc(place[2])}</span><h2><a class="destination-title-link" href="/${locale}/${routes.destinations}/${place[0]}/">${esc(place[1])}</a></h2><p>${esc(place[4])}</p><a class="text-link" href="/${locale}/${routes.destinations}/${place[0]}/">${locale==='ja'?'旅先の見どころを見る':'Explore destination'} ↗</a></div></article>`}).join('');
  const details=t.details, canonical=abs(url), alternate=abs(`/${prev}/${routes.tours}/${slug}/`), inquiry=form(locale,t,'details',item[1]);
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(item[1])} | ${esc(t.nav.tours)} | TOPINDIATOURS</title><meta name="description" content="${esc(stops.map(x=>x[1]).join(', '))} — ${esc(item[3])}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(item[1])} | TOPINDIATOURS"><meta property="og:description" content="${esc(stops.map(x=>x[1]).join(', '))}"><link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="ja" href="${abs(`/ja/${routes.tours}/${slug}/`)}"><link rel="alternate" hreflang="en" href="${abs(`/en/${routes.tours}/${slug}/`)}"><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head><body><a class="skip-link" href="#main">${esc(locale==='ja'?'本文へ移動':'Skip to content')}</a>${siteHeader(locale,t,'tours',alternate)}<main id="main">${cinematicHero(locale,'tours',t,{title:item[1],lead:locale==='ja'?`${stops.map(x=>x[1]).join('・')}を巡る旅のアイデア。`:`A journey idea featuring ${stops.map(x=>x[1]).join(', ')}.`,note:`${item[2]} · ${item[3]} · ${item[4]}`})}<section class="section"><header class="section-head"><div><p class="eyebrow">${esc(item[4])}</p><h2>${locale==='ja'?'旅先と見どころ':'Places along this journey'}</h2></div><p>${esc(details.note)}</p></header><div class="package-stops-grid">${photos}</div><section class="package-planning-note"><h2>${esc(details.price)}</h2><p>${esc(details.priceText)}</p><p>${esc(details.includedText)} ${esc(details.excludedText)}</p><p>${esc(details.note)}</p></section><div class="destination-detail-actions"><a class="button button-outline" href="/${locale}/${routes.tours}/">${esc(t.cta.back)}</a><a class="button button-dark" href="${link(locale,routes.custom)}">${esc(t.cta.plan)} →</a></div></section><section class="section form-section"><div><p class="eyebrow">01 / ${esc(details.title)}</p><h2>${locale==='ja'?'この旅について問い合わせる':'Ask about this journey'}</h2><p>${esc(t.common.pending)}</p></div>${inquiry}</section></main>${siteFooter(locale,t,'tours')}<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'TouristTrip','name':item[1],'touristType':item[3],'itinerary':stops.map(x=>({'@type':'TouristAttraction','name':x[1]})),'inLanguage':locale})}</script></body></html>`;
}

export function renderLuxuryTrains(locale) {
  const t=content[locale],ja=locale==='ja',prev=ja?'en':'ja';
  const title=ja?'豪華列車の旅':'Luxury train trips';
  const lead=ja?'インドを代表する3つの豪華列車の旅をご覧ください。':'Explore journeys aboard India’s three featured luxury trains.';
  const group=grandparentGroups.find(g=>g.slug==='luxury-trains');
  const trains=(group?.parents||[]).map(slug=>destinationCategories.find(c=>c.slug===slug)).filter(Boolean);
  const photoKey=cat=>cat.slug==='viaje-en-tren-deccan-odyssey'?'deccan-odyssey':cat.slug==='viaje-en-tren-maharaja-express'?'orchha-mahal':cat.photoKey;
  const cards=trains.map(cat=>{
    const photo=categoryMedia(photoKey(cat));
    const href=rootPath(`/${locale}/${routes.destinations}/${cat.slug}/`);
    return `<article class="destination-card"><a class="destination-image-link" href="${href}" aria-label="${esc(cat.title[locale])}"><img class="destination-photo" src="${photo.src}" alt="${esc(photo.alt[locale])}" width="1000" height="650" loading="lazy" decoding="async"></a><div class="destination-card-copy"><h2><a class="destination-title-link" href="${href}">${esc(cat.title[locale])}</a></h2><p>${esc(excerpt(cat.description[locale]))}</p><a class="text-link" href="${href}">${ja?'日程を見る':'View journeys'} ↗</a></div></article>`;
  }).join('');
  const credits=[...new Set(trains.map(photoKey))].map(key=>photoCredit(categoryMedia(key),t)).filter(Boolean).join('');
  const alternate=rootPath(`/${prev}/${routes.destinations}/luxury-trains/`);
  const origin=env.SITE_URL?.endsWith('/')?env.SITE_URL.slice(0,-1):(env.SITE_URL||'');
  const url=origin+rootPath(`/${locale}/${routes.destinations}/luxury-trains/`);
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | TOPINDIATOURS</title><meta name="description" content="${esc(lead)}"><link rel="canonical" href="${url}"><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head><body><a class="skip-link" href="#main">${ja?'本文へ移動':'Skip to content'}</a>${siteHeader(locale,t,'destinations',alternate)}<main id="main">${cinematicHero(locale,'destinations',t,{title,lead,note:'',photos:[categoryMedia('luxury-train')]})}<section class="section"><div class="destination-grid">${cards}</div>${credits?`<details class="package-photo-credits"><summary>${ja?'写真のクレジット':'Photo credits'}</summary>${credits}</details>`:''}</section></main>${siteFooter(locale,t,'destinations')}</body></html>`;
}

export function renderDestinationCategory(locale, slug) {
  const t = content[locale] || content.ja;
  const cat = destinationCategories.find(c => c.slug === slug);
  if (!cat) return '';
  const gp = grandparentGroups.find(g => g.slug === cat.grandparentSlug);
  const gpLabel = gp ? gp.label[locale] : t.nav.destinations;
  const url = `/${locale}/${routes.destinations}/${slug}/`;
  const origin = env.SITE_URL?.replace(/\/$/, '');
  const abs = x => origin ? origin + x : x;
  const media = categoryMedia(cat.photoKey);
  const photos = media.gallery || [media];
  const title = cat.title[locale];
  const desc = cat.description[locale] || t.destinations.intro;
  const pkgs = cat.packages.map(ps => destinationPackages[ps]).filter(Boolean);
  const viewLabel = locale === 'ja' ? '詳細・日程・含まれるものを見る' : 'View itinerary, inclusions & details';
  const emptyHeading = locale === 'ja' ? 'オーダーメイドで手配可能です' : 'Custom private itineraries available';
  const emptyBody = locale === 'ja'
    ? 'この地域のツアーは、ご希望の日程・宿泊クラス・関心に合わせてオーダーメイドで作成します。'
    : 'Journeys for this destination are tailored to your preferred dates, hotel tier, and travel pace.';
  const pkgCards = pkgs.length
    ? `<div class="reference-package-grid">${pkgs.map(pkg => {
        const pm = categoryMedia(pkg.photoKey);
        const pPhoto = pm.gallery?.[0] || pm;
        const pHref = rootPath(`/${locale}/${routes.destinations}/packages/${pkg.slug}/`);
        const ov = excerpt(pkg.overview[locale]?.[0] || pkg.route[locale], 130);
        const metaLine = locale === 'ja'
          ? `詳細日程 ${pkg.itinerary[locale].length}日間 · 含まれるもの ${pkg.includes[locale].length}項目 · 含まれないもの ${pkg.doesNotInclude[locale].length}項目`
          : `${pkg.itinerary[locale].length}-day itinerary · ${pkg.includes[locale].length} includes · ${pkg.doesNotInclude[locale].length} excludes`;
        return `<article class="reference-package-card"><div class="reference-package-title"><a class="package-card-image" href="${pHref}" aria-label="${esc(pkg.title[locale])}"><img src="${pPhoto.src}" alt="${esc(pPhoto.alt[locale])}" width="1000" height="650" loading="lazy" decoding="async"></a><div><div class="package-card-meta"><span>${esc(packageDuration(pkg.duration,locale))} · ${esc(gpLabel)}</span>${packagePriceActions(locale,pkg.title[locale],packageDuration(pkg.duration,locale),pkg.route[locale],pHref)}</div><h2><a href="${pHref}">${esc(pkg.title[locale])}</a></h2><p>${esc(pkg.route[locale])}</p><p>${esc(ov)}</p><p class="reference-price">${esc(metaLine)}</p><b><a href="${pHref}">${esc(viewLabel)} ↗</a></b></div></div></article>`;
      }).join('')}</div>`
    : `<article class="reference-source"><h2>${esc(emptyHeading)}</h2><p>${esc(emptyBody)}</p><a class="button button-dark" href="${link(locale, routes.custom)}">${esc(t.cta.plan)} →</a></article>`;
  const other = `/${locale === 'ja' ? 'en' : 'ja'}/${routes.destinations}/${slug}/`;
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | ${esc(gpLabel)} | TOPINDIATOURS</title><meta name="description" content="${esc(excerpt(desc, 155))}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)} | TOPINDIATOURS"><meta property="og:description" content="${esc(excerpt(desc, 155))}"><link rel="canonical" href="${abs(url)}"><link rel="alternate" hreflang="ja" href="${abs(`/ja/${routes.destinations}/${slug}/`)}"><link rel="alternate" hreflang="en" href="${abs(`/en/${routes.destinations}/${slug}/`)}"><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head><body><a class="skip-link" href="#main">${esc(locale === 'ja' ? '本文へ移動' : 'Skip to content')}</a>${siteHeader(locale, t, 'destinations', other)}<main id="main">${cinematicHero(locale, 'destinations', t, { title, lead: desc, note: `${gpLabel} · ${pkgs.length} ${locale === 'ja' ? '件のツアー' : 'packages'}`, photos })}<section class="section"><header class="section-head"><div><p class="eyebrow">${esc(gpLabel)} / ${esc(title)}</p><h2>${esc(locale === 'ja' ? `${title}のツアー一覧` : `Tour packages in ${title}`)}</h2></div><p>${esc(locale === 'ja' ? '各ツアーの詳細日程、含まれるもの、含まれないものを確認できます。' : 'Open any package to read its full day-by-day itinerary, inclusions, and exclusions.')}</p></header>${pkgCards}<nav class="destination-detail-actions"><a class="button button-outline" href="/${locale}/${routes.destinations}/">${esc(t.destinations.backToDestinations)}</a><a class="button button-dark" href="${link(locale, routes.custom)}">${esc(t.destinations.planThisPlace)} <span aria-hidden="true">→</span></a></nav>${(()=>{const credits=photos.slice(0,7).filter((photo,i,all)=>photo.credit&&all.findIndex(p=>p.src===photo.src)===i).map(photo=>photoCredit(photo,t)).join('');return credits?`<details class="package-photo-credits"><summary>${locale==='ja'?'写真のクレジット':'Photo credits'}</summary>${credits}</details>`:'';})()}</section></main>${siteFooter(locale, t, 'destinations')}<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, inLanguage: locale })}</script></body></html>`;
}

export function renderDestinationPackage(locale, slug) {
  const t = content[locale] || content.ja;
  const pkg = destinationPackages[slug];
  if (!pkg) return '';
  const url = `/${locale}/${routes.destinations}/packages/${slug}/`;
  const other = `/${locale === 'ja' ? 'en' : 'ja'}/${routes.destinations}/packages/${slug}/`;
  const origin = env.SITE_URL?.replace(/\/$/, '');
  const abs = x => origin ? origin + x : x;
  const media = categoryMedia(pkg.photoKey);
  const mainPhoto = media.gallery?.[0] || media;
  const title = pkg.title[locale];
  const routeText = pkg.route[locale];
  const durationText = packageDuration(pkg.duration,locale);
  const priceText = pkg.price[locale];
  const overviewHtml = pkg.overview[locale].map(para => `<p>${esc(para)}</p>`).join('');
  const parentLinks = pkg.parents.map(ps => {
    const cat = destinationCategories.find(c => c.slug === ps);
    if (!cat) return '';
    const gp = grandparentGroups.find(g => g.slug === cat.grandparentSlug);
    return `<a class="filter-chip" href="/${locale}/${routes.destinations}/${cat.slug}/">${esc(gp ? `${gp.label[locale]} → ` : '')}${esc(cat.title[locale])}</a>`;
  }).filter(Boolean).join('');
  const stripDayPrefix = raw => String(raw || '').replace(/^(?:Day\s*\d+|\d+\s*日目)\s*[:：\-–—]*\s*/i, '').trim() || raw;
  const daysHtml = pkg.itinerary[locale].map((day, i) => {
    const dayBadge = locale === 'ja' ? `${i + 1}${t.common.day}` : `${t.common.day} ${String(i + 1).padStart(2, '0')}`;
    return `<details class="day-accordion"><summary><span class="day-num">${esc(dayBadge)}</span><span class="day-title">${esc(stripDayPrefix(day.title))}</span><svg class="day-toggle" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.2 6 7.8l3.5-3.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></summary><div class="day-body"><p>${esc(day.description)}</p></div></details>`;
  }).join('');
  const includesHtml = pkg.includes[locale].map(item => `<li>${esc(item)}</li>`).join('');
  const excludesHtml = pkg.doesNotInclude[locale].map(item => `<li>${esc(item)}</li>`).join('');
  const primaryParent = destinationCategories.find(c => c.slug === pkg.parents[0]);
  const backHref = primaryParent ? `/${locale}/${routes.destinations}/${primaryParent.slug}/` : `/${locale}/${routes.destinations}/`;
  const backLabel = primaryParent
    ? (locale === 'ja' ? `${primaryParent.title.ja}へ戻る` : `Back to ${primaryParent.title.en}`)
    : t.destinations.backToDestinations;
  const desc = excerpt(pkg.overview[locale][0] || `${title} — ${routeText}`, 155);
  const packageSummary=[title,durationText,routeText].filter(Boolean).join(' · ');
  const inquiry = form(locale, t, 'details', packageSummary);
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | ${esc(t.nav.destinations)} | TOPINDIATOURS</title><meta name="description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)} | TOPINDIATOURS"><meta property="og:description" content="${esc(desc)}"><link rel="canonical" href="${abs(url)}"><link rel="alternate" hreflang="ja" href="${abs(`/ja/${routes.destinations}/packages/${slug}/`)}"><link rel="alternate" hreflang="en" href="${abs(`/en/${routes.destinations}/packages/${slug}/`)}"><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head><body><a class="skip-link" href="#main">${esc(locale === 'ja' ? '本文へ移動' : 'Skip to content')}</a>${siteHeader(locale, t, 'destinations', other)}<main id="main"><section class="section package-compact-shell"><header class="package-compact-header"><div class="package-pills">${parentLinks}</div><h1>${esc(title)}</h1></header><div class="package-top-grid"><figure class="package-media-panel"><img src="${mainPhoto.src}" alt="${esc(mainPhoto.alt[locale])}" width="1000" height="650" fetchpriority="high" decoding="async">${photoCredit(mainPhoto, t)}</figure><aside class="package-overview-panel"><div class="package-meta-badges"><span class="package-badge">${esc(durationText)}</span><a class="package-badge badge-accent package-price-jump" href="#package-inquiry">${esc(priceText)} <span aria-hidden="true">↓</span></a></div>${routeText ? `<p class="package-route-line"><strong>${esc(locale === 'ja' ? 'ルート：' : 'Route: ')}</strong>${esc(routeText)}</p>` : ''}<div class="package-overview-box"><h2>${esc(locale === 'ja' ? 'ツアー概要' : 'Overview')}</h2>${overviewHtml || `<p>${esc(desc)}</p>`}</div></aside></div><div class="package-main-grid"><div class="package-left-col"><div class="itinerary package-itinerary-box"><div class="itinerary-title"><h2 class="itinerary-heading">${esc(locale === 'ja' ? '詳細日程（各日をクリックして展開）' : 'Detailed Itinerary')}</h2><span>${esc(durationText)}</span></div><div class="day-accordion-list">${daysHtml}</div></div><div class="package-inc-exc-grid"><article><h2>${esc(locale === 'ja' ? 'ツアーに含まれるもの' : 'Includes')}</h2><ul class="package-checklist">${includesHtml}</ul></article><article><h2>${esc(locale === 'ja' ? 'ツアーに含まれないもの' : 'Does Not Include')}</h2><ul class="package-checklist">${excludesHtml}</ul></article></div><nav class="destination-detail-actions"><a class="button button-outline" href="${backHref}">${esc(backLabel)}</a><a class="button button-outline" href="/${locale}/${routes.destinations}/">${esc(t.destinations.backToDestinations)}</a></nav></div><aside class="package-right-col" id="package-inquiry" tabindex="-1"><div class="package-booking-card"><p class="eyebrow">${esc(locale === 'ja' ? 'ご予約・お問い合わせ' : 'BOOKING & INQUIRY')}</p><h2>${esc(locale === 'ja' ? 'このツアーを相談・予約する' : 'Book or customize this trip')}</h2>${inquiry}</div></aside></div></section></main>${siteFooter(locale, t, 'destinations')}<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'TouristTrip', name: title, description: desc, itinerary: pkg.itinerary[locale].map(d => ({ '@type': 'TouristAttraction', name: d.title })), inLanguage: locale })}</script></body></html>`;
}

export function renderArticle(locale, slug) {
  const t=content[locale], item=catalog[locale].articles.find(x=>x[0]===slug); if(!item)return '';
  const url=`/${locale}/${routes.guide}/${slug}/`, origin=env.SITE_URL?.replace(/\/$/,''); const abs=x=>origin?origin+x:x;
  const sources=slug==='visas-documents'?`<p class="source-links">${locale==='ja'?'公式情報：':'Official information:'} <a href="https://indianvisaonline.gov.in/evisa/" target="_blank" rel="noopener noreferrer">${locale==='ja'?'インド政府 e-Visa 公式サイト':'Government of India e-Visa portal'}</a></p>`:slug==='india-safety'?`<p class="source-links">${locale==='ja'?'日本国外務省の最新情報：':'Current Japanese government advice:'} <a href="https://www.anzen.mofa.go.jp/info/pcinfectionspothazardinfo_001.html" target="_blank" rel="noopener noreferrer">${locale==='ja'?'インドの海外安全情報':'Japan MOFA India travel safety information'}</a></p><p class="small-note">${locale==='ja'?'渡航前と滞在中に最新情報をご確認ください。':'Check current information before and during travel.'}</p>`:'';
  const other=`/${locale==='ja'?'en':'ja'}/${routes.guide}/${slug}/`;
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(item[1])} | ${esc(t.nav.guide)} | TOPINDIATOURS</title><meta name="description" content="${esc(item[3])}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(item[1])} | TOPINDIATOURS"><meta property="og:description" content="${esc(item[3])}"><link rel="canonical" href="${abs(url)}"><link rel="alternate" hreflang="ja" href="${abs(`/ja/${routes.guide}/${slug}/`)}"><link rel="alternate" hreflang="en" href="${abs(`/en/${routes.guide}/${slug}/`)}"><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head><body><a class="skip-link" href="#main">${esc(locale==='ja'?'本文へ移動':'Skip to content')}</a>${siteHeader(locale,t,'guide',other)}<main id="main">${cinematicHero(locale,'guide',t,{title:item[1],lead:item[3],note:item[2]})}<section class="section"><article class="guide-article"><p>${esc(locale==='ja'?'旅の前の基本情報をご確認のうえ、行程や季節に合わせた詳細はご相談フォームよりお問い合わせください。':'Explore our essential preparation notes above, or reach out through our consultation form for advice tailored to your route and travel dates.')}</p>${sources}<a class="text-link" href="/${locale}/${routes.guide}/">${esc(t.cta.read)} ↗</a></article></section></main>${siteFooter(locale,t,'guide')}</body></html>`;
}

export { routes };


