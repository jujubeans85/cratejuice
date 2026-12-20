'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const path = location.pathname.split('/')[1];
  const printed = path === 'print';
  const composer = $('composer');
  const text = data => {
    $('title').textContent = data.to ? 'For ' + data.to : 'For you';
    $('note').textContent = data.words || 'Four tracks and a short film. Pick a side and press play.';
    $('credit').textContent = data.from ? 'From ' + data.from : 'Crate Juice';
    document.body.style.setProperty('--label',data.colour === 'lilac' ? '#bfa6ff' : '#ff572f');
    refit();
  };
  function refit() {
    for (const [node,start] of [[$('title'),16],[$('note'),6]]) {
      const box = node.parentElement;
      for(let n=start; n>=1; n-=0.25){
        node.style.fontSize=n+'cqw';
        if(node.scrollWidth <= box.clientWidth && node.scrollHeight <= box.clientHeight) break;
      }
    }
  }
  const tidy = s => s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]+/gu,' ').replace(/\s+/gu,' ').trim();
  function encode(card) {
    const bytes = new TextEncoder().encode(JSON.stringify(card));
    return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  }
  function decode(value) {
    if(!/^#card=[a-zA-Z0-9_-]{1,1600}$/.test(value)) throw Error();
    const bytes=Uint8Array.from(atob(value.slice(6).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(!['orange','lilac'].includes(data.colour)) throw Error();
    for(const [key,max] of [['to',24],['from',24],['words',110]]) {
      if(typeof data[key]!=='string' || data[key].length>max) throw Error();
      data[key]=tidy(data[key]);
    }
    return data;
  }
  function read() {
    return {to:tidy($('to').value),words:tidy($('words').value),from:tidy($('from').value),colour:composer.elements.colour.value};
  }
  function render() {
    $('result').hidden=true;
    $('status').textContent='';
    $('gift-url').value='';
    $('preview').removeAttribute('href');
    const card=read();
    if(printed && !card.words) card.words='A one-off pressing, just for you.';
    text(card);
  }
  function recipient(card) {
    $('edition').textContent='GIFT EDITION';
    document.title='A gift · Crate Juice';
    document.body.classList.add('given');
    $('recipient').hidden=false;
    text(card);
    $('reveal').onclick=()=>{
      $('reveal').setAttribute('aria-expanded','true');
      $('reveal').hidden=true;
      $('album').hidden=false;
      document.body.classList.add('opened');
      $('album').querySelector('a').focus({preventScroll:true});
      $('album').scrollIntoView({block:'nearest'});
    };
    $('save').onclick=()=>window.print();
  }
  function edit() {
    $('maker').hidden=false;
    $('heading').textContent=printed?'Print a sleeve':'Send a sleeve';
    $('edition').textContent=printed?'Card Press':'Gift Studio';
    document.title=$('edition').textContent+' · Crate Juice';
    $('action').textContent=printed?'Print A6 card':'Make gift link';
    $('explain').textContent=printed?'Print on A4 at 100% with backgrounds enabled and headers off. Trim at the marks for a 105 × 148 mm card.':'Includes Juice J FM and Little Buddy. Your note stays in the link. Anyone with it can read it.';
    composer.addEventListener('input',render);
    composer.onsubmit=e=>{
      e.preventDefault();
      if(printed){window.print();return}
      const url=location.origin+'/gifts/#card='+encode(read());
      $('gift-url').value=url;
      $('preview').href=url;
      $('share').hidden=!navigator.share;
      $('result').hidden=false;
      $('result').scrollIntoView({block:'nearest'});
    };
    $('copy').onclick=async()=>{
      try {
        await navigator.clipboard.writeText($('gift-url').value);
        $('status').textContent='Link copied.';
      } catch {
        $('gift-url').focus();
        $('gift-url').select();
        $('status').textContent='Use Copy on the selected link.';
      }
    };
    $('share').onclick=async()=>{
      try{ await navigator.share({title:'A gift · Crate Juice',url:$('gift-url').value}); }
      catch(e){ if(e.name!=='AbortError') $('status').textContent='Copy the link to share it directly.'; }
    };
    render();
  }
  $('studio').hidden=false;
  if(path==='gifts' && location.hash){
    try { recipient(decode(location.hash)); }
    catch { $('invalid').hidden=false; $('studio').hidden=true; return; }
  } else if (printed || path==='gifts') edit();
  else { $('invalid').hidden=false; $('studio').hidden=true; return; }
  new ResizeObserver(refit).observe(document.querySelector('.sheet'));
  window.addEventListener('beforeprint',refit);
  window.addEventListener('hashchange',()=>location.reload());
  document.fonts.ready.then(refit);
})();
