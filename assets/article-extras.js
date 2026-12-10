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
      const relP=[...art.querySelectorAll('p.artc-rel')].find(p=>{const b=p.querySelector('b');return b&&/(Related|संबंधित)/.test(b.textContent)});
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

  // 5) Official sources (v2): card with source type, site and arrow; WhatsApp follow as a compact bar
  (()=>{
    const p=[...art.querySelectorAll('p.artc-rel')].find(x=>{const b=x.querySelector('b');return b&&/(sources|स्रोत)/i.test(b.textContent)});
    if(!p||art.querySelector('.artc-src'))return;
    const bt=p.querySelector('b').textContent.replace(/:\s*$/,'');
    const m=bt.match(/\(([^)]*)\)/);let note=m?m[1]:'';
    note=note.replace(/^links checked\s*/i,'').replace(/^लिंक\s*/,'').replace(/\s*को जाँचे गए$/,'');
    const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const links=[...p.querySelectorAll('a[href]')];if(!links.length)return;
    const I={court:'<path d="M4 20h16M6 17h12M7 17V10M12 17V10M17 17V10M3 9l9-5 9 5z"/>',act:'<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',gov:'<path d="M3 21h18M5 21V11M19 21V11M9 21v-6h6v6M2 11l10-7 10 7z"/>',web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'};
    const kind=h=>/sci\.gov\.in/.test(h)?['court',hi?'सुप्रीम कोर्ट निर्णय':'Supreme Court judgment']:/patnahighcourt/.test(h)?['court',hi?'पटना उच्च न्यायालय':'Patna High Court']:/indiacode|legislative|egazette/.test(h)?['act',hi?'कानून का मूल पाठ':'Bare Act']:/ecourts/.test(h)?['court','eCourts']:/rbi\.org/.test(h)?['gov','RBI']:/gov\.in|nic\.in/.test(h)?['gov',hi?'सरकारी पोर्टल':'Government portal']:['web',hi?'आधिकारिक साइट':'Official site'];
    const rows=links.map(a=>{let h='';try{h=new URL(a.href).hostname.replace(/^www\./,'')}catch(_){}const [k,t]=kind(h);
      let tt=a.textContent.trim().replace(/\s*\((India Code|official portal)\)\s*$/i,'');if(k==='court'&&/sci\.gov/.test(h))tt=tt.replace(/^Supreme Court,\s*/,'');const lab=(tt.toLowerCase()===t.toLowerCase())?'':t;
      return '<a class="src-row" href="'+e(a.getAttribute('href'))+'" target="_blank" rel="noopener"><span class="src-ic src-'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg></span><span class="src-tx"><b>'+e(tt)+'</b><small>'+e(lab)+(lab&&h?' · ':'')+e(h)+'</small></span><span class="src-go" aria-hidden="true">↗</span></a>'}).join('');
    const box=document.createElement('section');box.className='artc-src';box.setAttribute('aria-label',hi?'आधिकारिक स्रोत':'Official sources');
    box.innerHTML='<header><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg><div><b>'+(hi?'आधिकारिक स्रोत':'Official sources')+'</b><small>'+(hi?'केवल सरकारी और न्यायालय की वेबसाइटें':'Only government and court websites')+'</small>'+(note?'<time>'+(hi?'जाँचे गए: ':'Checked: ')+e(note)+'</time>':'')+'</div></header><div class="src-list">'+rows+'</div>';
    p.replaceWith(box);
    const wa=art.querySelector('p.artc-rel[data-wa-follow]');
    if(wa){const a=wa.querySelector('a');if(a){const bar=document.createElement('a');bar.className='artc-wa';bar.href=a.href;bar.target='_blank';bar.rel='noopener';
      bar.innerHTML='<span class="wa-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/></svg></span><span class="wa-tx"><small>'+(hi?'नई गाइड सीधे WhatsApp पर':'New guides straight to WhatsApp')+'</small><b>CLC Legal – Bihar Law Guides</b></span><span class="wa-btn">'+(hi?'फ़ॉलो करें':'Follow')+'</span>';
      wa.replaceWith(bar)}}
    const st=document.createElement('style');
    st.textContent='.artc-src{margin:24px 0 16px;border:1px solid var(--line);border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 10px 26px -18px rgba(14,34,64,.45)}'
     +'.artc-src header{display:flex;align-items:center;gap:12px;padding:14px 16px;background:linear-gradient(135deg,#0e2240,#1b3560);color:#fff}'
     +'.artc-src header>svg{flex:0 0 34px;width:34px;height:34px;padding:7px;box-sizing:border-box;border-radius:10px;background:rgba(217,183,121,.16);fill:none;stroke:#d9b779;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}'
     +'.artc-src header b{display:block;font:700 15.5px var(--sans);color:#fff}.artc-src header small{display:block;font-size:12px;color:#c9d3e4;margin-top:1px}'
     +'.artc-src header time{display:inline-block;margin-top:7px;font:600 11px var(--sans);color:#d9b779;background:rgba(255,255,255,.08);border:1px solid rgba(217,183,121,.35);border-radius:99px;padding:2px 9px}'
     +'.src-row{display:flex;align-items:center;gap:12px;padding:12px 16px;border-top:1px solid #efe8da;text-decoration:none!important;color:var(--title)!important;transition:background .15s}.src-list .src-row:first-child{border-top:0}.src-row:hover{background:#fbf7ef}'
     +'.src-ic{flex:0 0 36px;width:36px;height:36px;border-radius:10px;display:grid;place-items:center}.src-ic svg{width:19px;height:19px;fill:none;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}'
     +'.src-court{background:#eef2f9}.src-court svg{stroke:#1b3560}.src-act{background:#f6efe1}.src-act svg{stroke:#8a6420}.src-gov{background:#eaf5ef}.src-gov svg{stroke:#1f6b4a}.src-web{background:#f1f1f1}.src-web svg{stroke:#555}'
     +'.src-tx{flex:1;min-width:0}.src-tx b{display:block;font:650 14.5px/1.35 var(--sans);overflow-wrap:anywhere}.src-tx small{display:block;margin-top:2px;font-size:12px;color:var(--muted);overflow-wrap:anywhere}'
     +'.src-go{flex:0 0 auto;color:var(--gold);font-weight:700;font-size:16px}'
     +'.artc-wa{display:flex;align-items:center;gap:12px;margin:0 0 18px;padding:12px 14px;border:1px solid #cfe5d8;border-radius:14px;background:#f3faf6;text-decoration:none!important}'
     +'.wa-ic{flex:0 0 38px;width:38px;height:38px;border-radius:50%;background:#1f6b4a;display:grid;place-items:center}.wa-ic svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:1.9;stroke-linejoin:round}'
     +'.wa-tx{flex:1;min-width:0}.wa-tx small{display:block;font-size:12px;color:#4d6b5c}.wa-tx b{display:block;font:700 14.5px/1.3 var(--sans);color:#14432f}'
     +'.wa-btn{flex:0 0 auto;font:700 13px var(--sans);color:#fff;background:#1f6b4a;border-radius:99px;padding:8px 14px}'
     +'@media print{.src-go,.wa-btn{display:none}}';
    document.head.appendChild(st);
  })();
})();
