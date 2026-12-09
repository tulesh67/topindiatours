const messages = {
  en: { name:'Please enter your name.', email:'Please enter a valid email address.', message:'Please enter a message.', sending:'Sending your inquiry…', success:'Thank you. Your inquiry has been sent.', error:'We could not send your inquiry. Please try again later.', setup:'Email delivery is not configured yet. Please contact the agency for contact details.', rate:'Too many attempts. Please wait a minute and try again.' },
  ja: { name:'お名前をご入力ください。', email:'有効なメールアドレスをご入力ください。', message:'メッセージをご入力ください。', sending:'お問い合わせを送信しています…', success:'お問い合わせを送信しました。ありがとうございます。', error:'送信できませんでした。時間をおいて、もう一度お試しください。', setup:'メール送信の設定が完了していません。旅行会社の連絡先をご確認ください。', rate:'送信回数が上限に達しました。1分ほどお待ちください。' }
};
document.querySelectorAll('[data-menu]').forEach(button => button.addEventListener('click', () => {
  const expanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!expanded)); document.body.classList.toggle('nav-open', !expanded);
}));
document.querySelectorAll('[data-currency]').forEach(select => {
  const config=window.TOPINDIA_CURRENCY||{defaultCurrency:'INR',inrToJpyRate:null,rateUpdatedAt:null};
  select.value=config.defaultCurrency||'INR';
  const language=document.documentElement.lang;
  const note=document.querySelector('[data-currency-note]');
  if(note)note.textContent=config.inrToJpyRate&&config.rateUpdatedAt?(language==='ja'?`参考換算レート：1 INR = ${config.inrToJpyRate} JPY（更新日：${config.rateUpdatedAt}）`:`Indicative rate: 1 INR = ${config.inrToJpyRate} JPY (updated ${config.rateUpdatedAt})`):(language==='ja'?'料金と換算レートはお客様の確認待ちです。':'Package prices and the conversion rate are pending client approval.');
  document.querySelectorAll('[data-amount-inr]').forEach(el=>{const inr=Number(el.dataset.amountInr);if(Number.isFinite(inr))el.textContent=new Intl.NumberFormat(language==='ja'?'ja-JP':'en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(inr);});
  select.addEventListener('change',()=>{
    const note=document.querySelector('[data-currency-note]'); const lang=document.documentElement.lang;
    if(note) note.textContent=config.inrToJpyRate&&config.rateUpdatedAt?(lang==='ja'?`参考換算レート：1 INR = ${config.inrToJpyRate} JPY（更新日：${config.rateUpdatedAt}）`:`Indicative rate: 1 INR = ${config.inrToJpyRate} JPY (updated ${config.rateUpdatedAt})`):(lang==='ja'?'料金と換算レートはお客様の確認待ちです。':'Package prices and the conversion rate are pending client approval.');
    document.querySelectorAll('[data-amount-inr]').forEach(el=>{const inr=Number(el.dataset.amountInr);if(!Number.isFinite(inr))return;const currency=select.value;const amount=currency==='JPY'&&Number.isFinite(Number(config.inrToJpyRate))?inr*Number(config.inrToJpyRate):inr;el.textContent=new Intl.NumberFormat(lang==='ja'?'ja-JP':'en-IN',{style:'currency',currency,maximumFractionDigits:0}).format(amount);});
  });
});
let destinationInterest='all';
function filterDestinations(){const region=document.querySelector('[data-region-filter]')?.value||'all';document.querySelectorAll('[data-destination-tag]').forEach(card=>{const matchesInterest=destinationInterest==='all'||card.dataset.destinationTag===destinationInterest;const matchesRegion=region==='all'||card.querySelector('.destination-number')?.textContent.includes(region);card.hidden=!(matchesInterest&&matchesRegion);});}
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{destinationInterest=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(item=>item.classList.toggle('active',item===button));filterDestinations();}));
document.querySelector('[data-region-filter]')?.addEventListener('change',filterDestinations);
document.querySelectorAll('[data-package-filter]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('[data-package-filter]').forEach(item=>item.classList.toggle('active',item===button));
  const filter=button.dataset.packageFilter;
  document.querySelectorAll('[data-package]').forEach(card=>{const text=card.dataset.package.toLowerCase();card.hidden=filter==='all'||(filter==='duration'?/day|日間|pending|確認中/.test(text):filter==='interest'?/heritage|culture|nature|food|buddhist|歴史|文化|自然|食|仏教/i.test(text):/india|インド/.test(text));});
}));
document.querySelectorAll('[data-inquiry]').forEach(form=>form.addEventListener('submit',async event=>{
  event.preventDefault(); const lang=document.documentElement.lang==='ja'?'ja':'en'; const m=messages[lang];
  const name=form.elements.namedItem('name'),email=form.elements.namedItem('email'),message=form.elements.namedItem('message');
  for(const field of [name,email,message])field.removeAttribute('aria-invalid');
  if(!name.value.trim()){name.setAttribute('aria-invalid','true');name.focus();return show(m.name);}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){email.setAttribute('aria-invalid','true');email.focus();return show(m.email);}
  if(!message.value.trim()){message.setAttribute('aria-invalid','true');message.focus();return show(m.message);}
  const status=form.querySelector('.form-status'),button=form.querySelector('button[type=submit]'); status.textContent=m.sending;button.disabled=true;
  try{const response=await fetch('/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});if(!response.headers.get('content-type')?.includes('application/json')){status.textContent=m.setup;return;}const data=await response.json();if(response.ok&&data.ok){status.textContent=m.success;form.reset();}else status.textContent=data.error==='not_configured'?m.setup:data.error==='rate_limit'?m.rate:m.error;}
  catch{status.textContent=m.error;} finally{button.disabled=false;}
  function show(text){form.querySelector('.form-status').textContent=text;}
}));
