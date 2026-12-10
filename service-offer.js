const priceModal=document.getElementById('price-modal');
const openPriceButton=document.getElementById('open-price-list');
const closePriceButton=priceModal?.querySelector('.price-modal-close');

const openPriceModal=()=>{
  if(!priceModal)return;
  priceModal.classList.add('is-open');
  priceModal.setAttribute('aria-hidden','false');
  document.body.classList.add('price-modal-open');
  closePriceButton?.focus();
};

const closePriceModal=()=>{
  if(!priceModal)return;
  priceModal.classList.remove('is-open');
  priceModal.setAttribute('aria-hidden','true');
  document.body.classList.remove('price-modal-open');
  openPriceButton?.focus();
};

openPriceButton?.addEventListener('click',openPriceModal);
closePriceButton?.addEventListener('click',closePriceModal);
priceModal?.addEventListener('click',(event)=>{
  if(event.target===priceModal)closePriceModal();
});

const contactModal=document.getElementById('contact-modal');
const openContactButton=document.getElementById('open-contact-modal');
const closeContactButton=contactModal?.querySelector('.contact-modal-close');
const contactCopyButton=contactModal?.querySelector('.contact-copy');
const contactCopyStatus=contactModal?.querySelector('.contact-copy-status');

const openContactModal=()=>{
  if(!contactModal)return;
  contactModal.classList.add('is-open');
  contactModal.setAttribute('aria-hidden','false');
  document.body.classList.add('contact-modal-open');
  if(contactCopyStatus)contactCopyStatus.textContent='';
  closeContactButton?.focus();
};

const closeContactModal=()=>{
  if(!contactModal)return;
  contactModal.classList.remove('is-open');
  contactModal.setAttribute('aria-hidden','true');
  document.body.classList.remove('contact-modal-open');
  openContactButton?.focus();
};

const copyContactText=async(text)=>{
  try{
    await navigator.clipboard.writeText(text);
  }catch(error){
    const field=document.createElement('textarea');
    field.value=text;
    field.setAttribute('readonly','');
    field.style.position='fixed';
    field.style.opacity='0';
    document.body.appendChild(field);
    field.select();
    document.execCommand('copy');
    field.remove();
  }
};

openContactButton?.addEventListener('click',openContactModal);
closeContactButton?.addEventListener('click',closeContactModal);
contactModal?.addEventListener('click',(event)=>{
  if(event.target===contactModal)closeContactModal();
});
contactCopyButton?.addEventListener('click',async()=>{
  const value=contactCopyButton.dataset.copy||'';
  await copyContactText(value);
  if(contactCopyStatus)contactCopyStatus.textContent=`微信号 ${value} 已复制`;
  const hint=contactCopyButton.querySelector('i');
  if(hint){
    hint.textContent='已复制 ✓';
    window.setTimeout(()=>{hint.textContent='复制';},1800);
  }
});

window.addEventListener('keydown',(event)=>{
  if(event.key!=='Escape')return;
  if(contactModal?.classList.contains('is-open'))closeContactModal();
  else if(priceModal?.classList.contains('is-open'))closePriceModal();
});
