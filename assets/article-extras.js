/* CLC article extras: table of contents + share (EN/HI). No tracking, no external calls. */
(()=>{
  const art=document.querySelector('article.artc');
  if(!art)return;
  const hi=(document.documentElement.lang||'').startsWith('hi');
  const T=hi?{toc:'इस लेख में',share:'यह जानकारी परिवार या मित्रों को भेजें',wa:'शेयर करें',copy:'लिंक कॉपी करें',copied:'लिंक कॉपी हो गया',more:'और तरीके से भेजें'}
            :{toc:'In this article',share:'Share this guide with family or friends',wa:'Share',copy:'Copy link',copied:'Link copied',more:'More ways to share'};
  const slug=s=>s.toLowerCase().replace(/[^\wऀ-ॿ]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||'s';
  // 1) Table of contents (only when the article has 4+ sections)
  const hs=[...art.querySelectorAll(':scope > h2')];
  if(hs.length>=4&&!art.querySelector('.artc-toc')){
    const used=new Set();
    const items=hs.map(h=>{let id=h.id||slug(h.textContent);while(used.has(id))id+='-2';used.add(id);h.id=id;return `<li><a href="#${id}">${h.textContent.trim()}</a></li>`;}).join('');
    const nav=document.createElement('nav');
    nav.className='artc-toc';nav.setAttribute('aria-label',T.toc);
    nav.innerHTML=`<details open><summary>${T.toc}</summary><ol>${items}</ol></details>`;
    const first=art.querySelector(':scope > p');
    (first?first:art.firstChild)&&art.insertBefore(nav,first?first.nextSibling:art.firstChild);
    nav.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const t=document.getElementById(a.getAttribute('href').slice(1));if(!t)return;e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'});history.replaceState(null,'','#'+t.id);});
  }
  // 2) Share: one icon button (native share sheet, else WhatsApp)
  if(!art.querySelector('.artc-share')){
    const url=location.origin+location.pathname,title=((document.querySelector('h1')||{}).textContent||document.title).trim();
    const box=document.createElement('div');
    box.className='artc-share';
    box.innerHTML=`<button type="button" class="share-ic" aria-label="${T.wa.replace(/WhatsApp/,'').trim()||'Share'}" title="${hi?'शेयर करें':'Share'}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg></button>`;
    const place=(tries)=>{
      const tg=document.querySelector('.reader-inner .reader-toggle');
      if(tg){const w=document.createElement('div');w.className='reader-start';tg.parentNode.insertBefore(w,tg);w.appendChild(tg);w.appendChild(box);box.className='artc-share';return;}
      if(tries>0)return setTimeout(()=>place(tries-1),150);
      art.insertBefore(box,art.firstChild);
    };
    place(15);
    box.querySelector('button').addEventListener('click',async()=>{
      if(navigator.share){try{await navigator.share({title,url});}catch(_){}return;}
      window.open('https://wa.me/?text='+encodeURIComponent(title+'\n'+url),'_blank','noopener');
    });
  }
  // 4) Ask on WhatsApp with the article pre-filled (factual, no solicitation)
  if(!art.querySelector('.artc-ask')){
    const h1=document.querySelector('h1'),title=(h1?h1.textContent:document.title).trim(),url=location.origin+location.pathname;
    const msg=hi?`नमस्ते, मैंने आपका लेख "${title}" पढ़ा (${url})। मेरा सवाल है: `:`Hello, I read your guide "${title}" (${url}). My question is: `;
    const ask=document.createElement('aside');ask.className='artc-ask';
    ask.innerHTML=hi?`<b>इस विषय पर सवाल है?</b><p>चौधरी लॉ चैम्बर्स पटना उच्च न्यायालय और बिहार के न्यायालयों में ऐसे मामले देखता है। आप अपना सवाल WhatsApp पर भेज सकते हैं; लेख का नाम संदेश में पहले से जुड़ा रहेगा।</p>`
      :`<b>Have a question on this topic?</b><p>Choudhary Law Chambers handles such matters before the Patna High Court and the courts of Bihar. You can send your question on WhatsApp; the guide's name is already added to the message.</p>`;
    const a=document.createElement('a');a.className='artc-ask-btn';a.href='https://wa.me/916204166690?text='+encodeURIComponent(msg);a.target='_blank';a.rel='noopener';
    a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/></svg>'+(hi?'WhatsApp पर सवाल भेजें':'Ask on WhatsApp');
    a.addEventListener('click',()=>{try{window.gtag&&window.gtag('event','whatsapp_question',{article:location.pathname});}catch(_){}});
    ask.appendChild(a);
    const st=document.createElement('style');
    st.textContent='.artc-ask{margin:28px 0;padding:18px 18px 16px;border:1px solid #cfe5d8;border-left:5px solid #1f6b4a;border-radius:14px;background:#f3faf6}.artc-ask b{display:block;font:700 18px/1.3 var(--sans);color:var(--title);margin-bottom:6px}.artc-ask p{margin:0 0 12px;font-size:15px;color:var(--muted)}.artc-ask-btn{display:inline-flex;align-items:center;gap:8px;background:#1f6b4a;color:#fff!important;text-decoration:none!important;font:700 15px var(--sans);padding:11px 18px;border-radius:10px;min-height:44px;box-sizing:border-box}.artc-ask-btn svg{width:19px;height:19px;fill:none;stroke:#fff;stroke-width:1.9;stroke-linejoin:round}.artc-ask-btn:hover{background:#185a3d}@media print{.artc-ask{display:none}}';
    document.head.appendChild(st);
    const anchor=art.querySelector('.artc-disc')||art.querySelector('p.artc-rel');
    art.insertBefore(ask,anchor||null);
  }
  // 3) Related guides: ONE block = the article's own related links + up to 3 guides from the same topic group
  (async()=>{
    try{
      if(art.querySelector('.artc-related'))return;
      const relP=[...art.querySelectorAll('p.artc-rel')].find(p=>{const b=p.querySelector('b');return b&&/^(Related|संबंधित)/.test(b.textContent.trim())});
      const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
      const me=location.pathname.replace(/index\.html$/,'');
      const items=[],seen=new Set([me]);
      const add=(h,t)=>{if(!h||seen.has(h)||!t)return;seen.add(h);items.push([h,t])};
      if(relP)relP.querySelectorAll('a[href^="/"]').forEach(a=>add(a.getAttribute('href'),a.textContent.trim()));
      if(items.length<3)try{
        const base=hi?'/hi/insights/':'/insights/';
        const html=await (await fetch(base,{credentials:'same-origin'})).text();
        const doc=new DOMParser().parseFromString(html,'text/html');
        const mine=[...doc.querySelectorAll('a.artcard')].find(a=>a.getAttribute('href')===me);
        const grp=mine&&mine.closest('section');
        if(grp)[...grp.querySelectorAll('a.artcard')].filter(a=>a.getAttribute('href')!==me).slice(0,4-items.length).forEach(a=>{const h=a.querySelector('h3');add(a.getAttribute('href'),h?h.textContent.trim():'')});
      }catch(_){}
      if(!items.length)return;
      const box=document.createElement('nav');box.className='artc-related';box.setAttribute('aria-label',hi?'संबंधित गाइड':'Related guides');
      box.innerHTML=`<h2>${hi?'संबंधित गाइड':'Related guides'}</h2>`+items.slice(0,6).map(([h,t])=>`<a href="${e(h)}">${e(t)}</a>`).join('');
      const st=document.createElement('style');
      st.textContent='.artc-related{margin:28px 0 18px}.artc-related h2{font:700 13px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin:0 0 10px}.artc-related a{display:flex;align-items:center;gap:12px;margin:0 0 8px;padding:12px 14px;border:1px solid var(--line);border-left:4px solid var(--gold);border-radius:12px;background:#fff;color:var(--title)!important;text-decoration:none!important;font:650 15px/1.35 var(--sans)}.artc-related a::after{content:"›";margin-left:auto;color:var(--gold);font-size:22px;line-height:1}.artc-related a:hover{border-color:var(--gold)}';
      document.head.appendChild(st);
      if(relP){relP.replaceWith(box)}else{art.insertBefore(box,art.querySelector('.artc-disc')||null)}
      const old=art.querySelector('.artc-next');if(old)old.remove();
    }catch(_){}
  })();
})();
