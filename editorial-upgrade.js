(()=>{
const path=location.pathname.replace(/\/index\.html$/,'').replace(/\/$/,'')||'/';
const main=document.querySelector('main#main');if(!main)return;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateLabel=d=>new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
const schoolDate = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'});
function lastDay(e){
  if(!e.end)return e.date;
  const end = new Date(e.end);
  if(Number.isNaN(end.getTime()))return e.date;
  if(!e.allDay)return schoolDate.format(new Date(end.getTime()-1));
  end.setUTCDate(end.getUTCDate()-1);
  return end.toISOString().slice(0,10);
}
const rangeFormat = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const eventLabel=e=>lastDay(e)>e.date?rangeFormat.formatRange(new Date(e.date+'T12:00:00Z'),new Date(lastDay(e)+'T12:00:00Z')):dateLabel(e.date);
const covers=(e,d)=>e.date<=d&&lastDay(e)>=d;
const hero=(tag,title,copy)=>'<section class="ed-hero"><div class="container"><p class="ed-kicker">'+tag+'</p><h1>'+title+'</h1><p class="ed-lede">'+copy+'</p></div></section>';
const action=(title,copy,url,label)=>'<a class="ed-action" href="'+url+'"><strong>'+title+'</strong><span>'+copy+'</span><b>'+label+' ↗</b></a>';
const panel=(title,body)=>'<article class="ed-panel"><h3>'+title+'</h3><p>'+body+'</p></article>';
const wrap=html=>'<div class="ed-site">'+html+'</div>';
const resources=[
['Holiday Gifts','Round Rock Operation Blue Santa','2026 applications: November 1–30, online only. Round Rock residency, photo ID and school enrollment documentation may be required. Delivery December 18.','https://www.roundrocktexas.gov/city-departments/police/divisions/round-rock-operation-blue-santa/','2026 dates verified'],
['Holiday Gifts','Williamson County Brown Santa','For qualifying Williamson County households outside city limits where no comparable municipal program serves them. Check 2026 application status; the public application page still shows the 2025 closure.','https://www.wcbrownsanta.com/need-assistance','2026 opening unverified'],
['Holiday Gifts','Salvation Army Angel Tree — Austin Area','2026 gift-assistance applications are closed due to capacity. The program serves qualifying Travis and Williamson County families; call 2-1-1 for alternatives.','https://salvationarmyaustin.org/texas-austin/angel-tree-applications','2026 applications closed'],
['Holiday Gifts','Hill Country Christmas Bureau','Holiday gifts for eligible families in its northern Austin, Cedar Park and Leander service area. Round Rock city residents should start with Round Rock Blue Santa.','https://www.hillcountrychristmas.org/services.htm','Service area restricted'],
['Holiday Gifts','RRISD Winter and Holiday Resource List','School counseling teams share seasonal assistance referrals and family-support information. Check current programs and service areas.','https://sites.google.com/roundrockisd.org/redbudcounselingsite/resources','District resource'],
['Holiday Gifts','2-1-1 Texas — Holiday Assistance Search','Ask a local resource specialist about seasonal toy drives and holiday gift assistance by ZIP code when programs are full or outside your area.','https://www.211texas.org/','Year-round referral'],
['Basic Necessities','Salvation Army Williamson County Corps','Referral-based emergency rent and utility assistance, youth programs and food support for eligible Williamson County households. Call 512-943-8421.','https://southernusa.salvationarmy.org/texas-austin/williamson-county-corps','Referral required'],
['Basic Necessities','Round Rock Area Serving Center','Food pantry, clothing and furniture vouchers, and possible assistance with rent, utilities, prescriptions, transport and temporary lodging. Apply online; 512-244-2431.','https://www.rrasc.org/request-assistance/','Eligibility and funding vary'],
['Basic Necessities','RRASC Food Pantry','1099 E. Main St, Round Rock. Food pantry hours and voucher procedures are published on the provider website; confirm before visiting.','https://www.rrasc.org/','Local provider'],
['Basic Necessities','RRISD Clothes Closet','District-wide clothing support for students. Check current eligibility, locations and donation or volunteer opportunities.','https://www.roundrockisd.org/page/community-resources','District resource'],
['Crisis & Safety','2-1-1 Texas','Call 2-1-1 or 877-541-7905 for housing, food, utility, healthcare and crisis referrals.','https://www.211texas.org/','Referral service'],
['Crisis & Safety','988 Suicide & Crisis Lifeline','Call or text 988 for immediate mental-health crisis support. For imminent danger call 911.','https://988lifeline.org/','24/7'],
['Crisis & Safety','Round Rock utility assistance','City information about independent organizations that may help with water and other utility bills. Funding is not guaranteed.','https://www.roundrocktexas.gov/city-departments/utility-billing/','City guidance'],
['Crisis & Safety','RRISD Social Work Community Resources','District-curated resources for mental health, food, medical and dental care, parenting, housing and financial needs.','https://www.roundrockisd.org/page/community-resources','School district'],
['Academic Enrichment','Reading in the RRock','District literacy volunteer program supporting kindergarten students; check training and application details.','https://www.roundrockisd.org/','District program'],
['Academic Enrichment','Round Rock Public Library','Books, youth learning activities, digital resources and family programs.','https://www.roundrocktexas.gov/city-departments/library-home/','Public library'],
['Volunteer Opportunities','Voigt PTA volunteer opportunities','Current school-community volunteering and reusable interest form.','/volunteer','PTA'],
['Volunteer Opportunities','RRASC Volunteer Center','Food pantry and community service volunteer opportunities; check orientation details.','https://www.rrasc.org/','Community'],
['PTA Documents','Texas PTA','Membership, advocacy, leadership and family-engagement resources.','https://www.txpta.org/','State PTA'],
['PTA Documents','Contact the PTA board','Request current meeting materials, policies or financial reports from PTA leadership.','/contact','Available on request'],
['School Information','Official Voigt school calendar','The district is the authoritative source for school schedule changes and cancellations.','https://voigt.roundrockisd.org/events?view=list-month','Official'],
['School Information','Daily Voigt breakfast and lunch menus','Select Voigt to see the current school meal options, nutrition and allergen information. Menus are subject to change.','https://roundrockisd.nutrislice.com/','Official meal menus'],
['School Information','2026–27 RRISD academic calendars','District-approved academic calendar, holidays, breaks and school-year dates.','https://www.roundrockisd.org/o/rrisd/page/calendars','Official district calendar'],
['School Information','Round Rock ISD','District information, student and family services and announcements.','https://www.roundrockisd.org/','Official']
];
async function displayMeals(date,target){
 const el=document.getElementById(target);if(!el)return;
 const base='https://roundrockisd.nutrislice.com/menu/voigt-elementary-school/';
 const dateLabel=new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
 const render=(breakfast,lunch)=>{
   const group=(name,items,kind)=>{
     const href=base+kind+'?isRunningInMobileApp=true';
     const contents=Array.isArray(items)&&items.length
       ?'<span class="ed-meal-summary">'+items.map(esc).join(' · ')+'</span>'
       :'<span class="ed-meal-summary">See the district’s daily menu for current choices.</span>';
     return '<div class="ed-meal-row"><strong>'+name+'</strong>'+contents+'<a href="'+href+'" target="_blank" rel="noopener noreferrer" aria-label="Open official Voigt '+name.toLowerCase()+' menu">View menu ↗</a></div>';
   };
   el.innerHTML='<div class="ed-meal-compact"><div class="ed-meal-compact-title">Voigt meals · '+esc(dateLabel)+'</div>'+group('Breakfast',breakfast,'breakfast')+group('Lunch',lunch,'lunch')+'<p class="ed-meal-note">Official Round Rock ISD menus; selections may change.</p></div>';
 };
 render([],[]);
 try{
   const r=await fetch('/api/school-calendar?mealDate='+encodeURIComponent(date));
   if(!r.ok)throw Error('Meal lookup unavailable');
   const menu=(await r.json()).menu||{};
   if(document.getElementById(target)===el)render(menu.breakfast,menu.lunch);
 }catch(e){/* Keep direct official links when the district menu service is unavailable. */}
}

function bookFairFlyer(){
  const language = localStorage.getItem('voigt-site-language') === 'es' ? 'es' : 'en';
  const image = '/assets/flyers/book-fair-' + language + '.jpg';
  const alt = language === 'es' ? 'Feria del libro de la biblioteca Voigt, del 7 al 11 de diciembre' : 'Voigt Library Fairy Tale Forest Book Fair, December 7–11';
  return `<figure style="margin:1rem 0"><a href="${image}" target="_blank" rel="noopener"><img src="${image}" alt="${alt}" width="1545" height="1999" style="display:block;width:100%;max-width:28rem;height:auto"></a><figcaption style="margin-top:.6rem"><a href="/assets/flyers/book-fair-en.jpg" lang="en">English flyer</a> · <a href="/assets/flyers/book-fair-es.jpg" lang="es">Volante en español</a></figcaption></figure>`;
}

function home(){
main.innerHTML=wrap('<style>.hub{padding:20px 16px!important;box-sizing:border-box}.hub-hero{background:linear-gradient(125deg,#781e2d,#a33743);color:white;border-radius:18px;padding:18px}.hub-hero h1{color:white;font-size:clamp(26px,5vw,42px);margin:8px 0}.hub-hero p{color:white;margin:6px 0;font-size:1rem;line-height:1.4}.hub-links{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:16px 0}.hub-links a{border:1px solid #bda9a9;border-radius:14px;padding:12px 8px;text-align:center;font-weight:700;text-decoration:none}.hub-tabs{display:flex;gap:8px;overflow:auto;margin:16px 0}.hub-tabs button{white-space:nowrap;border:1px solid #bda9a9;border-radius:30px;padding:10px 16px;background:transparent;color:inherit}.hub-tabs button[aria-selected=true]{background:#831e2c;color:white}.hub-panel[hidden]{display:none!important}.hub-panel .ed-three{gap:10px}.hub-panel .ed-three>*{padding:16px!important}@media(max-width:640px){.hub-links{grid-template-columns:repeat(2,minmax(0,1fr))}.hub-panel .ed-three{grid-template-columns:1fr}.hub{padding:12px 16px!important}}.hub-links a{display:flex;flex-direction:column;align-items:center;gap:7px;background:#faf4f2;color:#832333;font-size:.85rem}.hub-links svg{width:32px;height:32px}.hub-links a:nth-child(2){background:#edf3e9;color:#385c42}.hub-links a:nth-child(3){background:#fff4dc;color:#79561c}.hub-links a:nth-child(4){background:#f1edf8;color:#60476e}.hub-hero{position:relative;overflow:hidden;background:linear-gradient(115deg,#781e2d,#a33743)}.hub-hero:after{content:"✦";position:absolute;right:12px;top:0;font-size:100px;color:#ffffff20;pointer-events:none}.hub-hero h1{position:relative;z-index:1}.hub-bottom{display:none}.hub-panel h2{font-size:1.35rem;margin:12px 0}.hub-panel .ed-three h3{font-size:1.05rem;margin:0 0 4px}.hub-panel .ed-three p{font-size:.85rem;margin:0}@media(max-width:640px){.hub-bottom{display:grid;grid-template-columns:repeat(4,1fr);position:sticky;bottom:0;background:var(--surface,#fff);border:1px solid #d9caca;border-radius:16px;padding:8px 0;z-index:5;margin-top:16px}.hub-bottom a,.hub-bottom button{display:flex;flex-direction:column;align-items:center;gap:4px;color:#832333;font-size:.72rem;background:none;border:0;text-decoration:none}.hub-bottom svg{width:22px;height:22px}}.hub .hub-hero{min-height:216px;display:grid;grid-template-columns:1fr 42%;align-items:center;padding:20px!important;background:radial-gradient(ellipse at 95% 15%,#557c72 0%,transparent 48%),linear-gradient(135deg,#6c2033,#9b3143 55%,#355d55);isolation:isolate;box-shadow:0 8px 25px #6c203326}.hub .hub-hero:after{display:none}.hub-hero-copy{position:relative;z-index:2;min-width:0}.hub .hub-hero h1{font-family:Plus Jakarta Sans,Inter,sans-serif;font-size:clamp(26px,4vw,48px);font-weight:800;letter-spacing:-.055em;line-height:1.04;margin:8px 0}.hub .hub-hero .ed-kicker{color:#ffe5ac;font-size:.65rem;letter-spacing:.13em}.hub .hub-hero p{font-size:.88rem}.hub .hero-season-link{display:inline-flex;align-items:center;gap:6px;padding:9px 13px;background:#fff3cd;color:#6d2030;border-radius:20px;font-size:.78rem;font-weight:800;text-decoration:none;margin-top:12px}.voigt-scene{width:100%;max-height:250px;overflow:visible;align-self:end}.voigt-snowman{transform-box:fill-box;transform-origin:center bottom;animation:voigt-bob 3.6s ease-in-out infinite}.voigt-scarf{transform-box:fill-box;transform-origin:top left;animation:voigt-scarf 2s ease-in-out infinite alternate}.voigt-flake{animation:voigt-fall var(--fall) linear infinite;animation-delay:var(--delay)}.voigt-twinkle{animation:voigt-twinkle 2.4s ease-in-out infinite alternate}.hub .hub-links{gap:9px;margin:14px 0}.hub .hub-links a{border:0;box-shadow:0 3px 0 #48203213;min-height:100px;justify-content:center;transition:transform .2s,box-shadow .2s;animation:voigt-rise .45s both;font-size:.78rem}.hub .hub-links a:nth-child(2){animation-delay:.07s}.hub .hub-links a:nth-child(3){animation-delay:.14s}.hub .hub-links a:nth-child(4){animation-delay:.21s}.hub .hub-links a:hover,.hub .hub-links a:focus-visible{transform:translateY(-4px) rotate(-1deg);box-shadow:0 8px 18px #48203222}.hub .hub-links a:active{transform:scale(.95)}.hub .hub-links svg{width:38px;height:38px;padding:7px;border-radius:14px;background:#ffffffa8;filter:drop-shadow(0 2px 1px #00000012)}.hub .hub-tabs button{font-size:.79rem;padding:9px 13px;font-weight:700;transition:background .2s,color .2s}.hub .hub-panel:not([hidden]){animation:voigt-rise .35s ease both}.hub .hub-panel h2{font-family:Plus Jakarta Sans,Inter,sans-serif;font-weight:800;letter-spacing:-.04em}.hub .voigt-event-list{display:grid;grid-template-columns:1fr!important;gap:8px!important}.hub .voigt-event{display:flex;align-items:center;gap:12px;padding:9px 10px!important;border:1px solid #eee1e0;border-radius:14px;text-decoration:none;background:white}.voigt-date{flex:0 0 46px;display:grid;text-align:center;align-content:center;min-height:48px;border-radius:10px;background:#f8e5e7;color:#841f36;line-height:1.12}.voigt-date small{font-size:.66rem;font-weight:800;text-transform:uppercase}.voigt-date strong{font-size:1.45rem}.voigt-event-copy{display:grid;flex:1;gap:3px;min-width:0;color:#272125;font-size:.85rem;font-weight:750}.voigt-event-copy small{color:#655e60;font-size:.72rem;font-weight:500}.voigt-event-arrow{font-size:1.2rem;color:#a7192c}.hub .hub-bottom{box-shadow:0 -3px 18px #30101512}.hub .hub-bottom button:active,.hub .hub-bottom a:active{transform:scale(.94)}@keyframes voigt-bob{0%,100%{transform:rotate(-3deg) translateY(0)}50%{transform:rotate(3deg) translateY(-5px)}}@keyframes voigt-scarf{to{transform:rotate(-10deg)}}@keyframes voigt-fall{0%{transform:translate(0,-50px);opacity:0}15%{opacity:.9}90%{opacity:.8}100%{transform:translate(20px,95px);opacity:0}}@keyframes voigt-twinkle{from{opacity:.45}to{opacity:1}}@keyframes voigt-rise{from{opacity:.3;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}@media(max-width:640px){.hub .hub-hero{grid-template-columns:1fr 43%;min-height:180px;padding:14px!important}.hub .hub-hero h1{font-size:clamp(23px,7vw,30px)}.hub .hub-hero p{font-size:.78rem}.hub .hero-season-link{font-size:.67rem;padding:7px 9px}.hub .hub-links{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.hub .hub-links a{padding:7px 3px;min-height:80px;font-size:.65rem;line-height:1.15}.hub .hub-links svg{width:34px;height:34px;padding:6px}}@media(prefers-reduced-motion:reduce){.hub *,.hub *:before,.hub *:after{animation:none!important;transition:none!important}}</style><section class="container hub"><div class="hub-hero"><div class="hub-hero-copy"><p class="ed-kicker">VIKING WINTER • XENIA VOIGT PTA</p><h1>Making spirits bright!</h1><p>Celebrate the season with our Viking family.</p><a class="hero-season-link" href="/events#dress-up">Holiday dress-up days →</a></div><svg class="voigt-scene" viewBox="0 0 270 220" aria-hidden="true"><defs><linearGradient id="snowShade" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d7eff2"/></linearGradient></defs><circle cx="199" cy="64" r="43" fill="#ffe6a2" opacity=".92"/><path d="M0 186 Q70 135 139 181 T270 170 V220H0Z" fill="#bdd9d3"/><path d="M0 203Q70 169 151 201T270 185V220H0Z" fill="#f7f6e9"/><g fill="#39796d"><path d="M15 177L47 98 79 177Z"/><path d="M25 146L47 81 69 146Z"/><path d="M213 181L242 102 270 181Z"/><path d="M219 150L242 81 265 150Z"/></g><g class="voigt-snowman"><ellipse cx="140" cy="204" rx="52" ry="8" fill="#799c9e" opacity=".35"/><circle cx="140" cy="157" r="45" fill="url(#snowShade)"/><circle cx="140" cy="94" r="35" fill="#fff"/><path d="M105 87Q106 47 140 47Q174 47 176 87Z" fill="#c4d6dc" stroke="#536b7a" stroke-width="3"/><path d="M107 75Q79 66 80 44Q99 49 115 62M173 75Q201 66 200 44Q181 49 165 62" fill="#fff0c2" stroke="#b99561" stroke-width="2"/><path d="M140 48V86M104 87H176" stroke="#536b7a" stroke-width="5" stroke-linecap="round"/><circle cx="129" cy="99" r="3.6" fill="#293640"/><circle cx="151" cy="99" r="3.6" fill="#293640"/><path d="M140 106l22 5-22 4Z" fill="#f3a44c"/><path d="M128 117q12 9 24 0" stroke="#293640" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="117" cy="110" r="5" fill="#ef9ea1" opacity=".6"/><path d="M106 130q32 13 68 0l-4 15q-30 9-59-1Z" fill="#ba3447"/><path class="voigt-scarf" d="M160 136l15 1 15 42-17 6Z" fill="#ba3447"/><path d="M99 150l-25-22m7 6-1-12m4 17-13 1M180 150l25-22m-7 6 1-12m-4 17 13 1" fill="none" stroke="#80543e" stroke-width="4" stroke-linecap="round"/><g fill="#496b74"><circle cx="140" cy="157" r="4"/><circle cx="140" cy="177" r="4"/></g></g><g class="voigt-twinkle" fill="#fff3bf"><path d="M90 23l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z"/><path d="M216 31l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/><path d="M28 61l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/></g><g fill="#fff"><circle class="voigt-flake" style="--delay:-0s;--fall:4s" cx="11" cy="0" r="1.5"/><circle class="voigt-flake" style="--delay:-0.51s;--fall:5s" cx="58" cy="31" r="2.5"/><circle class="voigt-flake" style="--delay:-1.02s;--fall:6s" cx="105" cy="62" r="3.5"/><circle class="voigt-flake" style="--delay:-1.53s;--fall:7s" cx="152" cy="93" r="1.5"/><circle class="voigt-flake" style="--delay:-2.04s;--fall:4s" cx="199" cy="124" r="2.5"/><circle class="voigt-flake" style="--delay:-2.55s;--fall:5s" cx="246" cy="155" r="3.5"/><circle class="voigt-flake" style="--delay:-3.06s;--fall:6s" cx="23" cy="186" r="1.5"/><circle class="voigt-flake" style="--delay:-3.5700000000000003s;--fall:7s" cx="70" cy="27" r="2.5"/><circle class="voigt-flake" style="--delay:-4.08s;--fall:4s" cx="117" cy="58" r="3.5"/><circle class="voigt-flake" style="--delay:-4.59s;--fall:5s" cx="164" cy="89" r="1.5"/><circle class="voigt-flake" style="--delay:-5.1s;--fall:6s" cx="211" cy="120" r="2.5"/><circle class="voigt-flake" style="--delay:-5.61s;--fall:7s" cx="258" cy="151" r="3.5"/><circle class="voigt-flake" style="--delay:-6.12s;--fall:4s" cx="35" cy="182" r="1.5"/><circle class="voigt-flake" style="--delay:-6.63s;--fall:5s" cx="82" cy="23" r="2.5"/><circle class="voigt-flake" style="--delay:-7.140000000000001s;--fall:6s" cx="129" cy="54" r="3.5"/><circle class="voigt-flake" style="--delay:-7.65s;--fall:7s" cx="176" cy="85" r="1.5"/><circle class="voigt-flake" style="--delay:-8.16s;--fall:4s" cx="223" cy="116" r="2.5"/><circle class="voigt-flake" style="--delay:-8.67s;--fall:5s" cx="0" cy="147" r="3.5"/></g></svg></div><nav class="hub-links" aria-label="Quick links"><a href="/events"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/></svg><span>School calendar</span></a><a href="/events#dress-up"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4c0 5-8 5-8 0Z"/></svg><span>Dress-up days</span></a><a href="/volunteer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21 3 12C-2 5 7 1 12 7c5-6 14-2 9 5Z"/></svg><span>Volunteer</span></a><a href="/join"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="7" r="3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3m1-17a3 3 0 0 1 0 6m2 4a6 6 0 0 1 3 7"/></svg><span>Join PTA</span></a></nav><div class="hub-tabs" role="tablist"><button role="tab" aria-selected="true" data-hub="upcoming">Coming up</button><button role="tab" aria-selected="false" data-hub="daily">Today at Voigt</button><button role="tab" aria-selected="false" data-hub="community">Community</button></div><div class="hub-panel" data-panel="upcoming"><h2>Coming up next</h2><div id="ed-home-upcoming" class="ed-three voigt-event-list"><p>Loading school events…</p></div><p><a href="/events">Explore the full calendar</a></p></div><div class="hub-panel" data-panel="daily" hidden><h2>Today at Voigt</h2><span id="ed-today-date"></span><div id="ed-home-meals" class="ed-meal-host"></div></div><div class="hub-panel" data-panel="community" hidden><h2>Our Viking community</h2><div class="ed-three">'+action('Fun Run memories','Celebrate our completed fundraiser.','/fun-run','Recap')+action('Family resources','Find support and school information.','/resources','Resources')+'</div></div></section>');main.querySelectorAll('[data-hub]').forEach(b=>b.addEventListener('click',()=>{main.querySelectorAll('[role=tab][data-hub]').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.hub===b.dataset.hub)));main.querySelectorAll('[data-panel]').forEach(x=>x.hidden=x.dataset.panel!==b.dataset.hub);}));
if(schoolDate.format(new Date())>'2027-01-05'){const k=main.querySelector('.hub-hero-copy');k.innerHTML='<p class="ed-kicker">XENIA VOIGT PTA</p><h1>Every Viking shines!</h1><p>Make memories. Create together. Belong.</p><a class="hero-season-link" href="/events">Explore school events →</a>';main.querySelector('.voigt-scene').style.display='none';main.querySelector('.hub-hero').style.gridTemplateColumns='1fr';}loadUpcoming();
const mealDay=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Chicago'}).format(new Date());displayMeals(mealDay,'ed-home-meals');
const stamp=document.getElementById('ed-today-date');if(stamp)stamp.textContent=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'America/Chicago'}).format(new Date());
}
function about(){
main.innerHTML=wrap(hero('OUR PURPOSE','A PTA built around every Viking.','Supporting students, partnering with educators and creating meaningful ways for families to belong.')+'<section class="ed-section"><div class="container"><h2>Our mission</h2><p class="ed-wide">To strengthen the partnership between home, school and community through student enrichment, educator support, family engagement and inclusive experiences.</p><div class="ed-three">'+panel('Membership creates a voice','Membership supports advocacy, community connections and a stronger collective voice for student needs. Volunteering is always optional.')+panel('Fundraising creates opportunities','Approved fundraising helps make educational enrichment, school experiences, supplies and student-centered programs possible. Specific allocations are determined by the PTA.')+panel('Partnerships multiply impact','Community sponsors, in-kind donors and volunteers help reduce event costs and expand opportunities for families.')+'</div><h2>Our community impact · 2026–27</h2><div class="ed-three">'+panel('Family connection','The PTA supports ongoing family communication, opportunities to volunteer, and a welcoming school community. Verified participation totals are not yet published.')+panel('Student enrichment and inclusion','Our work spans arts-integrated experiences, community partnerships, school support and accessible family participation. Specific program results are being reconciled.')+panel('Community-powered events','The October 2026 Fall Festival is one completed example of families, volunteers, educators and businesses working together. Additional activities will be reported when documented.')+panel('Fundraising and stewardship','Sponsorships, in-kind donations and auction contributions have been documented. Final proceeds and expenditures remain subject to treasurer verification.')+panel('School and family resources','The PTA website now connects families to food, clothing, crisis support, enrichment and seasonal holiday assistance through external providers.')+panel('What we are measuring','Membership participation, volunteer hours, program attendance, fundraising net proceeds and direct student support will be published when the board confirms the figures.')+'</div><h2>Meet your PTA board</h2><p>Officer information below reflects the current PTA administrative roster. Direct personal contact details are not published; please use the <a href="/contact">PTA contact form</a> for inquiries.</p><div class="ed-three">'+panel('Nikki Clark','President')+panel('John Clark','Vice President')+panel('Veronica Fabian','Communications Chair & Secretary')+panel('Rudy Martin Del Campo','Treasurer')+'</div><p class="ed-footnote">Officer assignments should be reconfirmed against the approved PTA roster before annual publication.</p><p class="ed-footnote">Impact figures describe verified activities, not estimated revenue or student reach. Request official board and financial records through <a href="/contact">Contact PTA</a>.</p></div></section>');
}
function join(){
main.innerHTML=wrap(hero('MEMBERSHIP','Your membership makes belonging possible.','One simple commitment supports a stronger connection between students, families and educators. No volunteering requirement.')+'<section class="ed-section"><div class="container"><div class="ed-three">'+panel('Advocate for students','Membership strengthens the PTA’s collective voice in conversations about student experiences and school needs.')+panel('Support enrichment','PTA programs and approved projects can provide learning experiences, family events and teacher support.')+panel('Stay connected','Become part of a community that shares information, opportunities and ways to participate.')+'</div><div class="ed-join-cta"><h2>Every Viking benefits when families connect.</h2><p>The official Texas PTA enrollment site will ask you to select Round Rock ISD and then Xenia Voigt PTA.</p><a class="ed-primary" href="https://txpta.my.salesforce-sites.com/JoinPTA" target="_blank" rel="noopener">Join through Texas PTA ↗</a></div><h2>Membership questions</h2><div class="ed-faq"><details><summary>Do I have to volunteer?</summary><p>No. Membership and volunteering are separate choices.</p></details><details><summary>Do I have to attend meetings?</summary><p>No. Attend when it works for you.</p></details><details><summary>Can grandparents or community members join?</summary><p>Texas PTA membership is open to supporters of the school community; follow the official enrollment requirements.</p></details><details><summary>Where does my payment go?</summary><p>Membership dues may include state and national PTA portions as well as the local PTA portion. Consult the official join form for current amounts.</p></details></div></div></section>');
}
function resourcesPage(){
main.innerHTML=wrap(hero('FAMILY RESOURCE LIBRARY','Find the help you need, without the hunt.','A searchable collection of local support, school information, basic necessities, crisis services and holiday gift programs.')+'<section class="ed-section"><div class="container"><div class="ed-alert"><strong>Holiday assistance: 2026 Round Rock Blue Santa applications open November 1–30.</strong><p>Applications are online only. Review the required documents before applying. Other programs may have different service boundaries or unconfirmed 2026 dates.</p><a href="https://www.roundrocktexas.gov/city-departments/police/divisions/round-rock-operation-blue-santa/" target="_blank" rel="noopener">See official Blue Santa details ↗</a></div><div class="ed-resource-controls"><label for="ed-resource-search">Search programs and services</label><input id="ed-resource-search" type="search" placeholder="Try: Christmas gifts, food, rent, clothes, crisis…"><label for="ed-resource-category">Browse by category</label><select id="ed-resource-category"><option value="all">All resources</option>'+[...new Set(resources.map(x=>x[0]))].map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></div><p id="ed-resource-count" aria-live="polite"></p><div id="ed-resource-grid" class="ed-resource-grid"></div><p class="ed-footnote">These are third-party programs, not PTA-administered benefits. Eligibility, funding and hours may change. Confirm with the provider. In immediate danger, call 911.</p></div></section>');
const input=document.getElementById('ed-resource-search'),cat=document.getElementById('ed-resource-category');
const draw=()=>{let q=input.value.trim().toLowerCase(),c=cat.value;let list=resources.filter(x=>(c==='all'||x[0]===c)&&x.join(' ').toLowerCase().includes(q));document.getElementById('ed-resource-count').textContent=list.length+' resources';document.getElementById('ed-resource-grid').innerHTML=list.map(x=>'<article class="ed-panel"><span class="ed-tag">'+esc(x[0])+'</span><h3>'+esc(x[1])+'</h3><p>'+esc(x[2])+'</p><small>'+esc(x[4])+'</small><a href="'+esc(x[3])+'" '+(x[3].startsWith('http')?'target="_blank" rel="noopener"':'')+'>Open resource ↗</a></article>').join('')||'<p>No matching resources. Try a different search.</p>';};
input.addEventListener('input',draw);cat.addEventListener('change',draw);draw();
}
function contact(){
main.innerHTML=wrap(hero('CONTACT YOUR PTA','The right conversation starts here.','Choose the topic so your message is easy to route. We welcome questions, ideas and offers to help.')+'<section class="ed-section"><div class="container ed-contact-grid"><div><h2>How to reach us</h2><p><a href="mailto:info@xeniavoigtpta.org">info@xeniavoigtpta.org</a></p><p>Choose Membership, Volunteering, Events, Family Resources, Sponsorships or Board Matters. We cannot guarantee a response time until the board approves a service standard.</p><p class="ed-footnote">This form sends your inquiry to the PTA email service. A confirmation appears only when the service reports successful delivery.</p></div><form id="ed-contact-form" class="ed-panel"><label>What is this about?<select name="topic" required><option value="">Choose a category</option><option>Membership</option><option>Volunteering</option><option>Events and Calendar</option><option>Family Resources</option><option>Sponsorships and Donations</option><option>Board and Governance</option><option>Other</option></select></label><label>Your name<input name="name" required maxlength="100"></label><label>Your email<input name="email" type="email" required maxlength="180"></label><label>Your message<textarea name="message" rows="5" required maxlength="3000"></textarea></label><button class="ed-primary" type="submit">Send inquiry ↗</button><p id="ed-contact-status" role="status"></p></form></div></section>');
document.getElementById('ed-contact-form').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,btn=form.querySelector('button'),status=document.getElementById('ed-contact-status'),d=Object.fromEntries(new FormData(form));btn.disabled=true;status.textContent='Sending your inquiry…';try{const res=await fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}),data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'Message not delivered');form.reset();status.textContent='Your inquiry was delivered to the PTA email service. Please watch for a confirmation email.';}catch(err){status.textContent=(err.message||'Unable to send')+' You may email info@xeniavoigtpta.org directly.';}finally{btn.disabled=false;}});
}
function fundraising(){
main.innerHTML=wrap(hero('SUPPORT OUR STUDENTS','Invest in what makes Voigt extraordinary.','Every meaningful contribution begins with a clear purpose and responsible stewardship.')+'<section class="ed-section"><div class="container"><div class="ed-alert"><strong>Funding goals and current balances are awaiting board verification.</strong><p>We will not display invented targets, totals or percentages. Current needs below are areas for sponsorship inquiry, not approved budget requests.</p></div><div class="ed-three">'+panel('Arts-integrated enrichment','Explore sponsoring classroom creativity, reusable art materials or learning experiences. Scope and costs require school and PTA approval.')+panel('Family-centered experiences','Help support accessible, welcoming PTA activities, including sensory-considerate participation and event supplies.')+panel('Student and educator support','Discuss practical school needs, family resources or staff appreciation with the board before committing funds.')+'</div><div class="ed-join-cta"><h2>Become a community supporter</h2><p>Offer funding, goods, services or volunteer expertise. We will confirm the need, recognition terms and approval before any commitment.</p><a class="ed-primary" href="/contact">Discuss a sponsorship ↗</a></div><h2>Progress and accountability</h2><p>Verified funding goal: not yet published. Amount raised: not yet verified. Amount allocated: not yet verified. We will display progress when approved financial figures are available.</p><a href="/about">How PTA support benefits students →</a></div></section>');
}
function vendor(){
const supporters=[
 [
  "A+ Federal Credit Union",
  "https://aplusfcu.org/",
  "approved-aplus"
 ],
 [
  "AiRCO Mechanical",
  "https://www.aircomechanical.com/",
  "airco"
 ],
 [
  "Amy’s Ice Creams",
  "https://amysicecreams.com/",
  "approved-amy"
 ],
 [
  "Andy’s Frozen Custard",
  "https://www.eatandys.com/",
  "https://images.squarespace-cdn.com/content/v1/53b0a785e4b044d9476f4eac/1622149526017-BJHKGBJB2WYM2592CCK2/AFC%2BLogo.png"
 ],
 [
  "Austin Aquarium",
  "https://austinaquarium.com/",
  "approved-austin-aquarium"
 ],
 [
  "Austin Christian University (ACU)",
  "https://www.austinchristianuniversity.org/",
  "approved-acu"
 ],
 [
  "Austin Creative Reuse",
  "https://austincreativereuse.org/",
  "approved-austin-creative-reuse"
 ],
 [
  "Austin Zoo",
  "https://austinzoo.org/",
  "approved-austin-zoo"
 ],
 [
  "Blue Diamond Boutique",
  "https://shopbluediamondboutique.com/",
  "approved-blue-diamond-boutique"
 ],
 [
  "Board & Brush",
  "https://boardandbrush.com/",
  "approved-board-brush"
 ],
 [
  "Boys & Girls Clubs of the Austin Area",
  "https://www.bgcaustin.org/",
  "/assets/partners/approved-boys-girls-club.webp"
 ],
 [
  "Cookies & Crumbles Bake Shop",
  "https://www.cookiesandcrumblesbakeshop.com/",
  "/assets/partners/approved-cookies-crumbles.svg"
 ],
 [
  "Express Commercial Cleaning",
  "https://www.expresscommercialcleaning.com/",
  "approved-express-cleaning"
 ],
 [
  "FASTSIGNS",
  "https://www.fastsigns.com/",
  "fastsigns"
 ],
 [
  "Five Points Board of REALTORS",
  "https://www.fivepointsrealtors.com/",
  "five-points"
 ],
 [
  "Flix Brewhouse",
  "https://www.flixbrewhouse.com/",
  "/assets/partners/approved-flix-brewhouse.png"
 ],
 [
  "Forest Creek Mini Storage",
  "https://forestcreekministorage.com/",
  "approved-forest-creek"
 ],
 [
  "H-E-B",
  "https://www.heb.com/",
  "heb"
 ],
 [
  "Hearth & Honey",
  "https://www.hearthandhoneyatx.com/",
  "/logos/vendors/Hearth_and_Honey_Official.jpeg"
 ],
 [
  "K&K BBQ Mexican Food",
  "https://www.ubereats.com/store/k%26k-bbq-mexican-food-s-mays-st/UAh33ctVXWu7dQNfbvRPAg",
  "/logos/vendors/K_and_K_BBQ_Mexican_Food_Official.jpeg"
 ],
 [
  "Lady Bird Johnson Wildflower Center",
  "https://www.wildflower.org/",
  "https://giving.utexas.edu/wp-content/uploads/2022/01/0_LBJWFC_LOGO_endorsed_green.png"
 ],
 [
  "Longhorn Production Services",
  "https://www.longhornproductions.com/",
  "approved-longhorn"
 ],
 [
  "Mathnasium",
  "https://www.mathnasium.com/",
  "mathnasium"
 ],
 [
  "Mickan Motor Company",
  "https://mickanmotor.com/",
  "approved-mickan"
 ],
 [
  "Monster Mini Golf",
  "https://monsterminigolf.com/",
  "approved-monster-mini-golf"
 ],
 [
  "Nothing Bundt Cakes",
  "https://www.nothingbundtcakes.com/",
  "approved-nothing-bundt"
 ],
 [
  "Oriental Trading",
  "https://www.orientaltrading.com/",
  "https://tipspo-prod-2026.s3.us-east-2.amazonaws.com/documents/logo/primary_horz_blue_otclogo+1.png"
 ],
 [
  "Paige’s Bakehouse",
  "https://paigesbakehouse.com/",
  "/assets/partners/approved-paiges.svg"
 ],
 [
  "PHP Agency",
  "https://phpagency.com/",
  "approved-php"
 ],
 [
  "Pour The Fun",
  "https://pourthefun.com/",
  "approved-pour-the-fun"
 ],
 [
  "Round Rock Church of Christ",
  "https://www.roundrockchurch.us/",
  "/assets/partners/approved-round-rock-church.webp"
 ],
 [
  "Round Rock ISD PIE Foundation",
  "https://www.rrisdeducationfoundation.org/",
  "approved-pie"
 ],
 [
  "Round Rock Pumpkin Festival",
  "https://roundrockpumpkinfestival.com/",
  "approved-pumpkin-festival"
 ],
 [
  "Round Rock Sweethearts",
  "https://www.roundrocksweethearts.org/",
  "approved-sweethearts"
 ],
 [
  "Round the Rock",
  "https://roundtherocktx.com/",
  "/round-the-rock-logo.png"
 ],
 [
  "Sam’s Club",
  "https://www.samsclub.com/",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Sam%27s_Club_logo_2026.svg"
 ],
 [
  "Shine Pediatric Dental",
  "https://www.roundrockpediatricdentistry.com/",
  "shine"
 ],
 [
  "St. Richard’s Pumpkin Patch",
  "https://saintrichards.org/pumpkin-patch/",
  "approved-st-richards"
 ],
 [
  "Texas Stars",
  "https://www.texasstars.com/",
  "approved-texas-stars"
 ],
 [
  "Toybrary Austin",
  "https://toybraryaustin.com/",
  "approved-toybrary"
 ],
 [
  "Trader Joe’s",
  "https://www.traderjoes.com/",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Trader_Joes_Logo.svg"
 ],
 [
  "Train Quest",
  "https://www.thetrainquest.com/",
  "approved-train-quest"
 ],
 [
  "Walburg Feed Store",
  "https://mickanmotor.com/",
  "approved-walburg"
 ]
];
const tiles=supporters.map(([name,url,slug])=>{
 const logo=slug?(/^https?:/.test(slug)||slug[0]==='/'?slug:'/assets/partners/'+slug+'.svg'):'';
 const mark=logo?'<img src="'+esc(logo)+'" alt="'+esc(name)+' logo" loading="lazy" decoding="async" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"><span class="ed-partner-fallback" style="display:none">'+esc(name)+'</span>':'<span class="ed-partner-fallback">'+esc(name)+'</span>';
 const inside='<span class="ed-partner-mark">'+mark+'</span><strong>'+esc(name)+'</strong>'+(url?'<small>Visit website ↗</small>':'<small>Thank you for your support</small>');
 const tileClass='ed-partner-tile'+(name==='Round Rock Church of Christ'?' ed-partner-dark':'');
 return url?'<a class="'+tileClass+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="Visit '+esc(name)+' website">'+inside+'</a>':'<article class="'+tileClass+'">'+inside+'</article>';
}).join('');
main.innerHTML=wrap(hero('OUR COMMUNITY','The people who make it possible.','Celebrating the organizations and volunteers who support Voigt students, educators and families across school years.')+'<section class="ed-section"><div class="container"><p class="ed-wide">Every contribution matters. Explore the community organizations who have supported our PTA through volunteering, donations, collaboration and school activities.</p><div class="ed-partner-wall">'+tiles+'</div><section class="ed-volunteer-thanks"><h2>Thank you to every volunteer.</h2><p>Parents, grandparents, educators, students and neighbors make our school community stronger throughout the year. We are especially grateful to the Round Rock Sweethearts and Austin Christian University volunteers, whose organizations are recognized above.</p><a class="ed-primary" href="/volunteer">Volunteer with us ↗</a></section><div class="ed-join-cta"><h2>Help our Vikings thrive.</h2><p>Interested in supporting Voigt students and families? We would love to hear from you.</p><a class="ed-primary" href="/contact">Connect with our PTA ↗</a></div></div></section>');
}
function archive(){
main.innerHTML=wrap(hero('OUR 2026 COMMUNITY ARCHIVE','Viking Quest, remembered.','The October 23 Fall Festival and its Trunk-or-Treat activities have concluded.')+'<section class="ed-section"><div class="container"><h2>Thank you, Vikings.</h2><p>This page preserves historical context only. Festival volunteer, trunk-host and vendor signups for October 23 are closed. Explore memories or discover current ways to get involved.</p><div class="ed-three">'+action('Festival memories','Explore the approved photo collection.','/events#pta-photo-memories','View memories')+action('Current volunteering','Find active opportunities.','/volunteer','Volunteer')+action('Upcoming events','Explore the current calendar.','/events','Calendar')+'</div></div></section>');
}
function calendar(){
main.innerHTML=wrap('<section class="voigt-calendar-hero"><div class="container"><span class="calendar-spark" aria-hidden="true">✦</span><p>THE VIKING FAMILY CALENDAR</p><h1>School days, big moments!</h1><span>Tap a date to explore what is happening at Voigt.</span></div></section>'+'<section class="ed-section"><div class="container"><div class="ed-calendar"><div class="ed-calendar-top"><div><p class="ed-kicker">BROWSE EVENTS</p><h2 id="ed-month"></h2></div><div class="ed-calendar-nav"><button id="ed-prev" aria-label="Previous month">←</button><button id="ed-today">Today</button><button id="ed-next" aria-label="Next month">→</button></div></div><fieldset class="ed-filters"><legend>Show event types</legend><label><input type="checkbox" value="PTA event" checked> PTA</label><label><input type="checkbox" value="School event" checked> School</label><label><input type="checkbox" value="District event" checked> District</label></fieldset><p id="ed-calendar-state" role="status"></p><div class="ed-weekdays"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div><div id="ed-days" class="ed-days"></div><details class="ed-meal-calendar"><summary>Daily school meals</summary><p class="ed-meal-prompt">Choose a date above to see breakfast first, then lunch.</p><div id="ed-calendar-meals" class="ed-meal-host" aria-live="polite"></div></details><section id="dress-up" class="voigt-dress"><h3>Holiday dress-up days</h3><p>Swipe to explore · tap an outfit for its instructions</p><div class="voigt-dress-track"><button type="button" data-dress="2026-11-30" aria-pressed="false" aria-controls="voigt-dress-detail"><small>NOV 30</small><span aria-hidden="true">🧦</span><strong>Rockin Sockin Monday</strong></button><button type="button" data-dress="2026-12-01" aria-pressed="false" aria-controls="voigt-dress-detail"><small>DEC 1</small><span aria-hidden="true">💚</span><strong>National Grinch Day</strong></button><button type="button" data-dress="2026-12-03" aria-pressed="false" aria-controls="voigt-dress-detail"><small>DEC 3</small><span aria-hidden="true">🍬</span><strong>Candy Cane Day!</strong></button><button type="button" data-dress="2026-12-04" aria-pressed="false" aria-controls="voigt-dress-detail"><small>DEC 4</small><span aria-hidden="true">🧥</span><strong>Flannel Friday!</strong></button><button type="button" data-dress="2026-12-07" aria-pressed="false" aria-controls="voigt-dress-detail" data-motion="santa" style="--dress-color:#8e2235"><small>DEC 7</small><span aria-hidden="true">🎅</span><strong>Santa Claus Is Coming!</strong></button><button type="button" data-dress="2026-12-08" aria-pressed="false" aria-controls="voigt-dress-detail" data-motion="star" style="--dress-color:#286747"><small>DEC 8</small><span aria-hidden="true">⭐</span><strong>Tree Topper Tuesday</strong></button><button type="button" data-dress="2026-12-09" aria-pressed="false" aria-controls="voigt-dress-detail" data-motion="elf" style="--dress-color:#8e2235"><small>DEC 9</small><span aria-hidden="true">🧝</span><strong>Elf Yourself!</strong></button><button type="button" data-dress="2026-12-10" aria-pressed="false" aria-controls="voigt-dress-detail" data-motion="color" style="--dress-color:#32789b"><small>DEC 10</small><span aria-hidden="true">🎨</span><strong>Holiday Color Craze</strong></button><button type="button" data-dress="2026-12-11" aria-pressed="false" aria-controls="voigt-dress-detail" data-motion="deer" style="--dress-color:#986020"><small>DEC 11</small><span aria-hidden="true">🦌</span><strong>Oh Deer!</strong></button><button type="button" data-dress="2026-12-14" aria-pressed="false" aria-controls="voigt-dress-detail" data-motion="light" style="--dress-color:#286747"><small>DEC 14</small><span aria-hidden="true">💡</span><strong>Merry &amp; Bright</strong></button><button type="button" data-dress="2026-12-15" aria-pressed="false" aria-controls="voigt-dress-detail" data-motion="cookie" style="--dress-color:#986020"><small>DEC 15</small><span aria-hidden="true">🍪</span><strong>Gingerbread Adventures</strong></button><button type="button" data-dress="2026-12-16" aria-pressed="false" aria-controls="voigt-dress-detail" data-motion="moon" style="--dress-color:#32789b"><small>DEC 16</small><span aria-hidden="true">🌙</span><strong>Cozy Christmas PJ Day</strong></button><button type="button" data-dress="2026-12-17" aria-pressed="false" aria-controls="voigt-dress-detail" data-motion="scarf" style="--dress-color:#8e2235"><small>DEC 17</small><span aria-hidden="true">🧣</span><strong>Festive Fashion Finale</strong></button><button type="button" data-dress="2026-12-18" aria-pressed="false" aria-controls="voigt-dress-detail" data-motion="pot" style="--dress-color:#286747"><small>DEC 18</small><span aria-hidden="true">🥣</span><strong>Merry Dipmas!</strong></button></div><div id="voigt-dress-detail" class="voigt-dress-detail" aria-live="polite"></div></section><div class="ed-agenda"><div class="ed-section-heading"><h3 id="ed-agenda-title">This month</h3><button id="ed-clear" type="button">View full month</button></div><div id="ed-agenda-list"></div></div></div><p class="ed-footnote">Event details are supplied by the school calendar feed. The district website remains authoritative for changes. Downloaded calendar files are generated in your browser from the displayed event details.</p><a href="https://voigt.roundrockisd.org/events?view=list-month" target="_blank" rel="noopener">Official Voigt calendar ↗</a></div></section>');
const dressDays=[["2026-11-30","Rockin Sockin Monday","Wear holiday socks or festive shoes!","🧦",""],["2026-12-01","National Grinch Day","Wear a Grinch or green shirt.","💚",""],["2026-12-03","Candy Cane Day!","Wear red and white! Enjoy a candy cane treat!","🍬","1st Day of Christmas"],["2026-12-04","Flannel Friday!","Wear your favorite flannel shirt or outfit.","🧥","2nd Day of Christmas"],["2026-12-07","Santa Claus is comin to town!","Wear a Santa shirt or hat.","🎅","3rd Day of Christmas"],["2026-12-08","Tree Topper Tuesday!","Dig out your favorite hat, headband, or tree topper to wear.","⭐","4th Day of Christmas"],["2026-12-09","Elf Yourself!","Dress up as Santa’s little helper.","🧝","5th Day of Christmas"],["2026-12-10","Holiday spirit","Get into the holiday spirit by wearing red, green, or blue!","🎨","6th Day of Christmas"],["2026-12-11","Oh Deer!","Winter Break is almost here! Wear a reindeer shirt or headwear! Hot cocoa bar in the lounge!","🦌","7th Day of Christmas"],["2026-12-14","Light up the Holidays!","Wear anything with lights or bright colors.","💡","8th Day of Christmas"],["2026-12-15","Running towards a fun Holiday Break!","Wear a brown, gingerbread man shirt or headwear.","🍪","9th Day of Christmas"],["2026-12-16","PJ Day!","Wear your favorite holiday pajamas. Enjoy a popcorn bar!","🌙","10th Day of Christmas"],["2026-12-17","Holiday shirt or sweater","Wear your favorite holiday shirt or sweater! Plus our annual Pancake Breakfast.","🧣","11th Day of Christmas"],["2026-12-18","Merry Dipmas","Staff Potluck and activities!","🥣","12th Day of Christmas"]];let dressSelected=dressDays.find(d=>d[0]>=schoolDate.format(new Date()))?.[0]||dressDays[0][0];const dressEditorial={"2026-12-07":["Santa Claus Is Coming!","Santa Claus is coming to town, Vikings! Bring a little North Pole magic to school.","Wear a Santa shirt or hat.","","santa"],"2026-12-08":["Tree Topper Tuesday","Let your holiday style shine from head to toe!","Dig out your favorite hat, headband, or tree topper to wear.","","star"],"2026-12-09":["Elf Yourself!","Calling all Santa’s little helpers! It’s time to bring some elf-tastic energy to Voigt.","Dress up as Santa’s little helper.","","elf"],"2026-12-10":["Holiday Color Craze","Let’s turn Voigt into a colorful holiday wonderland!","Wear red, green, or blue.","","color"],"2026-12-11":["Oh Deer!","Oh deer! Winter Break is almost here. Let your reindeer spirit shine!","Wear a reindeer shirt or headwear.","Hot cocoa bar in the lounge!","deer"],"2026-12-14":["Merry & Bright","It’s your time to sparkle, Vikings! Let’s brighten up the school.","Wear anything with lights or bright colors.","","light"],"2026-12-15":["Gingerbread Adventures","Run, run, as fast as you can! A fun holiday break is just around the corner.","Wear a brown or gingerbread man shirt or headwear.","","cookie"],"2026-12-16":["Cozy Christmas PJ Day","Who says holiday mornings have to end at home? Bring those cozy Christmas vibes to school!","Wear your favorite holiday pajamas.","Enjoy a popcorn bar!","moon"],"2026-12-17":["Festive Fashion Finale","From merry patterns to festive favorites, let’s celebrate the season in style!","Wear your favorite holiday shirt or sweater.","Annual Pancake Breakfast!","scarf"],"2026-12-18":["Merry Dipmas!","A delicious holiday celebration for our incredible Voigt staff!","Staff potluck and activities.","Staff activity — not a student dress-up day.","pot"]};function renderDress(){const d=dressDays.find(row=>row[0]===dressSelected);if(!d)return;const copy=dressEditorial[d[0]],title=copy?copy[0]:d[1],intro=copy?copy[1]:'',instruction=copy?copy[2]:d[2],extra=copy?copy[3]:'',motion=copy?copy[4]:'star';document.querySelectorAll('[data-dress]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dress===dressSelected)));const panel=document.getElementById('voigt-dress-detail');panel.innerHTML='<div class="dress-detail-icon" data-motion="'+esc(motion)+'" aria-hidden="true">'+esc(d[3])+'</div><div class="dress-detail-copy"><small>'+esc(dateLabel(d[0]))+(d[4]?' · '+esc(d[4]):'')+'</small><h4>'+esc(title)+'</h4>'+(intro?'<p class="dress-intro">'+esc(intro)+'</p>':'')+'<p class="dress-instruction"><strong>'+esc(instruction)+'</strong></p>'+(extra?'<p class="dress-extra">'+esc(extra)+'</p>':'')+'<span class="dress-source">Source: December 2026 Voigt student and staff dress-up flyer'+(d[0]==='2026-12-18'?' · Staff activity':'')+'</span></div>';}
let events=[],selected=null,month=new Date(),failed=false;month=new Date(month.getFullYear(),month.getMonth(),1);
const ymd=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
selected=schoolDate.format(new Date());const initialDay=new URLSearchParams(location.search).get('date');if(initialDay&&/^\d{4}-\d{2}-\d{2}$/.test(initialDay)&&!Number.isNaN(new Date(initialDay+'T12:00:00').getTime()))selected=initialDay;month=new Date(Number(selected.slice(0,4)),Number(selected.slice(5,7))-1,1);
const enabled=()=>new Set([...document.querySelectorAll('.ed-filters input:checked')].map(x=>x.value));
const filtered=()=>events.filter(x=>enabled().has(x.type||'School event'));
const ics=e=>{const dt=v=>new Date(v).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const date=e.date.replace(/-/g,'');const start=e.allDay?'DTSTART;VALUE=DATE:'+date:'DTSTART:'+dt(e.start||e.date+'T12:00:00-05:00');const end=e.allDay?'DTEND;VALUE=DATE:'+(e.end||ymd(new Date(new Date(e.date+'T12:00:00').getTime()+86400000))).slice(0,10).replace(/-/g,''):'DTEND:'+dt(e.end||new Date(new Date(e.start||e.date+'T12:00:00-05:00').getTime()+3600000));const clean=s=>String(s||'').replace(/[\r\n]/g,' ').replace(/[,;]/g,' ');return 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Xenia Voigt PTA//EN\r\nBEGIN:VEVENT\r\nUID:'+encodeURIComponent(e.id||e.title+'-'+e.date)+'@xeniavoigtpta.org\r\nDTSTAMP:'+dt(new Date())+'\r\n'+start+'\r\n'+end+'\r\nSUMMARY:'+clean(e.title)+'\r\nDESCRIPTION:Check official school calendar for updates\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';};
const download=e=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([ics(e)],{type:'text/calendar'}));a.href=u;a.download='voigt-event-'+e.date+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
function card(e){
  const past=lastDay(e)<schoolDate.format(new Date());
  const recap=e.id==='voigt-pta-boosterthon-fun-run-2026';
  const fair=e.id==='voigt-december-2026-12-07';
  const details=recap?'':e.details||e.description||'';
  const time=past&&e.time==='Time to be announced'?'':e.time;
  const action=past?(recap?'<a href="/fun-run">Read the Fun Run recap →</a>':''):'<button type="button" data-download="'+esc(e.id||e.title+'|'+e.date)+'">Add to calendar ↓</button>';
  return '<article class="ed-event"><span class="ed-tag">'+esc(past?'Completed':e.type||'School event')+'</span><h4>'+esc(e.title)+'</h4><strong>'+esc(eventLabel(e))+'</strong>'+
    (time&&!fair?'<p>'+esc(time)+'</p>':'')+(e.location?'<p>'+esc(e.location)+'</p>':'')+
    (details?'<p>'+esc(details)+'</p>':'')+(fair?bookFairFlyer():'')+
    (e.sourceUrl&&!recap?'<p><a href="'+esc(e.sourceUrl)+'">Event source ↗</a></p>':'')+action+'</article>';
}
function monthAgenda(list){
  const today=schoolDate.format(new Date());
  const current=list.filter(e=>lastDay(e)>=today);
  const past=list.filter(e=>lastDay(e)<today);
  const archive=past.length?'<details class="ed-past-events"><summary>Past events ('+past.length+')</summary>'+past.map(card).join('')+'</details>':'';
  return current.map(card).join('')+archive;
}
function render(){const f=filtered(),y=month.getFullYear(),m=month.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();document.getElementById('ed-month').textContent=month.toLocaleDateString('en-US',{month:'long',year:'numeric'});let html='';for(let i=0;i<first;i++)html+='<span class="ed-empty"></span>';for(let d=1;d<=days;d++){let date=ymd(new Date(y,m,d)),matches=f.filter(e=>covers(e,date)),n=matches.length,types=[...new Set(matches.map(e=>e.type||'School event'))];html+='<button class="'+(selected===date?'ed-selected ':'')+(n?'ed-has-event':'')+'" data-day="'+date+'" aria-label="'+date+', '+n+' events"><b>'+d+'</b>'+(n?'<span class="voigt-dots">'+types.map(t=>'<i class="dot-'+(t==='PTA event'?'pta':t==='District event'?'district':'school')+'"></i>').join('')+'</span>':'')+'</button>';}document.getElementById('ed-days').innerHTML=html;const monthList=f.filter(e=>e.date<=ymd(new Date(y,m+1,0))&&lastDay(e)>=ymd(month)),list=selected?monthList.filter(e=>covers(e,selected)):monthList;document.getElementById('ed-agenda-title').textContent=selected?new Date(selected+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}):'This month · '+monthList.length+' events';document.getElementById('ed-agenda-list').innerHTML=(selected?list.map(card).join(''):monthAgenda(list))||'<p>No published events for this selection.</p>';}
if(location.hash==='#dress-up'){requestAnimationFrame(()=>document.getElementById('dress-up').scrollIntoView({block:'start'}));}document.getElementById('ed-prev').onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1);selected=null;render();};document.getElementById('ed-next').onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);selected=null;render();};document.getElementById('ed-today').onclick=()=>{month=new Date();month=new Date(month.getFullYear(),month.getMonth(),1);selected=schoolDate.format(new Date());render();displayMeals(selected,'ed-calendar-meals');};document.getElementById('ed-clear').onclick=()=>{selected=null;render();};document.querySelectorAll('.ed-filters input').forEach(el=>el.onchange=render);main.addEventListener('click',e=>{let dress=e.target.closest('[data-dress]');if(dress){dressSelected=dress.dataset.dress;renderDress();return;}let day=e.target.closest('[data-day]');if(day){selected=day.dataset.day;month=new Date(Number(selected.slice(0,4)),Number(selected.slice(5,7))-1,1);render();if(selected)displayMeals(selected,'ed-calendar-meals');else document.getElementById('ed-calendar-meals').innerHTML='';}let dl=e.target.closest('[data-download]');if(dl){let event=events.find(x=>(x.id||x.title+'|'+x.date)===dl.dataset.download);if(event)download(event);}});
renderDress();render();displayMeals(selected,'ed-calendar-meals');fetch('/api/school-calendar',{headers:{accept:'application/json'}}).then(r=>{if(!r.ok)throw Error('Feed unavailable');return r.json()}).then(j=>{if(!Array.isArray(j.events))throw Error('Invalid feed');events=j.events.map((x,i)=>({...x,id:x.id||'voigt-'+i,type:x.type||'School event'}));document.getElementById('ed-calendar-state').textContent='Showing '+events.length+' school, district and PTA calendar entries. District source: '+(j.sourceStatus?.district||'status unknown')+'.';render();}).catch(()=>{failed=true;document.getElementById('ed-calendar-state').textContent='Live event feed is unavailable. Please use the official school calendar; no unverified dates have been inserted.';render();});
}
async function loadUpcoming(){const el=document.getElementById('ed-home-upcoming');if(!el)return;try{const r=await fetch('/api/school-calendar');if(!r.ok)throw Error();const j=await r.json(),today=schoolDate.format(new Date()),items=(j.events||[]).filter(x=>lastDay(x)>=today).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);el.innerHTML=items.length?items.map(x=>{const d=new Date(x.date+'T12:00:00Z');return '<a class="voigt-event" href="/events?date='+encodeURIComponent(x.date)+'"><span class="voigt-date"><small>'+esc(d.toLocaleDateString('en-US',{month:'short',timeZone:'UTC'}))+'</small><strong>'+d.getUTCDate()+'</strong></span><span class="voigt-event-copy">'+esc(x.title)+'<small>'+esc(eventLabel(x))+' · '+esc(x.type||'School event')+'</small></span><span class="voigt-event-arrow" aria-hidden="true">›</span></a>';}).join(''):'<p>No upcoming dates currently published in the feed. <a href="/events">View the calendar</a>.</p>';}catch(e){el.innerHTML='<p>Current event listings are temporarily unavailable. <a href="https://voigt.roundrockisd.org/events?view=list-month">See the official school calendar ↗</a>.</p>';}}

function funRunPage(){
main.innerHTML=wrap('<section class="ed-hero" style="background:linear-gradient(125deg,#921c31,#5c1121);color:white"><div class="container"><div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 0 20px"><a href="https://cidercade.com/austin/" target="_blank" rel="noopener noreferrer" aria-label="Visit Cidercade Austin" style="display:inline-flex;align-items:center;justify-content:center;background:#fff;border-radius:8px;padding:7px 12px;flex:0 0 auto"><img src="/assets/partners/cidercade.svg?v=3" alt="Cidercade logo" style="display:block;width:142px;max-width:36vw;height:auto;max-height:48px;object-fit:contain"></a><div style="max-width:540px"><p style="margin:0 0 4px;color:#ffe0b0;font-size:.76rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase">Fun Run Community Sponsor</p><p style="margin:0;color:#fff;font-size:.96rem;line-height:1.5">A special thank-you to Cidercade Austin for supporting our Viking Fun Run and helping us celebrate our students and school community. <a href="https://cidercade.com/austin/" target="_blank" rel="noopener noreferrer" style="color:#ffe0b0;text-decoration:underline;font-weight:700">Visit Cidercade Austin ↗</a></p></div></div><p class="ed-kicker" style="color:#ffe0b0">XENIA VOIGT PTA · COMPLETED EVENT</p><h1 style="color:white">Winter Wonderland Viking Fun Run</h1><p class="ed-lede" style="color:white">Friday, December 4, 2026 · Xenia Voigt Arts Integration Academy</p><p style="color:white;max-width:760px;font-size:1.1rem;line-height:1.7">Thank you to our Vikings, families, teachers, staff, volunteers and community partners for making our Winter Wonderland Fun Run a celebration of movement, school spirit and community support.</p></div></section><section class="ed-section"><div class="container" style="max-width:1100px"><p class="ed-kicker">CELEBRATING OUR COMMUNITY</p><h2>Every Viking made a difference.</h2><div class="ed-three">'+panel('Our students','Thank you for bringing your energy, enthusiasm and Viking spirit to the track.')+panel('Our families and school team','Thank you for cheering, encouraging students and helping make the day possible.')+panel('Our sponsors and volunteers','Your generosity and time helped create a memorable experience for our school community.')+'</div><div class="ed-alert" style="margin-top:30px"><h2>Fundraising and results</h2><p>The run-day event is complete. The previously announced fundraising window runs through December 7. Final fundraising totals and prize results will be shared after confirmation.</p><a href="/contact">Contact the PTA with questions</a></div></div></section><section class="ed-section ed-tint"><div class="container"><h2>Event memories</h2><p>Approved event photos can be added here as they become available.</p><a href="/events">Explore other PTA events →</a></div></section><p class="container" style="padding-bottom:30px"><a href="/">← Back to the PTA homepage</a></p>');
}

function recognition(){
const isSponsor=path==='/sponsors';
const groups=isSponsor?[
['Confirmed festival sponsors',[['Smile / Shine Pediatric Dental','Festival sponsor · financial contribution recorded in PTA planning'],['Mathnasium','Festival sponsor · financial contribution recorded in PTA planning'],['Five Points','Confirmed festival sponsor; contribution details not published']]],
['In-kind and auction donors',[['A+ Federal Credit Union','Teacher-trunk candy donation'],['Texas Stars','Silent auction prize donor'],['Monster Mini Golf','Silent auction prize donor'],['Board & Brush','Silent auction prize donor · $50 item'],["Amy’s Ice Cream",'Silent auction prize donor'],['Austin Zoo','Silent auction prize donor'],['Austin Aquarium','Silent auction prize donor'],['Cookies & Crumbles','Silent auction prize donor'],['Toybrary Austin','Family-experience donation'],['Austin Creative Reuse','Activity materials contribution']]]
]:[['Community collaborators',[['Boys & Girls Club','Sensory-friendly support and community collaboration'],['Austin Creative Reuse','Creative activity materials and community collaboration'],['PHP Agency','Community event participation; not counted as paid sponsorship']]]];
main.innerHTML=wrap(hero(isSponsor?'SPONSORS AND DONORS':'COMMUNITY PARTNERS',isSponsor?'The people behind the possibilities.':'Stronger together, every day.','Recognizing verified contributions to our 2026 community experiences without confusing financial sponsorship, in-kind donations, event vendors and collaboration.')+'<section class="ed-section"><div class="container">'+groups.map(([heading,items])=>'<h2>'+esc(heading)+'</h2><div class="ed-resource-grid">'+items.map(([name,detail])=>'<article class="ed-panel ed-recognition"><span class="ed-tag">2026 · HISTORICAL</span><h3>'+esc(name)+'</h3><p>'+esc(detail)+'</p></article>').join('')+'</div>').join('')+'<div class="ed-alert" style="margin-top:35px"><strong>Recognition accuracy matters.</strong><p>Official brand artwork is displayed only when an approved asset is available. These name-only acknowledgments are intentional, not fabricated logos. Contribution amounts are omitted unless supported by records.</p><a href="/contact">Ask about becoming a partner ↗</a></div></div></section>');
}

const routes={'/sponsors':vendor,'/community-partners':vendor,'/our-community':vendor,'/':home,'/fun-run':funRunPage,'/about':about,'/join':join,'/events':calendar,'/resources':resourcesPage,'/contact':contact,'/fundraising':fundraising,'/donate':fundraising,'/vendors':vendor,'/fall-festival':archive,'/trunk-or-treat':archive,'/trunk-host':archive,'/trunk-host.html':archive,'/viking-quest':archive};
if(path==='/vendors'){location.replace('/our-community');}else if(path==='/fall-festival'||path==='/viking-quest'){location.replace('/events#pta-photo-memories');}else if(routes[path])routes[path]();
})();