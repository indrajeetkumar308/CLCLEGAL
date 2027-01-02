/* Insights page: "Which guide fits my situation?" finder + article search (EN/HI). Information only, no advice, no tracking. */
(()=>{
  const groups=[...document.querySelectorAll('section.clc-category-group')];
  if(!groups.length)return;
  const hi=(document.documentElement.lang||'').startsWith('hi');
  const P=hi?'/hi/insights/':'/insights/';
  const L=hi?{
    fH:'कौन-सी जानकारी आपके काम की है?',fS:'2–3 सवालों के जवाब चुनें। यह सिर्फ़ सही लेख तक पहुँचाता है, यह विधिक सलाह नहीं है।',
    back:'← पीछे',again:'फिर से शुरू करें',read:'यह लेख पढ़ें →',
    sPh:'लेख खोजें, जैसे जमानत, दाखिल-खारिज, FIR',sNo:'कोई लेख नहीं मिला। दूसरा शब्द लिखकर देखें।',sCount:n=>n+' लेख मिले'
  }:{
    fH:'Which guide fits your situation?',fS:'Pick 2–3 answers. This only points you to the right guide; it is not legal advice.',
    back:'← Back',again:'Start again',read:'Read this guide →',
    sPh:'Search guides, e.g. bail, mutation, FIR',sNo:'No guide found. Try another word.',sCount:n=>n+' guides found'
  };
  const T=(en,h)=>hi?h:en;
  // Decision tree: node = {q, o:[[label, next]]}; leaf = slug string
  const tree={q:T('What is your problem about?','आपकी समस्या किस बारे में है?'),o:[
    [T('A police case / FIR / complaint case','पुलिस केस / FIR / परिवाद'),{q:T('What is the situation?','स्थिति क्या है?'),o:[
      [T('Got a police notice to appear','पुलिस का हाज़िरी नोटिस मिला'),'police-notice-section-35-bnss-arrest-7-years'],
      [T('I fear arrest, not arrested yet','गिरफ्तारी का डर है, अभी गिरफ्तार नहीं'),'anticipatory-bail-patna-high-court'],
      [T('Anticipatory bail rejected by the High Court','हाईकोर्ट से अग्रिम जमानत खारिज'),'anticipatory-bail-rejected-patna-high-court-supreme-court-slp'],
      [T('Warrant, ishtehar or kurki issued','वारंट, इश्तेहार या कुर्की जारी'),'warrant-ishtehar-kurki-proclamation-patna-high-court'],
      [T('Already arrested, bail needed','गिरफ्तार हो चुके हैं, जमानत चाहिए'),'bail-rejected-sessions-court-patna-high-court'],
      [T('Bail granted, but surety or conditions too hard','जमानत मिली, पर जमानतदार या शर्तें भारी हैं'),'bail-granted-surety-conditions-too-hard-bihar'],
      [T('Bail rejected by the High Court too','हाईकोर्ट से भी जमानत खारिज'),'bail-rejected-by-patna-high-court-what-next'],
      [T('In jail, chargesheet not filed in 60/90 days','जेल में हैं, 60/90 दिन में चार्जशीट नहीं आई'),'default-bail-chargesheet-not-filed-60-90-days-bnss'],
      [T('I want the case moved to another court','मैं केस दूसरी अदालत में भिजवाना चाहता/चाहती हूँ'),'criminal-case-transfer-another-court-bihar-patna-high-court'],
      [T('The police have already filed the charge sheet','पुलिस चार्जशीट दाख़िल कर चुकी है'),'fir-quashing-after-charge-sheet-patna-high-court'],
      [T('The FIR or complaint is false / baseless','FIR या परिवाद झूठा / बेबुनियाद है'),'fir-quashing-section-528-bnss-patna-high-court'],
      [T('498A case, and we have settled','498A का मामला, समझौता हो गया है'),'498a-compromise-quashing-patna-high-court'],
      [T('Police are not registering my FIR','पुलिस मेरी FIR दर्ज नहीं कर रही'),'police-not-registering-fir-bihar'],
      [T('Police filed final report / closed the case','पुलिस ने फ़ाइनल रिपोर्ट दी / केस बंद किया'),'final-report-closure-report-protest-petition-bihar'],
      [T('Convicted by the Sessions Court','सेशन कोर्ट से सज़ा हो गई'),'criminal-appeal-conviction-patna-high-court'],
      [T('Family member held by police without any order','परिवार के सदस्य को बिना आदेश पुलिस ने पकड़ रखा है'),'habeas-corpus-illegal-detention-patna-high-court'],
      [T('Vehicle or house seized in a liquor case','शराब केस में गाड़ी या मकान ज़ब्त'),'liquor-case-vehicle-house-seized-release-bihar'],
      [T('Ganja / smack / cough syrup (NDPS) case','गांजा / स्मैक / कफ सिरप (NDPS) केस'),'ndps-bail-section-37-patna-high-court'],
      [T('Bank account frozen by cyber police','साइबर पुलिस ने बैंक खाता फ्रीज़ किया'),'bank-account-frozen-cyber-police-unfreeze-bihar'],
      [T('Online / cyber fraud','ऑनलाइन / साइबर ठगी'),'cyber-fraud-complaint-india-1930']]}],
    [T('A government job, salary or pension','सरकारी नौकरी, वेतन या पेंशन'),{q:T('What happened?','क्या हुआ?'),o:[
      [T('Parent died in government job: compassionate appointment','सरकारी नौकरी में माता-पिता की मृत्यु: अनुकंपा नियुक्ति'),'compassionate-appointment-bihar-patna-high-court'],
      [T('Retired: pension or gratuity withheld','रिटायर: पेंशन या ग्रेच्युटी रुकी'),'pension-gratuity-withheld-after-retirement-rule-43b-bihar'],
      [T('Recruitment exam / result / selection problem','भर्ती परीक्षा / रिज़ल्ट / चयन में दिक्कत'),'recruitment-exam-result-writ-patna-high-court'],
      [T('Transferred to another place','दूसरी जगह तबादला कर दिया गया'),'government-employee-transfer-order-writ-patna-high-court'],
      [T('Suspended or dismissed','निलंबित या बर्खास्त'),'suspended-dismissed-government-job-writ-patna-high-court'],
      [T('Salary or pension stopped','वेतन या पेंशन रुकी'),'salary-pension-stopped-writ-patna-high-court'],
      [T('Won in High Court, but the order is not followed','हाईकोर्ट में जीते, पर आदेश नहीं माना जा रहा'),'contempt-petition-court-order-not-followed-patna-high-court'],
      [T('Other order of a government office','सरकारी दफ़्तर का कोई और आदेश'),'writ-petition-patna-high-court']]}],
    [T('Land or property','ज़मीन या संपत्ति'),{q:T('What do you need?','आपको क्या चाहिए?'),o:[
      [T('I want to buy land','ज़मीन खरीदनी है'),'buy-land-patna-bihar-simple-guide'],
      [T('Apply for mutation (dakhil-kharij)','दाखिल-खारिज के लिए आवेदन'),'dakhil-kharij-online-apply-bihar'],
      [T('Mutation rejected','दाखिल-खारिज खारिज हो गया'),'dakhil-kharij-appeal-dclr-bihar'],
      [T('Brother / uncle removed my name from jamabandi','भाई / चाचा ने जमाबंदी से मेरा नाम हटाया'),'ancestral-land-share-name-removed-jamabandi-supreme-court'],
      [T('Mutation in someone else\'s name: is my land gone?','किसी और के नाम दाखिल-खारिज: क्या ज़मीन गई?'),'dakhil-kharij-not-proof-of-ownership-supreme-court'],
      [T('CO / DCLR / Commissioner order against me','CO / DCLR / आयुक्त का आदेश मेरे विरुद्ध'),'land-co-dclr-order-patna-high-court-writ-tribunal'],
      [T('Wrong entry in jamabandi','जमाबंदी में गलत प्रविष्टि'),'jamabandi-correction-parimarjan-bihar'],
      [T('Land survey objection','भूमि सर्वे पर आपत्ति'),'bihar-land-survey-objection-appeal'],
      [T('Got an encroachment notice','अतिक्रमण नोटिस मिला'),'encroachment-notice-bihar-what-to-do']]}],
    [T('Divorce or family','तलाक या परिवार'),{q:T('What do you need?','आपको क्या चाहिए?'),o:[
      [T('Divorce','तलाक'),'mutual-consent-vs-contested-divorce-india'],
      [T('Gave property to son, now neglected (senior citizen)','बेटे को संपत्ति दी, अब देखभाल नहीं (वरिष्ठ नागरिक)'),'senior-citizen-gift-deed-cancel-children-eviction-bihar'],
      [T('Maintenance (monthly support) for wife, children or parents','पत्नी, बच्चों या माता-पिता का भरण-पोषण'),'maintenance-wife-children-parents-section-144-bnss']]}],
    [T('My business is not getting paid (MSME)','मेरे व्यवसाय का भुगतान अटका है (MSME)'),'msme-delayed-payment-samadhaan-facilitation-council-bihar'],
    [T('Bank sent a SARFAESI / auction notice','बैंक ने SARFAESI / नीलामी नोटिस भेजा'),'sarfaesi-notice-13-2-bank-auction-drt-patna'],
    [T('Divide family land / daughter\'s share','पारिवारिक ज़मीन का बँटवारा / बेटी का हिस्सा'),'ancestral-land-partition-batwara-daughter-share-bihar'],
    [T('Customer not paying my business dues','ग्राहक व्यापार का बकाया नहीं दे रहा'),'business-dues-recovery-commercial-court-mediation-bihar'],
    [T('Someone occupied my land','किसी ने मेरी ज़मीन पर कब्ज़ा कर लिया'),'land-illegal-occupation-kabza-remedy-bihar'],
    [T('Land taken for highway / project: low compensation','हाईवे / परियोजना में ज़मीन गई: कम मुआवज़ा'),'land-acquisition-compensation-highway-solatium-bihar'],
    [T('Tenant not vacating my house or shop','किरायेदार मकान या दुकान खाली नहीं कर रहा'),'tenant-eviction-landlord-bihar-rent-control-act'],
    [T('Seller took advance and backed out','विक्रेता बयाना लेकर मुकर गया'),'agreement-for-sale-seller-backs-out-specific-performance-bihar'],
    [T('A cheque given to me bounced','मुझे दिया गया चेक बाउंस हो गया'),'cheque-bounce-case-file-section-138-steps-bihar'],
    [T('Builder delaying my flat (RERA)','बिल्डर फ़्लैट देने में देर कर रहा (RERA)'),'flat-possession-delay-rera-bihar-refund-complaint'],
    [T('I lost a civil case in the High Court: Supreme Court','हाई कोर्ट में दीवानी केस हार गया/गई: सुप्रीम कोर्ट'),'supreme-court-special-leave-petition-civil-case-patna-high-court'],
      [T('Property dispute: which case to file','संपत्ति विवाद: कौन-सा केस करें'),'property-dispute-bihar-which-case-court-time-limit'],
    [T('Stop a wrong dakhil-kharij on my land','मेरी ज़मीन पर गलत दाखिल-खारिज रोकना'),'dakhil-kharij-objection-wrong-mutation-bihar'],
    [T('Dakhil-kharij after a death in the family','परिवार में मृत्यु के बाद दाखिल-खारिज'),'dakhil-kharij-after-death-inheritance-heirs-bihar'],
    [T('Someone made a fake sale deed of my land','किसी ने मेरी ज़मीन का फ़र्ज़ी विक्रय-पत्र बना दिया'),'forged-sale-deed-cancel-declaration-suit-bihar'],
    [T('Facing violence at home (DV Act)','घर में हिंसा झेल रही हूँ (DV अधिनियम)'),'domestic-violence-case-dv-act-protection-residence-bihar'],
    [T('Road accident: injury or death in the family','सड़क दुर्घटना: चोट या परिवार में मृत्यु'),'motor-accident-claim-compensation-bihar-tribunal-time-limit'],
      [T('Private employer has not paid my salary','निजी नियोक्ता ने मेरा वेतन नहीं दिया'),'salary-not-paid-private-company-bihar-code-on-wages-claim'],
      [T('Wrong electricity bill or electricity theft case','गलत बिजली बिल या बिजली चोरी का केस'),'wrong-electricity-bill-theft-case-bihar-cgrf-section-126-135'],
      [T('Insurance claim rejected','बीमा क्लेम रिजेक्ट हो गया'),'insurance-claim-rejected-consumer-commission-bihar'],
    [T('Business agreement has an arbitration clause','व्यापार अनुबंध में मध्यस्थता खंड है'),'arbitration-clause-business-dispute-section-9-11-patna-high-court'],
    [T('Custody of my child','अपने बच्चे की कस्टडी'),'child-custody-case-guardians-wards-act-family-court-bihar'],
    [T('Contractor blacklisted or tender cancelled','ठेकेदार ब्लैकलिस्ट या टेंडर रद्द'),'contractor-blacklisting-tender-cancelled-writ-patna-high-court'],
    [T('Received a legal notice','लीगल नोटिस मिला है'),'legal-notice-received-how-to-reply-time-limit-bihar'],
    [T('Will left by a family member','परिवार में किसी की वसीयत'),'will-probate-not-compulsory-bihar-prove-challenge-will'],
    [T('Check my case status','अपने केस का स्टेटस देखना'),'case-status-patna-high-court-district-court-bihar']]};
  const cardOf=slug=>document.querySelector(`a.artcard[href="${P}${slug}/"]`);
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // ---- Finder
  const fb=document.createElement('section');fb.className='clc-finder';fb.setAttribute('aria-labelledby','clc-finder-h');
  fb.innerHTML=`<h2 id="clc-finder-h">${L.fH}</h2><p class="clc-finder-sub">${L.fS}</p><div class="clc-finder-body" aria-live="polite"></div>`;
  const body=fb.querySelector('.clc-finder-body');const path=[];
  const render=()=>{
    const node=path.reduce((n,i)=>n.o[i][1],tree);
    const nav=path.length?`<div class="clc-finder-nav"><button type="button" class="clc-finder-link" data-back>${L.back}</button><button type="button" class="clc-finder-link" data-reset>${L.again}</button></div>`:'';
    if(typeof node==='string'){
      const c=cardOf(node),t=c?(c.querySelector('h3')||c).textContent.trim():node,d=c&&c.querySelector('p')?c.querySelector('p').textContent.trim():'';
      body.innerHTML=`<a class="clc-finder-result" href="${P}${node}/"><b>${esc(t)}</b>${d?`<span>${esc(d)}</span>`:''}<em>${L.read}</em></a>${nav}`;return;
    }
    body.innerHTML=`<p class="clc-finder-q">${esc(node.q)}</p><div class="clc-finder-opts">${node.o.map((o,i)=>`<button type="button" class="clc-finder-opt" data-i="${i}">${esc(o[0])}</button>`).join('')}</div>${nav}`;
  };
  body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.i!=null)path.push(+b.dataset.i);else if('back' in b.dataset)path.pop();else if('reset' in b.dataset)path.length=0;
    render();const f=body.querySelector('button,a');if(f)f.focus({preventScroll:true});});
  render();
  // ---- Search
  const sb=document.createElement('div');sb.className='clc-search';
  sb.innerHTML=`<label class="clc-sr" for="clc-q">${L.sPh}</label><input id="clc-q" type="search" placeholder="${L.sPh}" autocomplete="off"><p class="clc-search-msg" aria-live="polite"></p>`;
  const first=groups[0];first.parentNode.insertBefore(fb,first);first.parentNode.insertBefore(sb,first);
  const q=sb.querySelector('input'),msg=sb.querySelector('.clc-search-msg');
  const norm=s=>s.toLowerCase().normalize('NFC').replace(/[-–—]/g,' ');
  q.addEventListener('input',()=>{
    const words=norm(q.value).split(/\s+/).filter(Boolean);let n=0;
    groups.forEach(g=>{let any=false;
      g.querySelectorAll('a.artcard').forEach(c=>{const ok=!words.length||words.every(w=>norm(c.textContent).includes(w));c.hidden=!ok;if(ok){any=true;n++;}});
      g.querySelectorAll('div[style*="height:16px"]').forEach(d=>d.hidden=!!words.length);
      g.hidden=!any;});
    fb.hidden=!!words.length;
    msg.textContent=words.length?(n?L.sCount(n):L.sNo):'';
  });
})();
