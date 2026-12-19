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
  const roleData={
    'President':{tasks:['Review board decisions and confirm owners and deadlines','Review current budget and obligations','Coordinate board approvals']},
    'Vice President':{tasks:['Coordinate cross-board tasks and follow-through','Support event and volunteer planning']},
    'Communications Chair & Secretary':{tasks:['Prepare family communications for upcoming events','Maintain meeting agendas, minutes and follow-ups']},
    'Treasurer':{tasks:['Maintain verified income, expense and budget records','Review donation fulfillment with the fundraising chair']},
    'Fundraising Chair':{tasks:['Track sponsorship commitments and donation receipt','Coordinate fundraising plans and sponsor recognition','Share verified proceeds and expenses with the treasurer']}
  };
  const sections=[['overview','Overview'],['valentine','Fundraising'],['events','Events'],['submissions','Applications'],['finance','Finance'],['resources','Board resources']];
  const roleLabel=member=>member.username==='brittani'?'Fundraising Chair':member.role||'Board member';
  const isFestival=x=>/fall[ -]?festival|viking[ -]?quest|trunk[ -]?or[ -]?treat|october 23,? 2026/i.test([x.event,x.payload?.event,x.payload?.eventName,x.payload?.otherEvent].join(' '));
  const isOldVendor=x=>isFestival(x)||x.payload?.futureInterestAccepted!==true;
  const isOldVolunteer=x=>isFestival(x)||/fun run|boosterthon/i.test(x.event||'')&&String(x.created_at||'').slice(0,10)<='2026-12-04';
  const boardMoney=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(Number(n)||0);
  const dateText=v=>new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(v+'T12:00:00Z'));
  function changePanel(name){document.getElementById('adminRoot')?.querySelector('[data-panel="'+name+'"]')?.click();}
  function kpi(value,label){return '<div class="admin-kpi"><div class="num">'+esc(value)+'</div><div class="label">'+esc(label)+'</div></div>';}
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
    document.body.classList.remove('board-workspace');
    main.innerHTML=`<section class="admin-shell"><div class="container admin-login"><div class="admin-login-card"><span class="mini-label">PTA BOARD ACCESS</span><h1>Board workspace</h1><p>Sign in with your board username or email address.</p><form id="adminLogin"><label>Board username or email<input id="adminUsername" type="text" autocomplete="username" autocapitalize="none" placeholder="Username or board email" required></label><label>Password<input id="adminPassword" type="password" autocomplete="current-password" required></label><button class="btn primary" type="submit">Sign in</button></form><div id="adminStatus" class="newsletter-status">${esc(message)}</div></div></div></section>`;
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
    try{
      const r=await fetch('/api/admin',{headers:{'x-admin-session':session},cache:'no-store'}); const j=await r.json().catch(()=>({}));
      if(r.status===403&&j.mustChangePassword)return passwordChangeScreen(session,j.member||{});
      if(r.status===401||r.status===403){sessionStorage.removeItem(sessionName);return loginScreen(j.error||'Please sign in again.');}
      if(!r.ok)throw Error(j.error||'Workspace unavailable.');
      render(j,session);
      loadNextEvent();
    }catch(err){
      main.innerHTML='<section class="admin-shell"><div class="container admin-login"><div class="admin-login-card"><h1>Workspace unavailable</h1><p>'+esc(err.message)+'</p><button class="btn primary" id="retryWorkspace">Try again</button></div></div></section>';
      document.getElementById('retryWorkspace').onclick=()=>load(session);
    }
  }
  async function loadNextEvent(){
    const el=document.getElementById('nextPtaEvent'),list=document.getElementById('upcomingEvents');
    if(!el||!list)return;
    try{
      const r=await fetch('/api/school-calendar',{cache:'no-store'});
      if(!r.ok)throw Error('Calendar unavailable');
      const j=await r.json();
      const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const items=(j.events||[]).filter(x=>x.type==='PTA event'&&x.date>=today).sort((a,b)=>a.date.localeCompare(b.date));
      if(!items.length){el.innerHTML='<p>No upcoming PTA event is listed.</p><a href="/events">View school calendar</a>';list.innerHTML='<p>No upcoming PTA events listed.</p>';return;}
      const e=items[0];
      const valent=/valentine/i.test(e.title);
      el.innerHTML='<div class="board-event-date">'+esc(new Intl.DateTimeFormat('en-US',{month:'short',timeZone:'UTC'}).format(new Date(e.date+'T12:00:00Z')))+'<strong>'+esc(String(Number(e.date.slice(8))))+'</strong></div><div class="board-event-content"><h2>'+esc(e.title)+'</h2><p>'+esc(dateText(e.date))+' · '+esc(e.time||'Time to be confirmed')+'</p><div class="board-inline-actions">'+(valent?'<button class="board-primary" data-open-fundraising type="button">Open fundraising tracker</button>':'<button class="board-primary" data-open-events type="button">View upcoming events</button>')+'<a href="/events">Calendar ↗</a></div></div>';
      el.querySelector('[data-open-fundraising]')?.addEventListener('click',()=>changePanel('valentine'));
      el.querySelector('[data-open-events]')?.addEventListener('click',()=>changePanel('events'));
      list.innerHTML=items.map(e=>'<article class="board-event-row"><div><h3>'+esc(e.title)+'</h3><p>'+esc(dateText(e.date))+' · '+esc(e.time||'Time to be confirmed')+'</p>'+(e.location?'<p>'+esc(e.location)+'</p>':'')+'</div>'+(/valentine/i.test(e.title)?'<button type="button" class="board-secondary" data-event-fundraising>Fundraising tracker</button>':'')+'</article>').join('');
      list.querySelectorAll('[data-event-fundraising]').forEach(x=>x.onclick=()=>changePanel('valentine'));
    }catch{el.innerHTML='<p>Calendar unavailable. <a href="/events">Open event calendar.</a></p>';list.innerHTML='<p>Calendar unavailable. Try again later.</p>';}
  }

  function valentineTracker(session){
    const el=document.getElementById('valentineTracker');if(!el)return;
    const states={verify:'Verify submission',submitted:'Submitted / awaiting reply',conditional:'Conditional offer',quote:'Quote requested',offered:'Offer awaiting acceptance',accepted:'Accepted / certificate pending',received:'Received',declined:'Declined',not_pursued:'Not pursued',hold:'Paused',fulfilled:'Fulfilled'};
    const categories=['Auction','Refreshments','Flowers','Event services','Other'];
    const activeStatuses=new Set(['submitted','conditional','quote','offered','accepted','received','fulfilled']);
    const activeOptions=Object.entries(states).filter(([status])=>activeStatuses.has(status));
    const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(n));
    const day=v=>v?String(v).slice(0,10):'';
    const dateLabel=v=>day(v)||'—';
    const options=(arr,value)=>arr.map(([k,t])=>'<option value="'+esc(k)+'" '+(value===k?'selected':'')+'>'+esc(t)+'</option>').join('');
    let rows=[],filter='',category='',search='';
    el.innerHTML='<div class="board-page-title"><div><h2>Valentine’s fundraising</h2><p>Family dance &amp; silent auction · February 12, 2027, 5 PM</p></div><button class="board-primary" id="valAdd" type="button">+ Add record</button></div><div class="board-notice"><strong>Outreach paused</strong><span>Collect existing donations and resolve conditions. Preferred certificate receipt: January 29.</span></div><div id="valStats" class="admin-kpis"></div><details class="board-fold"><summary>Planning details</summary><p>Estimated attendance: 300. Proposed fundraising goal: $10,000. Auction values shown are estimated in-kind value, not cash proceeds.</p></details><div class="board-filter-bar"><label class="board-search">Search records<input id="valSearch" type="search" placeholder="Donor, item or notes"></label><label>Status<select id="valStatus"><option value="">All active statuses</option>'+options(activeOptions,'')+'</select></label><label>Category<select id="valCategory"><option value="">All categories</option>'+options(categories.map(c=>[c,c]),'')+'</select></label><button type="button" class="board-secondary" id="valReload">Refresh</button></div><p id="valMessage" role="status" aria-live="polite"></p><div id="valEditor"></div><div id="valRows"></div>';
    const list=el.querySelector('#valRows'),msg=el.querySelector('#valMessage'),editor=el.querySelector('#valEditor'),archive=document.getElementById('valInactiveRecords');
    const api=async(method='GET',body)=>{const r=await fetch('/api/admin',{method,cache:'no-store',headers:{'x-pta-tracker':'valentine','x-admin-session':session,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Tracker unavailable');return j;};
    // The auction catalog is a second view of this same private donor tracker.
    const departments=['Kids & Gaming','Creative Experiences','Family & Arts','Parent & Wellness','Exclusive Viking Experiences','Other'];
    const committed=r=>r.category==='Auction'&&['accepted','received'].includes(r.status);
    const printable=r=>committed(r)&&r.status==='received'&&r.auction_ready===true&&Number(r.auction_lot_number)>0&&Number(r.value)>0&&Number(r.auction_opening_bid)>0&&Number(r.auction_bid_increment)>0&&String(r.auction_title||'').trim()&&String(r.auction_terms||'').trim()&&departments.includes(r.auction_department);
    const lotNo=r=>r.auction_lot_number?'Lot '+String(r.auction_lot_number).padStart(3,'0'):'Unassigned';
    const auctionHost=document.createElement('section');
    auctionHost.id='auctionWorkspace';auctionHost.hidden=true;
    const switcher=document.createElement('div');
    switcher.className='auction-switcher';switcher.setAttribute('role','group');switcher.setAttribute('aria-label','Fundraising workspace');
    switcher.innerHTML='<button type="button" data-auction-view="tracker" aria-pressed="true">Donation tracker</button><button type="button" data-auction-view="auction" aria-pressed="false">Silent auction</button>';
    el.before(switcher);el.after(auctionHost);
    switcher.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      const auction=b.dataset.auctionView==='auction';
      el.hidden=auction;auctionHost.hidden=!auction;
      switcher.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      if(auction){drawAuction();refresh();}
    });
    let auctionEdit=null,auctionMessage='';
    function drawAuction(){
      const lots=rows.filter(committed).sort((a,b)=>(Number(a.auction_lot_number)||1e6)-(Number(b.auction_lot_number)||1e6)||a.donor.localeCompare(b.donor));
      const ready=lots.filter(printable);
      const received=lots.filter(r=>r.status==='received');
      const awaiting=rows.filter(r=>r.category==='Auction'&&['submitted','conditional','quote','offered'].includes(r.status));
      const known=lots.reduce((s,r)=>s+Number(r.value||0),0);
      auctionHost.innerHTML='<div class="board-page-title"><div><h2>Silent auction</h2><p>February 12, 2027 · Private lot preparation</p></div><button type="button" class="board-secondary" id="auctionRefresh">Refresh</button></div>'+
        '<div class="auction-summary"><div><strong>'+lots.length+'</strong><span>Confirmed</span></div><div><strong>'+received.length+'</strong><span>Received</span></div><div><strong>'+ready.length+'</strong><span>Print-ready</span></div><div><strong>'+money(known)+'</strong><span>Known retail value</span></div></div>'+
        '<div class="auction-toolbar"><p>Proposed bids are editable. Receive the item and verify its terms before marking a lot ready.</p><button type="button" class="board-primary" id="auctionPrintAll" '+(!ready.length?'disabled':'')+'>Print ready bid sheets'+(ready.length?' ('+ready.length+')':'')+'</button></div>'+
        '<p id="auctionMessage" role="status" aria-live="polite">'+esc(auctionMessage)+'</p><div class="auction-lots">'+(lots.length?lots.map(r=>'<article class="auction-lot"><div class="auction-lot-top"><div><span class="auction-lot-label">'+esc(lotNo(r))+(r.auction_department?' · '+esc(r.auction_department):'')+'</span><h3>'+esc(r.auction_title||r.request)+'</h3><p>'+esc(r.donor)+'</p></div><span class="admin-status-pill '+(printable(r)?'good':r.status==='received'?'':'warn')+'">'+(printable(r)?'Print-ready':r.status==='received'?'Received · review needed':'Awaiting receipt')+'</span></div><div class="auction-values"><div><span>Retail value</span><strong>'+(r.value==null?'TBD':money(r.value))+'</strong></div><div><span>Opening bid</span><strong>'+(r.auction_opening_bid==null?'TBD':money(r.auction_opening_bid))+'</strong></div><div><span>Bid increment</span><strong>'+(r.auction_bid_increment==null?'TBD':money(r.auction_bid_increment))+'</strong></div></div><details class="board-fold"><summary>Donation details &amp; terms</summary><p>'+esc(r.auction_terms||'Bidder-facing terms not verified yet.')+'</p><p>'+esc(r.notes||'No internal notes')+'</p><p>Expiry: '+esc(dateLabel(r.expiry))+' · Certificate: '+esc(r.certificate||'Not recorded')+'</p></details><div class="auction-actions"><button type="button" class="board-text-button" data-auction-edit="'+esc(r.id)+'">Edit lot</button><button type="button" class="board-text-button" data-auction-donor="'+esc(r.id)+'">Edit donation</button>'+(printable(r)?'<button type="button" class="board-text-button" data-auction-print="'+esc(r.id)+'">Print bid sheet</button>':'')+'</div><div data-auction-editor="'+esc(r.id)+'"></div></article>').join(''):'<div class="admin-empty">No confirmed auction donations yet.</div>')+'</div>'+
        '<details class="board-fold auction-prospects"><summary>Pending auction prospects ('+awaiting.length+')</summary><p>These are not confirmed inventory and cannot print as lots.</p>'+awaiting.map(r=>'<div class="auction-prospect"><strong>'+esc(r.donor)+'</strong><span>'+esc(states[r.status]||r.status)+'</span><p>'+esc(r.request)+'</p><button class="board-text-button" type="button" data-auction-donor="'+esc(r.id)+'">View / edit donation</button></div>').join('')+'</details>';
      auctionHost.querySelector('#auctionRefresh').onclick=async()=>{auctionEdit=null;auctionMessage='';await refresh();};
      auctionHost.querySelector('#auctionPrintAll').onclick=()=>printLots(ready);
      auctionHost.querySelectorAll('[data-auction-edit]').forEach(b=>b.onclick=()=>{auctionEdit=b.dataset.auctionEdit;drawAuction();});
      auctionHost.querySelectorAll('[data-auction-donor]').forEach(b=>b.onclick=()=>{switcher.querySelector('[data-auction-view="tracker"]').click();edit(rows.find(r=>String(r.id)===b.dataset.auctionDonor));});
      auctionHost.querySelectorAll('[data-auction-print]').forEach(b=>b.onclick=()=>printLots(ready.filter(r=>String(r.id)===b.dataset.auctionPrint)));
      if(auctionEdit){const r=lots.find(r=>String(r.id)===auctionEdit);if(r)renderLotEditor(r);}
    }
    function renderLotEditor(r){
      const host=auctionHost.querySelector('[data-auction-editor="'+String(r.id)+'"]');if(!host)return;
      const next=Math.max(0,...rows.map(r=>Number(r.auction_lot_number)||0))+1;
      host.innerHTML='<form class="auction-edit"><h4>Lot details</h4><div class="auction-edit-grid"><label>Lot number<input type="number" name="auction_lot_number" min="1" max="9999" required value="'+esc(r.auction_lot_number||next)+'"></label><label>Department<select name="auction_department" required><option value="">Select department</option>'+options(departments.map(d=>[d,d]),r.auction_department)+'</select></label><label class="auction-wide">Display title<input name="auction_title" maxlength="200" required value="'+esc(r.auction_title||r.request)+'"></label><label>Opening bid ($)<input name="auction_opening_bid" type="number" min="0.01" max="9999999999.99" step="0.01" value="'+esc(r.auction_opening_bid??'')+'"></label><label>Bid increment ($)<input name="auction_bid_increment" type="number" min="0.01" max="9999999999.99" step="0.01" value="'+esc(r.auction_bid_increment??'')+'"></label><label class="auction-wide">Verified bidder-facing terms (expiry, restrictions, redemption)<textarea name="auction_terms" rows="3" maxlength="1000" placeholder="Enter only verified information; do not include internal contacts or certificate codes.">'+esc(r.auction_terms||'')+'</textarea></label></div><label class="auction-ready"><input type="checkbox" name="auction_ready" '+(printable(r)?'checked':'')+' '+(r.status!=='received'||!(Number(r.value)>0)?'disabled':'')+'> I verified receipt, value and terms; this lot is ready to print.</label><div class="auction-actions"><button type="submit" class="board-primary">Save lot</button><button type="button" class="board-secondary" data-cancel-lot>Cancel</button></div><p role="alert" data-lot-error></p></form>';
      host.querySelector('[data-cancel-lot]').onclick=()=>{auctionEdit=null;drawAuction();};
      host.querySelector('form').onsubmit=async e=>{
        e.preventDefault();const form=e.currentTarget;const button=form.querySelector('[type=submit]');button.disabled=true;
        try{const b=Object.fromEntries(new FormData(form));b.action='auction-lot';b.id=r.id;b.updated_at=r.updated_at;b.auction_ready=form.elements.auction_ready.checked;await api('PATCH',b);auctionEdit=null;auctionMessage='Lot saved.';await refresh();}
        catch(err){host.querySelector('[data-lot-error]').textContent=err.message;button.disabled=false;}
      };
      host.querySelector('input').focus({preventScroll:true});
      host.scrollIntoView({block:'nearest',behavior:'smooth'});
    }
    function printLots(lots){
      const eligible=lots.filter(printable);if(!eligible.length)return;
      document.getElementById('auctionPrintSheets')?.remove();
      const sheets=document.createElement('div');sheets.id='auctionPrintSheets';
      sheets.innerHTML=eligible.map(r=>'<article class="auction-bid-sheet"><header><p>Xenia Voigt Elementary PTA · Valentine’s Family Dance</p><p>Silent Auction · February 12, 2027</p></header><div class="auction-print-number">'+esc(lotNo(r))+'</div><h1>'+esc(r.auction_title)+'</h1><p>Donated by '+esc(r.donor)+'</p><p><strong>Retail value: '+money(r.value)+'</strong> &nbsp; | &nbsp; Opening bid: '+money(r.auction_opening_bid)+' &nbsp; | &nbsp; Minimum increment: '+money(r.auction_bid_increment)+'</p><p class="auction-print-terms">'+esc(r.auction_terms)+'</p><p>Enter your assigned bidder number and bid amount. Each new bid must exceed the previous bid by at least '+money(r.auction_bid_increment)+'.</p><table><thead><tr><th>Bidder number</th><th>Bid amount ($)</th></tr></thead><tbody>'+Array.from({length:15},()=>'<tr><td>&nbsp;</td><td>&nbsp;</td></tr>').join('')+'</tbody></table><p>Highest valid bid at closing wins, subject to the event rules.</p></article>').join('');
      document.body.append(sheets);window.print();
    }
    window.addEventListener('afterprint',()=>document.getElementById('auctionPrintSheets')?.remove());
    function draw(){
      const active=rows.filter(r=>activeStatuses.has(r.status));
      const inactive=rows.filter(r=>!activeStatuses.has(r.status));
      const received=active.filter(r=>r.category==='Auction'&&['received','fulfilled'].includes(r.status));
      const accepted=active.filter(r=>r.category==='Auction'&&r.status==='accepted');
      const sum=rs=>rs.reduce((a,r)=>a+Number(r.value||0),0);
      const waiting=active.filter(r=>['submitted','conditional','quote','offered'].includes(r.status)).length;
      const stats=[[money(sum(received)),'Received auction value'],[money(sum(accepted)),'Accepted, awaiting receipt'],[waiting,'Awaiting decisions / terms'],[active.length,'Active records']];
      el.querySelector('#valStats').innerHTML=stats.map(([v,l])=>kpi(v,l)).join('');
      const home=document.getElementById('overviewFundraisingStats');
      if(home)home.innerHTML=stats.slice(0,3).map(([v,l])=>kpi(v,l)).join('');
      const matches=active.filter(r=>(!filter||r.status===filter)&&(!category||r.category===category)&&[r.donor,r.request,r.notes,r.contact].join(' ').toLowerCase().includes(search));
      const priority={received:0,accepted:1,offered:2,conditional:3,quote:4,submitted:5,verify:6,hold:7,declined:8,fulfilled:9};
      matches.sort((a,b)=>(priority[a.status]??10)-(priority[b.status]??10)||a.donor.localeCompare(b.donor));
      list.innerHTML='<div class="board-list-caption">'+matches.length+' matching record'+(matches.length===1?'':'s')+'</div>'+ (matches.length?matches.map(r=>'<article class="board-donor"><div class="board-donor-main"><div><h3>'+esc(r.donor)+'</h3><p>'+esc(r.category)+' · '+esc(r.request)+'</p></div><div class="board-donor-right"><strong>'+ (r.value==null?'Value unknown':money(r.value))+'</strong><span class="admin-status-pill '+(['received','accepted','fulfilled'].includes(r.status)?'good':['hold','verify','declined'].includes(r.status)?'':'warn')+'">'+esc(states[r.status]||r.status)+'</span></div></div><details class="board-fold board-donor-details"><summary>Record details</summary><p>Requested: '+esc(dateLabel(r.requested_on))+'</p><p>'+esc(r.notes||'No notes')+'</p><p>Contact: '+esc(r.contact||'—')+'</p><p>Follow-up: '+esc(dateLabel(r.follow_up))+' · Expiry: '+esc(dateLabel(r.expiry))+'</p><p>Certificate / reference: '+esc(r.certificate||'—')+'</p><p>Recognition / restrictions: '+esc(r.recognition||'—')+'</p><p>Source: '+esc(r.source||'—')+' · Updated by '+esc(r.updated_by||'—')+' on '+esc(dateLabel(r.updated_at))+'</p></details><button class="board-text-button" type="button" data-val-edit="'+esc(r.id)+'">Edit record</button></article>').join(''):'<div class="admin-empty">No matching active records.</div>');
      list.querySelectorAll('[data-val-edit]').forEach(b=>b.addEventListener('click',()=>edit(rows.find(r=>String(r.id)===b.dataset.valEdit))));
      if(archive){
        archive.innerHTML=inactive.length?inactive.map(r=>'<article class="board-donor"><div class="board-donor-main"><div><h3>'+esc(r.donor)+'</h3><p>'+esc(r.request)+'</p></div><span class="admin-status-pill">'+esc(states[r.status]||r.status)+'</span></div><details class="board-fold"><summary>Record history</summary><p>'+esc(r.notes||'No notes')+'</p><p>Source: '+esc(r.source||'—')+'</p></details><button type="button" class="board-text-button" data-inactive-edit="'+esc(r.id)+'">Edit status</button></article>').join(''):'<p>No inactive records.</p>';
        archive.querySelectorAll('[data-inactive-edit]').forEach(b=>b.onclick=()=>{const r=rows.find(x=>String(x.id)===b.dataset.inactiveEdit);if(r){changePanel('valentine');switcher.querySelector('[data-auction-view="tracker"]').click();edit(r);}});
      }
    }
    function edit(r={}){
      const fields=[['donor','Donor / organization','text'],['request','Requested / donated item','text'],['contact','Contact','text'],['value','Fair market value ($), blank if unknown','number'],['requested_on','Request date','date'],['follow_up','Follow-up date (optional)','date'],['expiry','Expiration date','date'],['certificate','Certificate / private file reference','text'],['recognition','Recognition commitments / redemption restrictions','text'],['source','Evidence / source reference','text']];
      editor.innerHTML='<form id="valForm" class="admin-card" style="margin:16px 0"><h3>'+ (r.id?'Edit record':'New record')+'</h3><p>Adding records does not send emails or accept donations.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">'+fields.map(([k,l,t])=>'<label>'+esc(l)+'<input name="'+k+'" type="'+t+'" '+(k==='donor'?'required maxlength="200"':t==='number'?'min="0" step="0.01"':'')+' value="'+esc(t==='date'?day(r[k]):r[k]??'')+'"></label>').join('')+'<label>Category<select name="category">'+options(categories.map(c=>[c,c]),r.category||'Auction')+'</select></label><label>Status<select name="status">'+options(Object.entries(states),r.status||'verify')+'</select></label></div><label>Internal notes<textarea name="notes" rows="4">'+esc(r.notes||'')+'</textarea></label><button type="submit" class="btn primary">Save record</button> <button type="button" class="btn secondary" id="valCancel">Cancel</button><p id="valFormError" role="alert"></p></form>';
      editor.querySelector('#valCancel').onclick=()=>{editor.innerHTML='';};
      editor.querySelector('form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('[type=submit]');button.disabled=true;try{const b=Object.fromEntries(new FormData(form));if(r.id){b.id=r.id;b.updated_at=r.updated_at;}await api(r.id?'PATCH':'POST',b);editor.innerHTML='';await refresh();msg.textContent=activeStatuses.has(b.status)?'Record saved.':'Record saved in Board resources → Inactive Valentine’s fundraising records.';}catch(err){editor.querySelector('#valFormError').textContent=err.message;button.disabled=false;}};
      editor.scrollIntoView({block:'start',behavior:'smooth'});
    }
    async function refresh(){msg.textContent='Loading private tracker…';try{rows=(await api()).records||[];draw();if(!auctionHost.hidden)drawAuction();msg.textContent='';}catch(err){msg.textContent=err.message;const home=document.getElementById('overviewFundraisingStats');if(!auctionHost.hidden){rows=[];auctionMessage=err.message;drawAuction();}if(home&&!rows.length)home.innerHTML='<p>Fundraising figures unavailable. Open the tracker to retry.</p>';}}
    el.querySelector('#valSearch').oninput=e=>{search=e.target.value.trim().toLowerCase();draw();};
    el.querySelector('#valStatus').onchange=e=>{filter=e.target.value;draw();};
    el.querySelector('#valCategory').onchange=e=>{category=e.target.value;draw();};
    el.querySelector('#valAdd').onclick=()=>edit();
    el.querySelector('#valReload').onclick=refresh;
    refresh();
  }

  function render(data,session){
    const member=data.member||{};
    const title=roleLabel(member);
    const role=roleData[title]||roleData['Vice President'];
    document.body.classList.add('board-workspace');
    const nav=sections.map(([id,label])=>'<button type="button" data-panel="'+id+'" class="'+(id==='overview'?'active':'')+'" '+(id==='overview'?'aria-current="page"':'')+'>'+esc(label)+'</button>').join('');
    main.innerHTML=`<section class="admin-shell"><div class="board-container" id="adminRoot">
      <header class="board-topbar">
        <a href="/" class="board-logo"><img src="/BA22D659-89F3-41DA-AEE3-B2FB636CAEDC.jpeg" alt="Xenia Voigt PTA"></a>
        <div class="board-topbar-links"><a href="/" class="board-public">Public website ↗</a><button id="adminLogout" class="board-secondary" type="button">Sign out</button></div>
      </header>
      <div class="board-layout">
        <aside class="board-sidebar"><div class="board-profile"><span class="board-avatar">${esc((member.firstName||'B').slice(0,1))}</span><div><strong>${esc(member.firstName||'Board member')}</strong><small>${esc(title)}</small></div></div><nav class="board-navigation" aria-label="Board sections">${nav}</nav></aside>
        <div class="board-content">
          <label class="board-mobile-nav">Workspace section<select id="boardMobileNav">${sections.map(([id,label])=>'<option value="'+id+'">'+esc(label)+'</option>').join('')}</select></label>
          <section class="admin-panel active" id="panel-overview">
            <div class="board-page-title"><div><h1>Welcome, ${esc(member.firstName||'Board member')}</h1><p>${esc(title)} · 2026–27</p></div></div>
            <section class="board-section"><div class="board-section-header"><h2>Next PTA event</h2></div><article class="board-next-event" id="nextPtaEvent"><p>Loading upcoming event…</p></article></section>
            <section class="board-section"><div class="board-section-header"><h2>Valentine’s fundraising</h2><button class="board-text-button" data-panel-link="valentine" type="button">View tracker →</button></div><div class="board-kpi-note">In-kind auction value, not cash proceeds</div><div class="admin-kpis board-home-kpis" id="overviewFundraisingStats"><p>Loading fundraiser totals…</p></div></section>
            <section class="board-section"><div class="board-section-header"><h2>Quick access</h2></div><div class="board-quick-grid">
              <button type="button" data-panel-link="submissions"><strong>Applications</strong><small>Volunteer and vendor interest</small><span aria-hidden="true">→</span></button>
              <button type="button" data-panel-link="finance"><strong>Finance</strong><small>Budget and donation banking</small><span aria-hidden="true">→</span></button>
              <button type="button" data-panel-link="resources"><strong>Board resources</strong><small>Documents and role responsibilities</small><span aria-hidden="true">→</span></button>
            </div></section>
          </section>
          <section class="admin-panel" id="panel-valentine"><div id="valentineTracker"></div></section>
          <section class="admin-panel" id="panel-events"><div class="board-page-title"><div><h2>Upcoming PTA events</h2><p>Published PTA calendar</p></div><a class="board-secondary" href="/events">School calendar ↗</a></div><div id="upcomingEvents" class="board-paper"><p>Loading calendar…</p></div></section>
          <section class="admin-panel" id="panel-submissions"><div class="board-page-title"><div><h2>Applications</h2><p>Current applications and future event interest</p></div></div><div class="board-paper"><div class="admin-subnav"><button type="button" class="active" data-kind="volunteers">Volunteers</button><button type="button" data-kind="vendors">Vendor interest</button><button type="button" data-kind="newsletter">Newsletter</button></div><div id="submissionList"></div></div></section>
          <section class="admin-panel" id="panel-finance"><div class="board-page-title"><div><h2>Finance</h2><p>Budget and payment setup</p></div></div><div class="board-paper"><h3>PTA budget &amp; actuals</h3><p>Use the treasurer’s verified records for current balances.</p><a class="board-primary" href="${DRIVE.budget}" target="_blank" rel="noopener">Open budget ↗</a></div><details class="board-paper board-fold" id="bankSetupDetails"><summary>Donation banking setup</summary><div id="bankSetupMount"><p>Open to load setup status.</p></div></details></section>
          <section class="admin-panel" id="panel-resources"><div class="board-page-title"><div><h2>Board resources</h2><p>Role responsibilities and PTA documents</p></div></div>
            <div class="board-paper board-resource-block"><h3>My role · ${esc(title)}</h3><ul class="board-task-list">${role.tasks.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul></div>
            <div class="board-paper board-resource-block"><h3>PTA documents</h3><div class="board-resource-list">${[['PTA master workbook',DRIVE_SHEET,'School-year operations'],['Communications plan',DRIVE.comms,'Newsletters and family engagement'],['Membership records',DRIVE.members,'Membership'],['Events calendar',DRIVE.events,'Planning dates'],['Sponsor list',DRIVE.sponsors,'Partner and donor contacts'],['Important dates',DRIVE.dates,'Board deadlines'],['Inventory',DRIVE.inventory,'PTA supplies and assets'],['Contacts',DRIVE.contacts,'Board and community contacts']].map(([t,u,d])=>resourceLink(t,u,d)).join('')}</div></div>
            <details class="board-paper board-fold"><summary>Inactive Valentine’s fundraising records</summary><p>Declined, not pursued, paused or unverified opportunities. These records are not counted or listed in the active fundraising tracker.</p><div id="valInactiveRecords"><p>Loading archived fundraising records…</p></div></details>
            <details class="board-paper board-fold" id="archiveDetails"><summary>Past event records &amp; archives</summary><p>Historical reference only. These records are not current sponsorships or active applications.</p><div class="board-resource-list">${[['Completed Fall Festival archive',DRIVE.command,'October 2026 event records'],['Festival plan',DRIVE.plan,'Historical event plan'],['Volunteer plan',DRIVE.volunteers,'Historical staffing'],['Trunk host rules',DRIVE.trunkRules,'Historical event rules'],['Historical donor requests',DRIVE.historicalDonors,'Prior outreach'],['Fall Festival sponsorship records','https://docs.google.com/spreadsheets/d/1Uy_sdelXl_bGrhT38p-b_DjEJ2EQ1TDNMVfqHxDs3kw/edit','Historical sponsorship tracker'],['Fun Run recap','/fun-run','December 4 event recap']].map(([t,u,d])=>resourceLink(t,u,d)).join('')}</div><div class="admin-subnav board-archive-nav"><button type="button" data-archive-kind="volunteers">Past volunteers</button><button type="button" data-archive-kind="vendors">Past vendors</button><button type="button" data-archive-kind="trunkHosts">Trunk host records</button></div><div id="archiveList"></div></details>
          </section>
        </div>
      </div>
    </div></section>`;

    const root=document.getElementById('adminRoot');
    const select=document.getElementById('boardMobileNav');
    function switchPanel(id){
      if(!sections.some(([key])=>key===id))return;
      root.querySelectorAll('[data-panel]').forEach(x=>{const active=x.dataset.panel===id;x.classList.toggle('active',active);if(active)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current');});
      root.querySelectorAll('.admin-panel').forEach(x=>x.classList.toggle('active',x.id==='panel-'+id));
      select.value=id;
      if(id!=='overview')window.scrollTo({top:0,behavior:'instant'});
    }
    root.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>switchPanel(b.dataset.panel));
    root.querySelectorAll('[data-panel-link]').forEach(b=>b.onclick=()=>switchPanel(b.dataset.panelLink));
    select.onchange=()=>switchPanel(select.value);
    valentineTracker(session);
    const list=document.getElementById('submissionList'), archiveList=document.getElementById('archiveList');
    const archived={volunteers:(data.volunteers||[]).filter(isOldVolunteer),vendors:(data.vendors||[]).filter(isOldVendor),trunkHosts:data.trunkHosts||[]};
    const current={volunteers:(data.volunteers||[]).filter(x=>!isOldVolunteer(x)),vendors:(data.vendors||[]).filter(x=>!isOldVendor(x)),newsletter:data.newsletter||[]};
    async function update(kind,id,status){const r=await fetch('/api/admin',{method:'PATCH',headers:{'Content-Type':'application/json','x-admin-session':session},body:JSON.stringify({kind,id,status})});if(!r.ok){const j=await r.json().catch(()=>({}));throw Error(j.error||'Could not update');}}
    function renderSubmissions(kind,arch=false){
      const target=arch?archiveList:list;
      const arr=(arch?archived:current)[kind]||[];
      if(kind==='newsletter'){
        target.innerHTML=arr.length?arr.map(x=>'<article class="board-application"><strong>'+esc(x.email)+'</strong><p>Subscribed '+esc(new Date(x.created_at).toLocaleDateString())+'</p></article>').join(''):'<div class="admin-empty">No newsletter subscribers.</div>';return;
      }
      target.innerHTML=arr.length?arr.map(x=>{
        const name=kind==='vendors'?x.business_name:kind==='trunkHosts'?x.host_name:[x.first_name,x.last_name].filter(Boolean).join(' ');
        const sub=kind==='vendors'?x.contact_name:kind==='trunkHosts'?[x.host_type,x.grade_org].filter(Boolean).join(' · '):x.event||'General availability';
        const status=String(x.status||'new');
        const options=kind==='vendors'?[['pending','Pending'],['reviewing','Reviewing'],['contacted','Contacted'],['approved','Approved interest'],['declined','Declined'],['closed','Closed']]:[['new','New'],['reviewing','Reviewing'],['approved','Approved'],['contacted','Contacted'],['closed','Closed']];
        if(!options.some(([v])=>v===status))options.unshift([status,humanKey(status)]);
        return `<article class="board-application"><div class="board-application-top"><div><h3>${esc(name||'Submission')}</h3><p>${esc(sub||'')}</p><p>${esc(x.email||'')}${x.phone?' · '+esc(x.phone):''}</p></div>${arch?'<span class="admin-status-pill">'+esc(humanKey(status))+'</span>':'<label class="board-status-select">Status<select aria-label="Update application status" data-status-id="'+esc(x.id)+'">'+options.map(([v,t])=>'<option value="'+esc(v)+'" '+(status===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'}</div><details class="board-fold"><summary>Submission details</summary><div class="admin-field-grid"><div class="admin-field"><span class="field-label">Submitted</span><span class="field-value">${esc(new Date(x.created_at).toLocaleString())}</span></div>${payloadFields(x.payload)}</div></details></article>`;
      }).join(''):`<div class="admin-empty">No ${arch?'archived':'current'} records in this section.</div>`;
      if(!arch)target.querySelectorAll('[data-status-id]').forEach(sel=>sel.onchange=async()=>{const item=arr.find(v=>String(v.id)===sel.dataset.statusId);if(!item)return;const old=item.status;sel.disabled=true;try{await update(kind,item.id,sel.value);item.status=sel.value;}catch(err){alert(err.message);sel.value=old;}finally{sel.disabled=false;}});
    }
    renderSubmissions('volunteers');
    root.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{root.querySelectorAll('[data-kind]').forEach(x=>x.classList.toggle('active',x===b));renderSubmissions(b.dataset.kind);});
    root.querySelectorAll('[data-archive-kind]').forEach(b=>b.onclick=()=>{root.querySelectorAll('[data-archive-kind]').forEach(x=>x.classList.toggle('active',x===b));renderSubmissions(b.dataset.archiveKind,true);});
    document.getElementById('adminLogout')?.addEventListener('click',async()=>{try{await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json','x-admin-session':session},body:JSON.stringify({action:'logout'})});}catch(_){}sessionStorage.removeItem(sessionName);loginScreen();});
  }
  const saved=sessionStorage.getItem(sessionName);if(saved)load(saved);else loginScreen();
})();
