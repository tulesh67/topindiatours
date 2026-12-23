const messages = {
  en: { name:'Please enter your name.', email:'Please enter a valid email address.', message:'Please enter a message.', sending:'Preparing your inquiry…', success:'Thank you. Your inquiry has been sent.', error:'Please write directly to info@topindiatours.com.', setup:'Opening your email app addressed to info@topindiatours.com…', rate:'Too many attempts. Please wait a minute and try again.' },
  ja: { name:'お名前をご入力ください。', email:'有効なメールアドレスをご入力ください。', message:'メッセージをご入力ください。', sending:'お問い合わせ内容を準備しています…', success:'お問い合わせを送信しました。ありがとうございます。', error:'info@topindiatours.com 宛てに直接お送りください。', setup:'info@topindiatours.com 宛てのメール作成画面を開いています…', rate:'送信回数が上限に達しました。1分ほどお待ちください。' }
};
const menuButton = document.querySelector('[data-menu]');
document.querySelectorAll('.language-switch, .footer-bottom a[hreflang]').forEach(link => {
  link.addEventListener('click', () => {
    const target = link.getAttribute('hreflang');
    if (target === 'ja' || target === 'en') {
      try { localStorage.setItem('topindia_lang_choice', target); } catch {}
    }
  });
});
const closeMobileMenu = () => {
  document.body.classList.remove('nav-open');
  menuButton?.setAttribute('aria-expanded', 'false');
};
menuButton?.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  document.body.classList.toggle('nav-open', !expanded);
});
const navDropdowns = Array.from(document.querySelectorAll('[data-nav-dropdown]'));
const closeNavDropdowns = (except = null) => {
  navDropdowns.forEach(drop => {
    if (drop === except) return;
    drop.classList.remove('is-open');
    drop.querySelector('.nav-drop-btn')?.setAttribute('aria-expanded', 'false');
  });
};
navDropdowns.forEach(drop => {
  const btn = drop.querySelector('.nav-drop-btn');
  btn?.addEventListener('click', event => {
    event.stopPropagation();
    const opening = !drop.classList.contains('is-open');
    closeNavDropdowns(opening ? drop : null);
    drop.classList.toggle('is-open', opening);
    btn.setAttribute('aria-expanded', String(opening));
  });
});
document.addEventListener('click', event => {
  if (!event.target.closest('[data-nav-dropdown]')) closeNavDropdowns();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeNavDropdowns();
    closeMobileMenu();
  }
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 1140) closeMobileMenu();
});
document.querySelectorAll('[data-home-slider]').forEach(slides=>{
  const count=slides.querySelectorAll('.cinema-slide').length;
  if(count<2)return;
  const hero=slides.closest('.cinema-hero');
  const pauseButton=hero.querySelector('[data-slide-toggle]');
  const step=100/count;
  let active=0,paused=false,timer;
  const show=index=>{
    active=(index+count)%count;
    slides.style.transform=`translateX(-${active*step}%)`;
  };
  const restart=()=>{clearInterval(timer);if(!paused)timer=setInterval(()=>show(active+1),5200);};
  hero.querySelector('[data-slide-prev]')?.addEventListener('click',()=>{show(active-1);restart();});
  hero.querySelector('[data-slide-next]')?.addEventListener('click',()=>{show(active+1);restart();});
  pauseButton?.addEventListener('click',()=>{
    if(paused){
      paused=false;pauseButton.textContent='Ⅱ';
      pauseButton.setAttribute('aria-label',document.documentElement.lang==='ja'?'スライドを一時停止':'Pause slideshow');
    }else{
      paused=true;clearInterval(timer);pauseButton.textContent='▶';
      pauseButton.setAttribute('aria-label',document.documentElement.lang==='ja'?'スライドを再開':'Resume slideshow');
    }
    restart();
  });
  restart();
});
document.querySelectorAll('[data-currency]').forEach(select => {
  const config=window.TOPINDIA_CURRENCY||{defaultCurrency:'INR',inrToJpyRate:null,rateUpdatedAt:null};
  select.value=config.defaultCurrency||'INR';
  const language=document.documentElement.lang;
  const note=document.querySelector('[data-currency-note]');
  if(note)note.textContent=config.inrToJpyRate&&config.rateUpdatedAt?(language==='ja'?`参考換算レート：1 INR = ${config.inrToJpyRate} JPY（更新日：${config.rateUpdatedAt}）`:`Indicative rate: 1 INR = ${config.inrToJpyRate} JPY (updated ${config.rateUpdatedAt})`):(language==='ja'?'料金は日程・人数・宿泊クラスに応じてご案内します。':'Custom quotes are tailored to your travel dates, group size and hotel tier.');
  document.querySelectorAll('[data-amount-inr]').forEach(el=>{const inr=Number(el.dataset.amountInr);if(Number.isFinite(inr))el.textContent=new Intl.NumberFormat(language==='ja'?'ja-JP':'en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(inr);});
  select.addEventListener('change',()=>{
    const note=document.querySelector('[data-currency-note]'); const lang=document.documentElement.lang;
    if(note) note.textContent=config.inrToJpyRate&&config.rateUpdatedAt?(lang==='ja'?`参考換算レート：1 INR = ${config.inrToJpyRate} JPY（更新日：${config.rateUpdatedAt}）`:`Indicative rate: 1 INR = ${config.inrToJpyRate} JPY (updated ${config.rateUpdatedAt})`):(lang==='ja'?'料金は日程・人数・宿泊クラスに応じてご案内します。':'Custom quotes are tailored to your travel dates, group size and hotel tier.');
    document.querySelectorAll('[data-amount-inr]').forEach(el=>{const inr=Number(el.dataset.amountInr);if(!Number.isFinite(inr))return;const currency=select.value;const amount=currency==='JPY'&&Number.isFinite(Number(config.inrToJpyRate))?inr*Number(config.inrToJpyRate):inr;el.textContent=new Intl.NumberFormat(lang==='ja'?'ja-JP':'en-IN',{style:'currency',currency,maximumFractionDigits:0}).format(amount);});
  });
});
let destinationInterest='all';
function filterDestinations(){const region=document.querySelector('[data-region-filter]')?.value||'all';document.querySelectorAll('[data-destination-tag]').forEach(card=>{const matchesInterest=destinationInterest==='all'||card.dataset.destinationTag===destinationInterest;const matchesRegion=region==='all'||card.querySelector('.destination-number')?.textContent.includes(region);card.hidden=!(matchesInterest&&matchesRegion);});}
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{destinationInterest=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(item=>item.classList.toggle('active',item===button));filterDestinations();}));
document.querySelector('[data-region-filter]')?.addEventListener('change',filterDestinations);
document.querySelectorAll('[data-gp-filter]').forEach(button=>button.addEventListener('click',()=>{
  const selected=button.dataset.gpFilter;
  document.querySelectorAll('[data-gp-filter]').forEach(item=>item.classList.toggle('active',item===button));
  document.querySelectorAll('[data-gp-section]').forEach(section=>{
    section.hidden=selected!=='all'&&section.dataset.gpSection!==selected;
  });
}));
const refDuration=document.querySelector('[data-ref-duration]'),refInterest=document.querySelector('[data-ref-interest]'),refRegion=document.querySelector('[data-ref-region]');
function filterReferencePackages(){
  if(!refDuration)return;
  const duration=refDuration.value,interest=refInterest.value,region=refRegion.value;
  let count=0;
  document.querySelectorAll('[data-ref-card]').forEach(card=>{
    const visible=(duration==='all'||card.dataset.duration===duration)&&(interest==='all'||card.dataset.interest===interest)&&(region==='all'||card.dataset.region===region);
    card.hidden=!visible;if(visible)count++;
  });
  const status=document.querySelector('[data-ref-results]');
  if(status)status.textContent=`${count} ${document.documentElement.lang==='ja'?'件表示':'packages shown'}`;
}
[refDuration,refInterest,refRegion].forEach(select=>select?.addEventListener('change',filterReferencePackages));
document.querySelector('[data-ref-clear]')?.addEventListener('click',()=>{[refDuration,refInterest,refRegion].forEach(select=>{if(select)select.value='all';});filterReferencePackages();});
document.querySelectorAll('[data-package-filter]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('[data-package-filter]').forEach(item=>item.classList.toggle('active',item===button));
  const filter=button.dataset.packageFilter;
  document.querySelectorAll('[data-package]').forEach(card=>{const text=card.dataset.package.toLowerCase();card.hidden=filter==='all'||(filter==='duration'?/day|日間|pending|確認中/.test(text):filter==='interest'?/heritage|culture|nature|food|buddhist|歴史|文化|自然|食|仏教/i.test(text):/india|インド/.test(text));});
}));
const packageStorageKey='topindia:selected-package';
document.querySelectorAll('[data-select-package]').forEach(link=>link.addEventListener('click',event=>{
  const selection=link.dataset.selectPackage;
  try{sessionStorage.setItem(packageStorageKey,selection);}
  catch{
    event.preventDefault();
    const target=new URL(link.href);target.searchParams.set('selection',selection);
    window.location.href=target.href;
  }
}));
const contactInquiry=document.querySelector('[data-contact-form]');
if(contactInquiry){
  const url=new URL(window.location.href);
  if(url.searchParams.get('package')==='1'){
    let raw=url.searchParams.get('selection');
    if(!raw){try{raw=sessionStorage.getItem(packageStorageKey);}catch{}}
    let selected;
    try{selected=raw?JSON.parse(raw):null;}catch{}
    if(selected?.title&&selected?.href){
      const ja=document.documentElement.lang==='ja';
      const packageUrl=new URL(selected.href,window.location.origin).href;
      contactInquiry.elements.namedItem('journey').value=[selected.title,selected.duration,selected.route,packageUrl].filter(Boolean).join(' · ');
      contactInquiry.setAttribute('data-package-selected','');
      const note=document.createElement('div');note.className='selected-package-note';
      const label=document.createElement('p');label.textContent=(ja?'選択したツアー：':'Selected package: ')+[selected.title,selected.duration].filter(Boolean).join(' · ');
      const hint=document.createElement('small');hint.textContent=ja?'アプリでの相談にこのツアーの情報が含まれます。':'Your app enquiry will include this package.';
      const clear=document.createElement('button');clear.type='button';clear.className='text-link';clear.textContent=ja?'選択を解除':'Clear selection';
      clear.addEventListener('click',()=>{
        contactInquiry.elements.namedItem('journey').value='';
        contactInquiry.removeAttribute('data-package-selected');note.remove();
        try{sessionStorage.removeItem(packageStorageKey);}catch{}
        url.searchParams.delete('package');url.searchParams.delete('selection');
        history.replaceState(null,'',url.href);
      });
      note.append(label,hint,clear);contactInquiry.prepend(note);
    }
  }
}
function inquiryText(form){
  const ja=document.documentElement.lang==='ja';
  const labels=ja?{journey:'ご希望のツアー',assistantAddon:'日本語アシスタント',name:'お名前',email:'メール',travelDates:'旅行日程',travellers:'旅行人数',destinations:'希望する旅先',budget:'予算',interests:'興味',requirements:'特別なご希望',preferredLanguage:'希望言語',topic:'お問い合わせ内容',message:'メッセージ'}:{journey:'Package',assistantAddon:'Japanese-language assistant',name:'Name',email:'Email',travelDates:'Travel dates',travellers:'Travellers',destinations:'Preferred destinations',budget:'Budget',interests:'Interests',requirements:'Special requirements',preferredLanguage:'Preferred language',topic:'Topic',message:'Message'};
  const values=Object.fromEntries(new FormData(form));
  return Object.entries(labels).filter(([key])=>String(values[key]||'').trim()).map(([key,label])=>`${label}: ${values[key]}`).join('\n');
}
function packageInquiryText(form){
  const ja=document.documentElement.lang==='ja';
  const pageUrl=new URL(window.location.href);pageUrl.hash='';pageUrl.search='';
  return [ja?'このツアーの料金と空き状況を教えてください。':'Please share pricing and availability for this package.',inquiryText(form),pageUrl.href].filter(Boolean).join('\n');
}
async function openPackageLine(form,body) {
  const target='https://line.me/ti/p/ES6K8Mdcek';
  let copied=false;
  try {
    if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(body);copied=true;}
  } catch {}
  if(!copied){
    const field=document.createElement('textarea');
    field.value=body;field.style.position='fixed';field.style.opacity='0';
    document.body.appendChild(field);field.select();
    try{copied=document.execCommand('copy');}catch{}
    field.remove();
  }
  const status=form.querySelector('.form-status');
  const ja=document.documentElement.lang==='ja';
  if(copied){
    if(status)status.textContent=ja?'内容をコピーしました。LINEのチャットに貼り付けてください。':'Details copied. Paste them into the LINE chat and send.';
    window.location.href=target;
    return;
  }
  if(!status)return;
  status.replaceChildren();
  const label=document.createElement('p');
  label.textContent=ja?'内容をコピーしてからLINEを開き、チャットに貼り付けてください。':'Copy these details, then open LINE and paste them into the chat.';
  const field=document.createElement('textarea');field.value=body;field.readOnly=true;field.rows=5;
  field.setAttribute('aria-label',ja?'ツアーの相談内容':'Package enquiry details');
  const link=document.createElement('a');link.href=target;link.textContent=ja?'LINEを開く':'Open LINE';
  status.append(label,field,link);field.focus();field.select();
}
function validateInquiry(form){
  const lang=document.documentElement.lang==='ja'?'ja':'en'; const m=messages[lang];
  const status=form.querySelector('.form-status');
  const show=text=>{if(status)status.textContent=text;};
  const name=form.elements.namedItem('name'),email=form.elements.namedItem('email'),message=form.elements.namedItem('message');
  for(const field of [name,email,message])field.removeAttribute('aria-invalid');
  if(!name.value.trim()){name.setAttribute('aria-invalid','true');name.focus();show(m.name);return null;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){email.setAttribute('aria-invalid','true');email.focus();show(m.email);return null;}
  if(!message.value.trim()){message.setAttribute('aria-invalid','true');message.focus();show(m.message);return null;}
  return { lang, m, status, show, messageText: inquiryText(form) };
}
function copyInquiry(form,body,channel){
  if(!body)return;
  const status=form.querySelector('.form-status');
  const ja=document.documentElement.lang==='ja';
  const fallback=()=>{
    const field=document.createElement('textarea');
    field.value=body;field.style.position='fixed';field.style.opacity='0';
    document.body.appendChild(field);field.select();
    let copied=false;
    try{copied=document.execCommand('copy');}catch{}
    field.remove();
    return copied;
  };
  const report=copied=>{
    if(!status)return;
    status.textContent=copied?(channel==='line'?(ja?'入力内容をコピーしました。LINEで貼り付けてください。':'Details copied. Paste them into LINE to send.'):(ja?'入力内容をコピーしました。':'Details copied.')):(ja?'コピーできませんでした。必要に応じて入力内容を手動でコピーしてください。':'Copy unavailable. You can copy the details manually.');
  };
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(body).then(()=>report(true)).catch(()=>report(fallback()));
  else report(fallback());
}
document.querySelectorAll('[data-line-inquiry], [data-contact-channel]').forEach(link=>link.addEventListener('click',async event=>{
  const form=link.closest('form')||document.querySelector('[data-contact-form]');
  if(!form){
    const contactUrl=link.closest('[data-contact-form-url]')?.dataset.contactFormUrl;
    event.preventDefault();
    if(contactUrl)window.location.href=contactUrl;
    return;
  }
  if(link.tagName==='BUTTON'){
    if(form.hasAttribute('data-package-inquiry')){
      await openPackageLine(form,packageInquiryText(form));
      return;
    }
    const result=validateInquiry(form);
    if(!result)return;
    const targetUrl=link.dataset.lineUrl||'https://line.me/ti/p/ES6K8Mdcek';
    if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(result.messageText).catch(()=>{});
    copyInquiry(form,result.messageText,'line');
    window.location.href=targetUrl;
    return;
  }
  const channel=link.hasAttribute('data-line-inquiry')?'line':link.dataset.contactChannel;
  const contactForm=form.hasAttribute('data-contact-form');
  if(contactForm){
    const entered=form.hasAttribute('data-package-selected')||[...new FormData(form)].some(([key,value])=>!['preferredLanguage','website','formType','journey'].includes(key)&&String(value).trim());
    if(!entered){
      if(channel==='whatsapp')link.href='https://wa.me/919953444582';
      if(channel==='email')link.href='mailto:info@topindiatours.com';
      if(channel==='line')link.href='https://line.me/ti/p/ES6K8Mdcek';
      return;
    }
  } else if(!form.reportValidity()){
    event.preventDefault();
    return;
  }
  const selected=form.hasAttribute('data-package-selected');
  const ja=document.documentElement.lang==='ja';
  const body=selected?[ja?'このツアーの料金と空き状況を教えてください。':'Please share pricing and availability for this package.',inquiryText(form)].join('\n'):inquiryText(form);
  if(channel==='line'&&selected){
    event.preventDefault();
    await openPackageLine(form,body);
    return;
  }
  copyInquiry(form,body,channel);
  if(channel==='whatsapp')link.href='https://wa.me/919953444582'+(body?'?text='+encodeURIComponent(body):'');
  if(channel==='email')link.href='mailto:info@topindiatours.com?subject='+encodeURIComponent('TOPINDIATOURS Inquiry')+'&body='+encodeURIComponent(body);
}));
document.querySelectorAll('[data-inquiry]').forEach(form=>form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(form.hasAttribute('data-contact-form'))return;
  if(form.hasAttribute('data-package-inquiry')){
    const body=packageInquiryText(form);
    copyInquiry(form,body,'whatsapp');
    window.location.href='https://wa.me/919953444582?text='+encodeURIComponent(body);
    return;
  }
  const result=validateInquiry(form);
  if(!result)return;
  const { lang, m, status, messageText }=result;
  if(form.hasAttribute('data-whatsapp-inquiry')){
    copyInquiry(form,messageText,'whatsapp');
    window.location.href=`https://wa.me/919953444582?text=${encodeURIComponent(messageText)}`;
    return;
  }
  const button=form.querySelector('button[type=submit]'); status.textContent=m.sending;button.disabled=true;
  const openMailFallback=()=>{
    const values=Object.fromEntries(new FormData(form));
    const subject=encodeURIComponent(lang==='ja'?`TOPINDIATOURS お問い合わせ (${values.name||''})`:`TOPINDIATOURS Inquiry (${values.name||''})`);
    const body=encodeURIComponent(Object.entries(values).filter(([k,v])=>k!=='website'&&v).map(([k,v])=>`${k}: ${v}`).join('\n'));
    copyInquiry(form,decodeURIComponent(body),'email');
    status.textContent=m.setup;
    window.location.href=`mailto:info@topindiatours.com?subject=${subject}&body=${body}`;
  };
  try{const response=await fetch('/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});if(!response.headers.get('content-type')?.includes('application/json')){openMailFallback();return;}const data=await response.json();if(response.ok&&data.ok){status.textContent=m.success;form.reset();}else status.textContent=data.error==='not_configured'?m.setup:data.error==='rate_limit'?m.rate:m.error;}
  catch{openMailFallback();} finally{button.disabled=false;}
  function show(text){form.querySelector('.form-status').textContent=text;}
}));



document.querySelectorAll('.package-price-actions').forEach(control=>{
  const summary=control.querySelector('summary');
  let pinned=false;
  const close=()=>{pinned=false;control.open=false;};
  control.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')control.open=true;});
  control.addEventListener('pointerleave',event=>{
    if(event.pointerType==='mouse'&&!pinned&&!control.contains(document.activeElement))control.open=false;
  });
  summary.addEventListener('click',event=>{
    event.preventDefault();
    if(pinned)close();
    else {pinned=true;control.open=true;}
  });
  control.addEventListener('focusout',event=>{if(!control.contains(event.relatedTarget))close();});
  control.addEventListener('keydown',event=>{
    if(event.key==='Escape'){close();summary.focus();}
  });
  document.addEventListener('click',event=>{if(!control.contains(event.target))close();});
});
document.querySelectorAll('[data-package-line]').forEach(link=>link.addEventListener('click',()=>{
  const message=decodeURIComponent(link.dataset.packageLine);
  const status=link.closest('.package-price-options')?.querySelector('[role="status"]');
  const ja=document.documentElement.lang==='ja';
  const report=ok=>{if(status)status.textContent=ok?(ja?'コピーしました。ラインに貼り付けてください。':'Copied. Paste into LINE.'):(ja?'内容を手動でコピーしてください。':'Copy unavailable. Please use the package link.');};
  const fallback=()=>{
    const field=document.createElement('textarea');
    field.value=message;field.style.position='fixed';field.style.opacity='0';
    document.body.appendChild(field);field.select();
    let copied=false;
    try{copied=document.execCommand('copy');}catch{}
    field.remove();report(copied);
  };
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(message).then(()=>report(true)).catch(fallback);
  else fallback();
}));
