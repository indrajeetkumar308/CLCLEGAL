/* WebMCP: tools for AI agents in browsers that support navigator.modelContext. Does nothing elsewhere. */
(function(){var mc=navigator.modelContext;if(!mc||typeof mc.registerTool!=="function"||window.__clcTools)return;window.__clcTools=1;
var hi=(document.documentElement.lang||"").indexOf("hi")===0,base=location.origin+(hi?"/hi":"");
function txt(o){return{content:[{type:"text",text:typeof o==="string"?o:JSON.stringify(o)}]}}
try{
mc.registerTool({name:"searchGuides",description:"Search Choudhary Law Chambers' free legal guides for Bihar (bail, FIR, land, mutation, property, family, recovery, writs) and return matching titles and links.",inputSchema:{type:"object",properties:{query:{type:"string",description:"Topic to search, for example bail, mutation, cheque bounce"}},required:["query"]},
 execute:async function(a){var q=String(a&&a.query||"").toLowerCase().trim(),out=[],seen={};
  try{var html=await (await fetch(base+"/insights/")).text();var d=new DOMParser().parseFromString(html,"text/html");
   d.querySelectorAll("a.artcard").forEach(function(x){var h=x.querySelector("h3"),p=x.querySelector("p"),t=(h?h.textContent:"").trim(),s=(t+" "+(p?p.textContent:"")).toLowerCase(),u=new URL(x.getAttribute("href"),base).href;
    if(t&&!seen[u]&&(!q||q.split(/\s+/).every(function(w){return s.indexOf(w)>-1}))&&out.length<8){seen[u]=1;out.push({title:t,url:u})}})}catch(e){}
  return txt(out.length?out:[{title:hi?"सभी गाइड":"All guides",url:base+"/insights/"}])}});
mc.registerTool({name:"searchFAQ",description:"Return answers from the frequently asked questions on this page that match a question.",inputSchema:{type:"object",properties:{question:{type:"string"}},required:["question"]},
 execute:async function(a){var w=String(a&&a.question||"").toLowerCase().split(/\s+/).filter(Boolean),out=[];
  document.querySelectorAll("details,.qa-item").forEach(function(el){var t=el.innerText||"",l=t.toLowerCase(),n=w.filter(function(x){return l.indexOf(x)>-1}).length;if(n)out.push([n,t.slice(0,700)])});
  out.sort(function(x,y){return y[0]-x[0]});return txt(out.slice(0,3).map(function(x){return x[1]}))}});
mc.registerTool({name:"getChambersContact",description:"Return the public address, phone, WhatsApp and office hours of Choudhary Law Chambers, Patna.",inputSchema:{type:"object",properties:{}},
 execute:async function(){return txt("Choudhary Law Chambers, E-12, First Floor, Krishna Apartment, Anandpuri, Boring Road, Patna 800013. Phone and WhatsApp: +91 62041 66690. Monday to Saturday, 9:00 am to 9:00 pm, by appointment.")}});
}catch(e){}})();
