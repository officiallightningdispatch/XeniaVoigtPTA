(()=>{
  const p=(location.pathname.replace(/\/index\.html$/,'').replace(/\/$/,'')||'/');
  if(p!=='/admin')return;
  const main=document.querySelector('main#main'); if(!main)return;
  document.querySelector('.modern-newsletter')?.remove();
  const sessionName='voigt-pta-board-session';
  const DRIVE_SHEET='https://docs.google.com/spreadsheets/d/18svZh4ynkP8a9A-98Zsir4l4wipvoCPuOZXyWiSSPzw/edit';
  const DRIVE={
    command:'https://docs.google.com/spreadsheets/d/18AZisrkN6lm9IP0npjKgPvoQ1ucLxbWN/edit',
    tracker:'https://docs.google.com/spreadsheets/d/18AZisrkN6lm9IP0npjKgPvoQ1ucLxbWN/edit',
    status:'https://drive.google.com/file/d/1jeHA5_AKHSPfjrnx3Ds1tIgf9U4rVA9x/view',
    plan:'https://drive.google.com/file/d/1izUZKULuLH-rxp04LEKHgNHyRLY7_QLj/view',
    volunteers:'https://drive.google.com/file/d/1K6vMrMJ_9IRL6XjDvmLulHZ1ntiGOHDQ/view',
    trunkRules:'https://docs.google.com/document/d/1EEM-X1XOgMZK8uHs2tb5YzgjwBK5agHWHTfiX-akvfk/edit',
    historicalDonors:'https://docs.google.com/spreadsheets/d/1Ep8vWkCpkeHNgy4De1LrXRBVC_cdsLgyHdKMNPkcVxc/edit',
    budget:DRIVE_SHEET+'#gid=460085062',
    sponsors:DRIVE_SHEET+'#gid=0',
    comms:DRIVE_SHEET+'#gid=1859064086',
    events:DRIVE_SHEET+'#gid=82236447',
    dates:DRIVE_SHEET+'#gid=1996290705',
    contacts:DRIVE_SHEET+'#gid=146789737',
    members:DRIVE_SHEET+'#gid=154569262',
    inventory:DRIVE_SHEET+'#gid=368953264',
    trunkSheet:DRIVE_SHEET+'#gid=1047695151'
  };
  const finance={annualBudget:'$9,917.48',bankBalance:'$3,494.20',income:'$9,973.00',netIncome:'$55.52',festivalBudget:'$300',festivalActual:'$0'};
  const roleData={
    'President':{
      headline:'Executive command center',
      intro:'Board visibility, approvals, priorities, finances, and cross-team accountability in one place.',
      tasks:['Review open board decisions and contracts','Confirm owners and deadlines for priority work','Monitor budget, bank position, and event commitments','Keep board members aligned on unresolved items'],
      links:[['PTA master workbook',DRIVE_SHEET,'Members, contacts, calendar, budget, sponsors, communications and reminders'],['2026 Festival archive',DRIVE.command,'Historical event records and closeout'],['Budget',DRIVE.budget,'Annual budget and actuals'],['Important dates',DRIVE.dates,'PTA deadlines and reminders']]
    },
    'Vice President':{
      headline:'Operations & board support',
      intro:'A cross-functional view for keeping projects moving and stepping into gaps across the board.',
      tasks:['Track cross-board action items','Back up president on approvals and follow-through','Watch event, volunteer and sponsor bottlenecks','Coordinate owners when work crosses roles'],
      links:[['PTA master workbook',DRIVE_SHEET,'Core operating workbook'],['Important dates',DRIVE.dates,'School-year deadlines'],['Contacts',DRIVE.contacts,'PTA and community contacts'],['Events calendar',DRIVE.events,'School-year PTA events']]
    },
    'Communications Chair & Secretary':{
      headline:'Communications & records studio',
      intro:'Messaging, newsletters, meeting records, reminders, and board communications organized around the official PTA files.',
      tasks:['Prepare current newsletters and December school-year updates','Coordinate Fun Run appreciation and approved results announcements','Maintain meeting agenda, notes and follow-up records','Keep families informed across approved channels'],
      links:[['Communications plan',DRIVE.comms,'Newsletter and channel checklist'],['Events calendar',DRIVE.events,'Dates that drive messaging'],['PTA contacts',DRIVE.contacts,'Contact reference'],['PTA master workbook',DRIVE_SHEET,'Source workbook']]
    },
    'Treasurer':{
      headline:'Finance & controls center',
      intro:'Budget, actuals, bank position, sponsorship activity, and event spend controls at a glance.',
      tasks:['Reconcile actual expenses and income','Reconcile completed event income, expenses and outstanding obligations','Review sponsor/donor activity for financial follow-up','Flag any contract or reimbursement that needs board approval'],
      links:[['Budget',DRIVE.budget,'Annual budget, bank balance and actuals'],['Sponsor list',DRIVE.sponsors,'Current and previous funders'],['Historical donor requests',DRIVE.historicalDonors,'Prior-year donor reference'],['PTA master workbook',DRIVE_SHEET,'School-year financial reference']]
    },
    'Vice President of Community Engagement & Special Events':{
      headline:'Community engagement & events command center',
      intro:'Your event, partner, vendor, volunteer, donor, logistics and follow-up workspace.',
      tasks:['Coordinate Fun Run prize distribution and sponsor appreciation','Confirm outstanding donations and hand off reconciliation to the treasurer','Coordinate December 16 teacher appreciation coffee cart with the board','Maintain community partner and volunteer relationships','Develop future event proposals for board review'],
      links:[['PTA master workbook',DRIVE_SHEET,'Current school-year operations'],['Events calendar',DRIVE.events,'Upcoming activities'],['Sponsor list',DRIVE.sponsors,'Partner outreach and follow-up'],['Contacts',DRIVE.contacts,'Community and volunteer contacts']]
    }
  };

  const style=document.createElement('style');style.textContent='@media(max-width:640px){.admin-shell .admin-section-title{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:4px!important}.admin-shell .admin-section-title h2,.admin-shell .admin-section-title p{margin:0!important}.admin-shell .admin-card,.admin-shell .admin-finance-card{padding:16px!important}.admin-shell .admin-resource-link{padding:14px!important}.admin-shell .admin-role-item{padding:12px!important}.admin-shell .admin-finance-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}.admin-shell .admin-finance-card strong{font-size:clamp(18px,5vw,26px)!important;overflow-wrap:anywhere}}';document.head.append(style);
  function esc(s){return String(s??'').replace(/[&<>'\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','\"':'&quot;'}[c]));}
  function humanKey(k){return String(k||'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]+/g,' ').replace(/\b\w/g,m=>m.toUpperCase());}
  function showValue(v){
    if(v===true)return 'Yes'; if(v===false)return 'No'; if(v===null||v===undefined||v==='')return '—';
    if(Array.isArray(v))return v.filter(Boolean).join(', ')||'—';
    if(typeof v==='object')return Object.entries(v).map(([k,val])=>`${humanKey(k)}: ${showValue(val)}`).join(' · ');
    return String(v);
  }
  function payloadFields(payload){
    const skip=new Set(['rulesAccepted']);
    return Object.entries(payload||{}).filter(([k,v])=>!skip.has(k)&&v!==''&&v!==null&&v!==undefined).map(([k,v])=>`<div class="admin-field"><span class="field-label">${esc(humanKey(k))}</span><span class="field-value">${esc(showValue(v))}</span></div>`).join('')||'<div class="admin-empty">No additional details were submitted.</div>';
  }
  function resourceLink(title,url,desc){return `<a class="admin-resource-link" href="${url}" target="_blank" rel="noopener"><span>${esc(title)}<small>${esc(desc)}</small></span><span>↗</span></a>`;}

  function loginScreen(message=''){
    main.innerHTML=`<section class="admin-shell"><div class="container admin-login"><div class="admin-login-card"><span class="mini-label">PTA BOARD ACCESS</span><h1>Board workspace</h1><p>Use your board username (nikki, john, veronica, or rudy) or the email address on file. To reset your password, enter your username and choose the reset link button.</p><form id="adminLogin"><label>Board username or email<input id="adminUsername" type="text" autocomplete="username" autocapitalize="none" placeholder="nikki or your board email" required></label><label>Password<input id="adminPassword" type="password" autocomplete="current-password" required></label><button class="btn primary" type="submit">Sign in</button></form><div id="adminStatus" class="newsletter-status">${esc(message)}</div></div></div></section>`;
    const form=document.getElementById('adminLogin'),status=document.getElementById('adminStatus');
    form.addEventListener('submit',async e=>{
      e.preventDefault(); status.textContent='Signing in…';
      try{
        const r=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'login',username:document.getElementById('adminUsername').value.trim(),password:document.getElementById('adminPassword').value})});
        const j=await r.json().catch(()=>({})); if(!r.ok) throw new Error(j.error||'Could not sign in.');
        sessionStorage.setItem(sessionName,j.session);
        if(j.mustChangePassword)return passwordChangeScreen(j.session,j.member);
        load(j.session);
      }catch(err){status.textContent=err.message;}
    });
  }
  function passwordChangeScreen(session,member={}){
    main.innerHTML=`<section class="admin-shell"><div class="container admin-login"><div class="admin-login-card"><span class="mini-label">FIRST SIGN-IN</span><h1>Create your private password</h1><p>Welcome, ${esc(member.firstName||'Board Member')}. Choose a new password before entering the board workspace.</p><form id="passwordChange"><label>New password<input id="newPassword" type="password" autocomplete="new-password" minlength="10" required></label><label>Confirm new password<input id="confirmPassword" type="password" autocomplete="new-password" minlength="10" required></label><button class="btn primary" type="submit">Save password</button></form><div id="changeStatus" class="newsletter-status"></div></div></div></section>`;
    const form=document.getElementById('passwordChange'),status=document.getElementById('changeStatus');
    form.addEventListener('submit',async e=>{
      e.preventDefault(); const a=document.getElementById('newPassword').value,b=document.getElementById('confirmPassword').value;
      if(a!==b){status.textContent='Passwords do not match.';return;}
      try{
        status.textContent='Saving…';
        const r=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json','x-admin-session':session},body:JSON.stringify({action:'change-password',newPassword:a})});
        const j=await r.json().catch(()=>({})); if(!r.ok)throw new Error(j.error||'Could not change password.');
        sessionStorage.setItem(sessionName,j.session); load(j.session);
      }catch(err){status.textContent=err.message;}
    });
  }
  async function load(session){
    main.innerHTML=`<section class="admin-shell"><div class="container admin-login"><div class="admin-login-card"><p>Loading your workspace…</p></div></div></section>`;
    const r=await fetch('/api/admin',{headers:{'x-admin-session':session},cache:'no-store'}); const j=await r.json().catch(()=>({}));
    if(r.status===403&&j.mustChangePassword)return passwordChangeScreen(session,j.member||{});
    if(!r.ok){sessionStorage.removeItem(sessionName);return loginScreen(j.error||'Please sign in again.');}
    render(j,session);
    loadNextEvent();
  }
  async function loadNextEvent(){
    const el=document.getElementById('nextPtaEvent');if(!el)return;
    try{const r=await fetch('/api/school-calendar');if(!r.ok)throw Error();const j=await r.json();const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const e=(j.events||[]).filter(x=>x.type==='PTA event'&&x.date>=today).sort((a,b)=>a.date.localeCompare(b.date))[0];if(!e){el.innerHTML='<h2>Next PTA event</h2><p>No upcoming PTA event is currently listed. Confirm the next date with the board.</p>';return;}const date=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(e.date+'T12:00:00Z'));const tasks=/coffee cart/i.test(e.title)?['Confirm refreshments, supplies and budget','Coordinate volunteers, setup and staff communications','Confirm partner support if needed']:['Confirm event scope, owners and budget','Coordinate volunteers, supplies and communications','Review partner support and outstanding decisions'];el.innerHTML='<span class="mini-label">NEXT PTA EVENT</span><h2>'+esc(e.title)+'</h2><p>'+esc(date)+' · '+esc(e.time||'Time to be confirmed')+'</p><div class="admin-role-list">'+tasks.map(t=>'<div class="admin-role-item"><span class="dot"></span><div>'+esc(t)+'</div></div>').join('')+'</div><p><a href="/events">View calendar</a></p>';}catch{el.innerHTML='<h2>Next PTA event</h2><p>Calendar temporarily unavailable. Check the official event calendar.</p><a href="/events">View calendar</a>';}
  }

  function valentineTracker(session){
    const el=document.getElementById('valentineTracker');if(!el)return;
    const states={verify:'Verify submission',submitted:'Submitted / awaiting reply',conditional:'Conditional offer',quote:'Quote requested',offered:'Offer awaiting acceptance',accepted:'Accepted / certificate pending',received:'Received',declined:'Declined',hold:'On hold',fulfilled:'Fulfilled'};
    const categories=['Auction','Refreshments','Flowers','Event services','Other'];
    const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n));
    const day=v=>v?String(v).slice(0,10):'';
    const dateLabel=v=>day(v)||'—';
    const options=(arr,value)=>arr.map(([k,t])=>'<option value="'+esc(k)+'" '+(value===k?'selected':'')+'>'+esc(t)+'</option>').join('');
    let rows=[],filter='',category='',search='';
    el.innerHTML='<div class="admin-section-title"><h2>Valentine’s Day master tracker</h2><p>February 12, 2027 · 5 PM · Board only</p></div><div class="admin-callout"><strong>Outreach paused.</strong> Collect existing donations and resolve conditions before soliciting more. Preferred certificate receipt: January 29. Estimated attendance: 300. Proposed fundraising goal: $10,000. Values below are in-kind estimates, not cash proceeds.</div><div id="valStats" class="admin-kpis" style="margin:16px 0"></div><div class="admin-card"><div style="display:flex;flex-wrap:wrap;gap:12px;align-items:end"><label style="flex:1;min-width:160px">Search<input id="valSearch" type="search" placeholder="Donor, request, notes"></label><label>Status<select id="valStatus"><option value="">All statuses</option>'+options(Object.entries(states),'')+'</select></label><label>Category<select id="valCategory"><option value="">All categories</option>'+options(categories.map(c=>[c,c]),'')+'</select></label><button type="button" class="btn primary" id="valAdd">Add record</button><button type="button" class="btn secondary" id="valReload">Refresh</button></div><p id="valMessage" role="status" aria-live="polite"></p><div id="valEditor"></div><div id="valRows"></div></div>';
    const list=el.querySelector('#valRows'),msg=el.querySelector('#valMessage'),editor=el.querySelector('#valEditor');
    const api=async(method='GET',body)=>{const r=await fetch('/api/admin',{method,cache:'no-store',headers:{'x-pta-tracker':'valentine','x-admin-session':session,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Tracker unavailable');return j;};
    function draw(){
      const received=rows.filter(r=>r.category==='Auction'&&['received','fulfilled'].includes(r.status));
      const accepted=rows.filter(r=>r.category==='Auction'&&r.status==='accepted');
      const sum=rs=>rs.reduce((a,r)=>a+Number(r.value||0),0);
      el.querySelector('#valStats').innerHTML=[[rows.length,'Total records'],[money(sum(received)),'Received auction value'],[money(sum(accepted)),'Accepted auction value pending receipt'],[rows.filter(r=>['submitted','conditional','quote','offered'].includes(r.status)).length,'Awaiting decisions / terms']].map(([v,l])=>'<div class="admin-kpi"><div class="num">'+esc(v)+'</div><div class="label">'+esc(l)+'</div></div>').join('');
      const matches=rows.filter(r=>(!filter||r.status===filter)&&(!category||r.category===category)&&[r.donor,r.request,r.notes,r.contact].join(' ').toLowerCase().includes(search));
      const priority={received:0,accepted:1,offered:2,conditional:3,quote:4,submitted:5,verify:6,hold:7,declined:8,fulfilled:9};
      matches.sort((a,b)=>(priority[a.status]??10)-(priority[b.status]??10)||a.donor.localeCompare(b.donor));
      list.innerHTML='<p>'+matches.length+' matching records</p>'+ (matches.length?matches.map(r=>'<article class="admin-entry"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><strong>'+esc(r.donor)+'</strong><div class="admin-entry-meta">'+esc(r.category)+' · '+esc(r.request)+'</div></div><span class="admin-status-pill '+(['received','accepted','fulfilled'].includes(r.status)?'good':['hold','verify','declined'].includes(r.status)?'':'warn')+'">'+esc(states[r.status]||r.status)+'</span></div><p><strong>'+ (r.value===null?'Value not verified':money(r.value))+'</strong> · Requested '+esc(dateLabel(r.requested_on))+'</p><p>'+esc(r.notes||'')+'</p><details><summary>Record details</summary><p>Contact: '+esc(r.contact||'—')+'</p><p>Follow-up: '+esc(dateLabel(r.follow_up))+' · Expiry: '+esc(dateLabel(r.expiry))+'</p><p>Certificate / reference: '+esc(r.certificate||'—')+'</p><p>Recognition / restrictions: '+esc(r.recognition||'—')+'</p><p>Source: '+esc(r.source||'—')+' · Updated by '+esc(r.updated_by||'—')+' on '+esc(dateLabel(r.updated_at))+'</p></details><button class="btn secondary" type="button" data-val-edit="'+esc(r.id)+'" style="margin-top:8px">Edit record</button></article>').join(''):'<p>No matching records.</p>');
      list.querySelectorAll('[data-val-edit]').forEach(b=>b.addEventListener('click',()=>edit(rows.find(r=>String(r.id)===b.dataset.valEdit))));
    }
    function edit(r={}){
      const fields=[['donor','Donor / organization','text'],['request','Requested / donated item','text'],['contact','Contact','text'],['value','Fair market value ($), blank if unknown','number'],['requested_on','Request date','date'],['follow_up','Follow-up date (optional)','date'],['expiry','Expiration date','date'],['certificate','Certificate / private file reference','text'],['recognition','Recognition commitments / redemption restrictions','text'],['source','Evidence / source reference','text']];
      editor.innerHTML='<form id="valForm" class="admin-card" style="margin:16px 0"><h3>'+ (r.id?'Edit record':'New record')+'</h3><p>Adding records does not send emails or accept donations.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">'+fields.map(([k,l,t])=>'<label>'+esc(l)+'<input name="'+k+'" type="'+t+'" '+(k==='donor'?'required maxlength="200"':t==='number'?'min="0" step="0.01"':'')+' value="'+esc(t==='date'?day(r[k]):r[k]??'')+'"></label>').join('')+'<label>Category<select name="category">'+options(categories.map(c=>[c,c]),r.category||'Auction')+'</select></label><label>Status<select name="status">'+options(Object.entries(states),r.status||'verify')+'</select></label></div><label>Internal notes<textarea name="notes" rows="4">'+esc(r.notes||'')+'</textarea></label><button type="submit" class="btn primary">Save record</button> <button type="button" class="btn secondary" id="valCancel">Cancel</button><p id="valFormError" role="alert"></p></form>';
      editor.querySelector('#valCancel').onclick=()=>{editor.innerHTML='';};
      editor.querySelector('form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('[type=submit]');button.disabled=true;try{const b=Object.fromEntries(new FormData(form));if(r.id){b.id=r.id;b.updated_at=r.updated_at;}await api(r.id?'PATCH':'POST',b);editor.innerHTML='';await refresh();msg.textContent='Record saved.';}catch(err){editor.querySelector('#valFormError').textContent=err.message;button.disabled=false;}};
      editor.scrollIntoView({block:'start',behavior:'smooth'});
    }
    async function refresh(){msg.textContent='Loading private tracker…';try{rows=(await api()).records||[];draw();msg.textContent='';}catch(err){msg.textContent=err.message;}}
    el.querySelector('#valSearch').oninput=e=>{search=e.target.value.trim().toLowerCase();draw();};
    el.querySelector('#valStatus').onchange=e=>{filter=e.target.value;draw();};
    el.querySelector('#valCategory').onchange=e=>{category=e.target.value;draw();};
    el.querySelector('#valAdd').onclick=()=>edit();
    el.querySelector('#valReload').onclick=refresh;
    refresh();
  }

  function render(data,session){
    const member=data.member||{};
    const role=roleData[member.role]||roleData['Vice President'];
    main.innerHTML=`<section class="admin-shell"><div class="container admin-dashboard" id="adminRoot">
      <header class="admin-suite-head"><div><span class="mini-label">VOIGT PTA BOARD SUITE</span><h1>Welcome, ${esc(member.firstName||'Board Member')}.</h1><p>${esc(member.role||'PTA Board')} · Your role-specific workspace + shared board command center.</p></div><div class="admin-suite-actions"><a class="btn secondary" href="${DRIVE_SHEET}" target="_blank" rel="noopener">Open PTA Drive hub ↗</a><button class="btn secondary" id="adminLogout" type="button">Sign out</button></div></header>
      <nav class="admin-suite-tabs"><button class="active" data-panel="overview">Overview</button><button data-panel="role">My Role</button><button data-panel="submissions">Forms & Applications</button><button data-panel="events">Events</button><button data-panel="valentine">Valentine’s Tracker</button><button data-panel="finance">Finance</button><button data-panel="communications">Communications</button><button data-panel="resources">Drive Hub</button></nav><section class="admin-panel active" id="panel-overview"><article class="admin-card" id="nextPtaEvent"><h2>Next PTA event</h2><p>Loading scheduled event…</p></article><details><summary>Operations and year-round priorities</summary>      <div class="admin-section-title"><h2>PTA operations overview</h2><p>School-year programs, family engagement, applications, partnerships and financial stewardship.</p></div>
      <div class="admin-kpis">
        <div class="admin-kpi"><div class="num">${(data.volunteers||[]).length}</div><div class="label">Volunteer applications in dashboard</div></div>
        <div class="admin-kpi"><div class="num">${(data.vendors||[]).length}</div><div class="label">Business inquiries in dashboard</div></div>
        <div class="admin-kpi"><div class="num">${(data.newsletter||[]).length}</div><div class="label">Newsletter signups in dashboard</div></div>
        <div class="admin-kpi"><div class="num">2026–27</div><div class="label">Current school year</div></div>
      </div>
      <div class="admin-section-title"><h2>Year-round priorities</h2><p>These workstreams are ongoing; completion and budget figures require verified board records.</p></div>
      <div class="admin-grid-3">
        <article class="admin-card"><h3>Family engagement</h3><p>Membership, communications, school-community programs and accessibility.</p><a href="/join">Membership page ↗</a></article>
        <article class="admin-card"><h3>Volunteer coordination</h3><p>Review new applications and coordinate school-year opportunities.</p><a href="/volunteer">Volunteer opportunities ↗</a></article>
        <article class="admin-card"><h3>Partners and funding</h3><p>Track sponsors, donors, community partners and future business interest.</p><a href="/our-community">Community recognition ↗</a></article>
      </div>
      <div class="admin-callout"><strong>Historical archive:</strong> The October Fall Festival and December 4 Fun Run have concluded. Their submissions remain accessible in the application records, but they are not active programs.</div>
</details></section>
      <section class="admin-panel" id="panel-role"><div class="admin-grid-2"><article class="admin-card accent"><span class="mini-label">YOUR WORKSPACE</span><h2>${esc(role.headline)}</h2><p>${esc(role.intro)}</p></article><article class="admin-card"><h2>What success looks like now</h2><div class="admin-role-list">${role.tasks.map(t=>`<div class="admin-role-item"><span class="dot"></span><div>${esc(t)}</div></div>`).join('')}</div></article></div><div class="admin-section-title"><h2>Role resources</h2><p>Linked directly to the PTA files in Google Drive.</p></div><div class="admin-grid-3">${role.links.map(([t,u,d])=>resourceLink(t,u,d)).join('')}</div></section>
      <section class="admin-panel" id="panel-submissions"><div class="admin-section-title"><h2>Forms & applications</h2><p>Clean, readable submissions — no raw code.</p></div><div class="admin-table-card"><div class="admin-subnav"><button class="active" data-kind="volunteers">Volunteers</button><button data-kind="vendors">Vendors</button><button data-kind="trunkHosts">Archived trunk hosts</button><button data-kind="newsletter">Newsletter</button></div><div id="submissionList"></div></div></section>
      <section class="admin-panel" id="panel-events"><div class="admin-grid-2"><article class="admin-card"><span class="mini-label">SCHOOL YEAR</span><h2>PTA programs and events</h2><p>Use the official school calendar for verified dates and the PTA master workbook for event planning and decisions.</p><a class="btn secondary" href="/events">View public calendar ↗</a></article><article class="admin-card"><h2>Past event archive</h2><p>The October Fall Festival and December 4 Fun Run are complete. Retain its records for reporting and future planning without treating old action items as open.</p><a class="btn secondary" href="${DRIVE.command}" target="_blank" rel="noopener">2026 festival archive ↗</a></article></div><details><summary>Fall Festival planning archive</summary><div class="admin-grid-3">${[['Command Center',DRIVE.command],['Master tracker',DRIVE.tracker],['Master plan',DRIVE.plan],['Volunteer plan',DRIVE.volunteers],['Trunk-or-Treat rules',DRIVE.trunkRules]].map(([t,u])=>resourceLink(t,u,'Historical event record')).join('')}</div></details><p><a href="/fun-run">December 4 Fun Run recap</a></p><div class="admin-grid-3" style="margin-top:14px">${resourceLink('School-year calendar',DRIVE.events,'PTA planning dates')}${resourceLink('PTA master workbook',DRIVE_SHEET,'Year-round operations and planning')}</div></section>
      <section class="admin-panel" id="panel-valentine"><div id="valentineTracker"></div></section>
      <section class="admin-panel" id="panel-finance"><div class="admin-section-title"><h2>Financial records</h2><p>Historical workbook snapshot; verify against the latest treasurer records before making decisions.</p></div><div class="admin-callout"><strong>Current balances and actuals:</strong> Awaiting verified treasurer records. <a href="${DRIVE.budget}" target="_blank" rel="noopener">Open budget records</a>.</div><details style="margin-top:16px"><summary>Historical workbook figures — not current balances</summary><div class="admin-finance-grid"><div class="admin-finance-card"><strong>${finance.annualBudget}</strong><span>School-year budget</span></div><div class="admin-finance-card"><strong>${finance.bankBalance}</strong><span>Historical bank balance — September 14, 2026</span></div><div class="admin-finance-card"><strong>${finance.income}</strong><span>Historical income figure</span></div><div class="admin-finance-card"><strong>${finance.netIncome}</strong><span>Historical net income figure</span></div><div class="admin-finance-card"><strong>${finance.festivalBudget}</strong><span>Historical Fall Festival allocation</span></div><div class="admin-finance-card"><strong>${finance.festivalActual}</strong><span>Historical Fall Festival PTA cash spent (reconcile)</span></div></div></details><div class="admin-callout" style="margin-top:14px"><strong>Event closeout:</strong> Confirm Fall Festival and Fun Run actuals, outstanding obligations and final proceeds with the treasurer.</div><div class="admin-grid-3" style="margin-top:14px">${resourceLink('Budget',DRIVE.budget,'Budget, actuals and notes')}${resourceLink('Sponsor list',DRIVE.sponsors,'Sponsor activity and leads')}${resourceLink('Historical donor requests',DRIVE.historicalDonors,'Previous donor reference')}</div></section>
      <section class="admin-panel" id="panel-communications"><div class="admin-grid-2"><article class="admin-card yellow"><span class="mini-label">COMMUNICATIONS PLAN</span><h2>Keep families informed before they have to ask.</h2><p>Review current communications in the Drive plan; prepare December updates and archive completed event promotions.</p></article><article class="admin-card"><h2>Communication workflow</h2><div class="admin-role-list"><div class="admin-role-item"><span class="dot"></span><div>Confirm event date / details from the calendar</div></div><div class="admin-role-item"><span class="dot"></span><div>Prepare message and flyer link</div></div><div class="admin-role-item"><span class="dot"></span><div>Track ClassDojo, printed flyers, class distribution, yard signs and Facebook</div></div><div class="admin-role-item"><span class="dot"></span><div>Archive final copy and decisions for the board</div></div></div></article></div><div class="admin-grid-3" style="margin-top:14px">${resourceLink('Communications plan',DRIVE.comms,'Newsletter and distribution checklist')}${resourceLink('Events calendar',DRIVE.events,'Dates for communications planning')}${resourceLink('Contacts',DRIVE.contacts,'PTA/community contacts')}</div></section>
      <section class="admin-panel" id="panel-resources"><div class="admin-section-title"><h2>PTA documents and archives</h2><p>Year-round governance resources first; completed event records preserved separately.</p></div><div class="admin-grid-3">${resourceLink('PTA 2026–2027 workbook',DRIVE_SHEET,'School-year operations')}${resourceLink('Budget',DRIVE.budget,'Budget and financial records')}${resourceLink('Membership records',DRIVE.members,'PTA membership')}${resourceLink('Events calendar',DRIVE.events,'Upcoming planning dates')}${resourceLink('Communications plan',DRIVE.comms,'Newsletters and family engagement')}${resourceLink('Sponsor list',DRIVE.sponsors,'Partners, sponsors and donors')}${resourceLink('Important dates',DRIVE.dates,'Board and school deadlines')}${resourceLink('Inventory',DRIVE.inventory,'PTA assets')}${resourceLink('Contacts',DRIVE.contacts,'Board and community contacts')}</div><details style="margin-top:24px"><summary><strong>Completed 2026 Fall Festival archive</strong></summary><div class="admin-grid-3">${resourceLink('Festival command center',DRIVE.command,'Historical status')}${resourceLink('Festival master tracker',DRIVE.tracker,'Historical event records')}${resourceLink('Trunk host records',DRIVE.trunkSheet,'Closed registrations')}${resourceLink('Volunteer plan',DRIVE.volunteers,'Completed event staffing')}</div></details></section>
    </div></section>`;

    const root=document.getElementById('adminRoot');
    valentineTracker(session);
    root.querySelectorAll('[data-panel]').forEach(b=>b.addEventListener('click',()=>{root.querySelectorAll('[data-panel]').forEach(x=>x.classList.remove('active'));b.classList.add('active');root.querySelectorAll('.admin-panel').forEach(x=>x.classList.remove('active'));document.getElementById('panel-'+b.dataset.panel)?.classList.add('active');}));

    const list=document.getElementById('submissionList');
    async function update(kind,id,status){const r=await fetch('/api/admin',{method:'PATCH',headers:{'Content-Type':'application/json','x-admin-session':session},body:JSON.stringify({kind,id,status})});if(!r.ok){const j=await r.json().catch(()=>({}));alert(j.error||'Could not update');}}
    function renderSubmissions(kind){
      const arr=data[kind]||[];
      if(kind==='newsletter'){
        list.innerHTML=arr.length?arr.map(x=>`<div class="admin-entry"><div class="admin-entry-head"><div><div class="admin-entry-name">${esc(x.email)}</div><div class="admin-entry-meta">Signed up ${new Date(x.created_at).toLocaleString()}</div></div><div>${esc(x.source||'Website')}</div><span class="admin-status-pill good">Subscriber</span></div></div>`).join(''):'<div class="admin-empty">No newsletter subscribers yet.</div>';
        return;
      }
      list.innerHTML=arr.length?arr.map(x=>{
        const name=kind==='vendors'?x.business_name:kind==='trunkHosts'?x.host_name:[x.first_name,x.last_name].filter(Boolean).join(' ');
        const sub=kind==='vendors'?x.contact_name:kind==='trunkHosts'?[x.host_type,x.grade_org].filter(Boolean).join(' · '):x.event||'General availability';
        const vendorStatus=kind==='vendors'?(x.status==='confirmed'?'confirmed':x.status==='declined'||x.status==='closed'?'declined':'pending'):x.status;
        const statusClass=vendorStatus==='confirmed'||x.status==='approved'?'good':vendorStatus==='pending'||x.status==='reviewing'||x.status==='contacted'?'warn':vendorStatus==='declined'||x.status==='closed'?'':'hot';
        return `<article class="admin-entry" id="entry-${kind}-${x.id}"><div class="admin-entry-head"><div><div class="admin-entry-name">${esc(name||'Submission')}</div><div class="admin-entry-meta">${esc(x.email||'')}${x.phone?' · '+esc(x.phone):''}</div></div><div class="admin-entry-meta">${esc(sub||'')}</div>${kind==='vendors'?`<span class="admin-status-pill ${statusClass}">${esc(humanKey(vendorStatus))}</span>${vendorStatus==='pending'?`<button class="btn primary" data-confirm-vendor="${x.id}" type="button">Verify &amp; Confirm Vendor</button><button data-decline-vendor="${x.id}" type="button">Decline</button>`:''}`:`<select data-status-id="${x.id}"><option value="new" ${x.status==='new'?'selected':''}>New</option><option value="reviewing" ${x.status==='reviewing'?'selected':''}>Reviewing</option><option value="approved" ${x.status==='approved'?'selected':''}>Approved</option><option value="contacted" ${x.status==='contacted'?'selected':''}>Contacted</option><option value="closed" ${x.status==='closed'?'selected':''}>Closed</option></select>`}<button data-view-id="${x.id}">View details</button></div><div class="admin-entry-details"><div class="admin-field-grid"><div class="admin-field"><span class="field-label">Submitted</span><span class="field-value">${new Date(x.created_at).toLocaleString()}</span></div><div class="admin-field"><span class="field-label">Status</span><span class="field-value"><span class="admin-status-pill ${statusClass}">${esc(humanKey(vendorStatus))}</span></span></div>${x.confirmed_at?`<div class="admin-field"><span class="field-label">Confirmed</span><span class="field-value">${new Date(x.confirmed_at).toLocaleString()}</span></div>`:''}${payloadFields(x.payload)}</div></div></article>`;
      }).join(''):'<div class="admin-empty">No submissions yet.</div>';
      list.querySelectorAll('[data-status-id]').forEach(sel=>sel.addEventListener('change',()=>{const id=Number(sel.dataset.statusId);const item=arr.find(v=>v.id===id);if(item)item.status=sel.value;update(kind,id,sel.value);}));
      list.querySelectorAll('[data-confirm-vendor]').forEach(btn=>btn.addEventListener('click',async()=>{const id=Number(btn.dataset.confirmVendor);const item=arr.find(v=>v.id===id);if(!item)return;if(!confirm(`Verify and confirm ${item.business_name}? This will immediately email the vendor from info@xeniavoigtpta.org.`))return;btn.disabled=true;btn.textContent='Confirming…';const r=await fetch('/api/admin',{method:'PATCH',headers:{'Content-Type':'application/json','x-admin-session':session},body:JSON.stringify({kind:'vendors',id,status:'confirmed'})});const j=await r.json().catch(()=>({}));if(!r.ok){alert(j.error||'Could not confirm vendor');btn.disabled=false;btn.textContent='Verify & Confirm Vendor';return;}item.status='confirmed';await load(session);}));
      list.querySelectorAll('[data-decline-vendor]').forEach(btn=>btn.addEventListener('click',async()=>{const id=Number(btn.dataset.declineVendor);const item=arr.find(v=>v.id===id);if(!item||!confirm(`Decline ${item.business_name}?`))return;await update('vendors',id,'declined');item.status='declined';renderSubmissions('vendors');}));
      list.querySelectorAll('[data-view-id]').forEach(btn=>btn.addEventListener('click',()=>document.getElementById(`entry-${kind}-${btn.dataset.viewId}`)?.classList.toggle('open')));
    }
    renderSubmissions('volunteers');
    root.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>{root.querySelectorAll('[data-kind]').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderSubmissions(b.dataset.kind);}));
    document.getElementById('adminLogout')?.addEventListener('click',async()=>{try{await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json','x-admin-session':session},body:JSON.stringify({action:'logout'})});}catch(_){}sessionStorage.removeItem(sessionName);loginScreen();});
  }
  const saved=sessionStorage.getItem(sessionName);if(saved)load(saved);else loginScreen();
})();