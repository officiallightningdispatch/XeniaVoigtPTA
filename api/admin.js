import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { db, ensureSchema, cleanText, jsonBody, send } from './_db.js';
import { sendVendorConfirmation } from './_email.js';

const INITIAL_SALT='voigt-board-2026-bootstrap-v1';
const INITIAL_HASH='9ca194f999c2a0093a833692e44e3fd171906896f4a5cc7e2fe9fd49c9844675cbce6fe042aaeeae35d08e87c6e1da2fdaccccda89659d48a41b1f544ea50f37';
const TEMP_RESET_SALT='voigt-temp-reset-2026-09-26';
const TEMP_RESET_HASH='718d282e5ca2a43022f18840fae2970f9cc998684a09ab1d7d36c80fc21c1442ada412945666e6488c5c301a5648f426728875cca105191f93253ef54bede54b';
const BOARD = {
  nikki: { firstName: 'Nikki', fullName: 'Nikki Clark', role: 'President', email: 'voigtpta7@gmail.com' },
  john: { firstName: 'John', fullName: 'John Clark', role: 'Vice President', email: 'john@5cconstruction.com' },
  veronica: { firstName: 'Veronica', fullName: 'Veronica Fabian', role: 'Communications Chair & Secretary', email: 'vmariefabian@gmail.com' },
  rudy: { firstName: 'Rudy', fullName: 'Rudy Martin Del Campo', role: 'Treasurer', email: 'r.delcampo13@gmail.com' },
  brittani: { firstName: 'Brittani', fullName: 'Brittani Simms', role: 'Vice President of Community Engagement & Special Events', email: 'brittanisimms203@gmail.com' }
};
const USERNAME_BY_EMAIL=Object.fromEntries(Object.entries(BOARD).map(([username,member])=>[member.email.toLowerCase(),username]));

const digestToken=t=>createHash('sha256').update(String(t||'')).digest('hex');
const hashPassword=(password,salt)=>scryptSync(password,salt,64).toString('hex');
function verifyPassword(password,salt,stored){
  try{
    const actual=Buffer.from(hashPassword(password,salt),'hex');
    const expected=Buffer.from(stored,'hex');
    return actual.length===expected.length && timingSafeEqual(actual,expected);
  }catch{return false;}
}
function newPasswordRecord(password){
  const salt=randomBytes(24).toString('hex');
  return {salt,hash:hashPassword(password,salt)};
}

async function ensureBoardUsers(sql){
  for(const [username,member] of Object.entries(BOARD)){
    await sql`INSERT INTO pta_board_users (username,full_name,role,password_salt,password_hash,must_change_password)
      VALUES (${username},${member.fullName},${member.role},${INITIAL_SALT},${INITIAL_HASH},TRUE)
      ON CONFLICT (username) DO UPDATE SET full_name=EXCLUDED.full_name,role=EXCLUDED.role`;
  }
  await sql`CREATE TABLE IF NOT EXISTS pta_board_migrations (
    migration_key TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  const applied=await sql`INSERT INTO pta_board_migrations (migration_key)
    VALUES ('board-temp-password-reset-20260926')
    ON CONFLICT (migration_key) DO NOTHING
    RETURNING migration_key`;
  if(applied.length){
    for(const username of ['nikki','veronica','john','rudy']){
      await sql`UPDATE pta_board_users SET password_salt=${TEMP_RESET_SALT},password_hash=${TEMP_RESET_HASH},must_change_password=TRUE,updated_at=NOW() WHERE username=${username}`;
      await sql`DELETE FROM pta_board_sessions WHERE username=${username}`;
    }
  }
  await sql`DELETE FROM pta_board_sessions WHERE expires_at<=NOW()`;
}

async function createSession(sql,username){
  const token=randomBytes(32).toString('hex');
  await sql`INSERT INTO pta_board_sessions (token_hash,username,expires_at)
    VALUES (${digestToken(token)},${username},NOW()+INTERVAL '8 hours')`;
  return token;
}

async function sessionMember(sql,req){
  const token=String(req.headers['x-admin-session']||'').trim();
  if(!token) return null;
  const rows=await sql`SELECT u.username,u.full_name,u.role,u.must_change_password
    FROM pta_board_sessions s JOIN pta_board_users u ON u.username=s.username
    WHERE s.token_hash=${digestToken(token)} AND s.expires_at>NOW() LIMIT 1`;
  if(!rows[0]) return null;
  const r=rows[0];
  return {username:r.username,firstName:r.full_name.split(' ')[0],fullName:r.full_name,role:r.role,mustChangePassword:r.must_change_password};
}

async function handleLogin(sql,body,res){
  const identifier=cleanText(body.username,120).toLowerCase();
  const username=BOARD[identifier]?identifier:(USERNAME_BY_EMAIL[identifier]||identifier);
  const password=String(body.password||'');
  if(!identifier||!password) return send(res,400,{error:'Enter your board username or email and password.'});
  const rows=await sql`SELECT username,full_name,role,password_salt,password_hash,must_change_password FROM pta_board_users WHERE username=${username} LIMIT 1`;
  const user=rows[0];
  if(!user || !verifyPassword(password,user.password_salt,user.password_hash)) return send(res,401,{error:'Invalid username or password.'});
  const session=await createSession(sql,username);
  return send(res,200,{ok:true,session,mustChangePassword:user.must_change_password,member:{username,firstName:user.full_name.split(' ')[0],fullName:user.full_name,role:user.role}});
}

async function handlePasswordChange(sql,req,body,res){
  const member=await sessionMember(sql,req);
  if(!member) return send(res,401,{error:'Your session has expired. Please sign in again.'});
  const newPassword=String(body.newPassword||'');
  if(newPassword.length<10) return send(res,400,{error:'Choose a password with at least 10 characters.'});
  if(verifyPassword(newPassword,INITIAL_SALT,INITIAL_HASH)) return send(res,400,{error:'Please choose a password different from the temporary password.'});
  const {salt,hash}=newPasswordRecord(newPassword);
  await sql`UPDATE pta_board_users SET password_salt=${salt},password_hash=${hash},must_change_password=FALSE,updated_at=NOW() WHERE username=${member.username}`;
  await sql`DELETE FROM pta_board_sessions WHERE username=${member.username}`;
  const session=await createSession(sql,member.username);
  return send(res,200,{ok:true,session,member:{...member,mustChangePassword:false}});
}

const categories=new Set(['Auction','Refreshments','Flowers','Event services','Other']);
const statuses=new Set(['verify','submitted','conditional','quote','offered','accepted','received','declined','not_pursued','hold','fulfilled']);
const date=v=>{if(!v)return null; const s=String(v); if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(Date.parse(s))||new Date(s).toISOString().slice(0,10)!==s)throw Error('Invalid date');return s;};
async function handleValentineTracker(req,res){
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  try{
    if(!['GET','POST','PATCH'].includes(req.method))return send(res,405,{error:'Method not allowed.'});
    const token=String(req.headers['x-admin-session']||'').trim();
    if(!/^[a-f0-9]{64}$/.test(token))return send(res,401,{error:'Board sign-in required.'});
    const sql=db();
    const hash=createHash('sha256').update(token).digest('hex');
    const members=await sql`SELECT u.username,u.must_change_password FROM pta_board_sessions s JOIN pta_board_users u ON u.username=s.username WHERE s.token_hash=${hash} AND s.expires_at>NOW() LIMIT 1`;
    const member=members[0];
    if(!member)return send(res,401,{error:'Board sign-in required.'});
    if(member.must_change_password)return send(res,403,{error:'Complete your password change first.'});
    if(req.method==='GET'){
      const records=await sql`SELECT * FROM pta_valentine_tracker ORDER BY donor,category`;
      return send(res,200,{records});
    }
    if(req.method==='PATCH'){
      let lot;try{lot=jsonBody(req);}catch{return send(res,400,{error:'Invalid request.'});}
      if(lot.action==='auction-lot'){
        const id=Number(lot.id),number=Number(lot.auction_lot_number);
        const department=cleanText(lot.auction_department,80),title=cleanText(lot.auction_title,200),terms=cleanText(lot.auction_terms,1000);
        const departments=new Set(['Kids & Gaming','Creative Experiences','Family & Arts','Parent & Wellness','Exclusive Viking Experiences','Other']);
        const amount=v=>v===''||v==null?null:Number(v);
        const opening=amount(lot.auction_opening_bid),increment=amount(lot.auction_bid_increment);
        const valid=v=>v===null||(Number.isFinite(v)&&v>0&&v<=9999999999.99&&Math.abs(v*100-Math.round(v*100))<0.001);
        const ready=lot.auction_ready===true;
        if(!Number.isSafeInteger(id)||id<=0||!lot.updated_at||!Number.isInteger(number)||number<1||number>9999||!departments.has(department)||!title||!valid(opening)||!valid(increment))return send(res,400,{error:'Check the lot number, department, title and bid amounts.'});
        if(ready&&(!terms||opening===null||increment===null))return send(res,400,{error:'Verified terms, opening bid and bid increment are required before printing.'});
        try{
          const updated=await sql`UPDATE pta_valentine_tracker SET auction_lot_number=${number},auction_department=${department},auction_title=${title},auction_opening_bid=${opening},auction_bid_increment=${increment},auction_terms=${terms},auction_ready=${ready},updated_at=NOW(),updated_by=${member.username}
            WHERE id=${id} AND category='Auction' AND status IN ('accepted','received') AND date_trunc('milliseconds',updated_at)=date_trunc('milliseconds',${lot.updated_at}::timestamptz)
            AND (NOT ${ready} OR (status='received' AND value>0)) RETURNING id`;
          if(!updated.length)return send(res,409,{error:'The donation changed, is not confirmed, or receipt/value is missing. Refresh and review the record.'});
          return send(res,200,{ok:true,id:updated[0].id});
        }catch(err){if(err.code==='23505')return send(res,409,{error:'That lot number is already assigned. Choose another number.'});throw err;}
      }
    }
    let b,requested,followUp,expiry,value;
    try{
      b=jsonBody(req);
      requested=date(b.requested_on);followUp=date(b.follow_up);expiry=date(b.expiry);
      value=b.value===null||b.value===undefined||b.value===''?null:Number(b.value);
      if(value!==null&&(!Number.isFinite(value)||value<0||value>9999999999))throw Error('Invalid value');
    }catch{return send(res,400,{error:'Please check the dates and dollar value.'});}
    const donor=cleanText(b.donor,200),category=cleanText(b.category,40),status=cleanText(b.status,40);
    const request=cleanText(b.request,500),contact=cleanText(b.contact,250),certificate=cleanText(b.certificate,600),recognition=cleanText(b.recognition,500),notes=cleanText(b.notes,2000),source=cleanText(b.source,500);
    if(!donor||!categories.has(category)||!statuses.has(status))return send(res,400,{error:'Enter a donor, category and status.'});
    let rows;
    if(req.method==='POST'){
      rows=await sql`INSERT INTO pta_valentine_tracker(donor,category,request,status,value,contact,requested_on,follow_up,expiry,certificate,recognition,notes,source,updated_by) VALUES (${donor},${category},${request},${status},${value},${contact},${requested},${followUp},${expiry},${certificate},${recognition},${notes},${source},${member.username}) ON CONFLICT(donor,category) DO NOTHING RETURNING id`;
      if(!rows.length)return send(res,409,{error:'This donor already exists in this category. Edit the existing record.'});
    }else{
      const id=Number(b.id);
      if(!Number.isSafeInteger(id)||id<=0||!b.updated_at)return send(res,400,{error:'Invalid record; reload the tracker.'});
      rows=await sql`UPDATE pta_valentine_tracker SET donor=${donor},category=${category},request=${request},status=${status},value=${value},contact=${contact},requested_on=${requested},follow_up=${followUp},expiry=${expiry},certificate=${certificate},recognition=${recognition},notes=${notes},source=${source},auction_ready=FALSE,updated_by=${member.username},updated_at=NOW() WHERE id=${id} AND date_trunc('milliseconds',updated_at)=date_trunc('milliseconds',${b.updated_at}::timestamptz) RETURNING id`;
      if(!rows.length)return send(res,409,{error:'Record changed or no longer exists. Refresh before editing.'});
    }
    return send(res,200,{ok:true,id:rows[0].id});
  }catch(err){if(err.code==='23505')return send(res,409,{error:'A record with that donor and category already exists.'});console.error('Valentine tracker error',err.code||err.name);return send(res,500,{error:'Tracker temporarily unavailable.'});}
}

export default async function handler(req,res){
  if(req.headers['x-pta-tracker']==='valentine')return handleValentineTracker(req,res);
  try{
    const sql=db();
    await ensureSchema(sql);
    await ensureBoardUsers(sql);
    await sql`UPDATE pta_sponsorships SET organization='Shine Pediatric Dental Co.',donor_name='Shine Pediatric Dental Co.',updated_at=NOW() WHERE need_id='bounce-combo' AND amount=195 AND organization='Smile Doctors'`;
    const shineRows=await sql`SELECT id FROM pta_sponsorships WHERE need_id='bounce-combo' AND organization='Shine Pediatric Dental Co.' AND amount=195 AND status IN ('pledged','confirmed','paid') ORDER BY id ASC`;
    if(!shineRows[0]) {
      await sql`INSERT INTO pta_sponsorships (need_id,need_title,amount,status,donor_name,organization,email,phone,recognition,notes,payload)
        VALUES ('bounce-combo','Bounce / combo inflatable',195,'pledged','Shine Pediatric Dental Co.','Shine Pediatric Dental Co.','','','Public sponsor recognition','Confirmed $195 bounce/combo sponsorship.',${JSON.stringify({source:'existing-confirmed-pledge',amount:195})}::jsonb)`;
    } else if(shineRows.length>1) {
      const keep=shineRows[0].id;
      await sql`DELETE FROM pta_sponsorships WHERE need_id='bounce-combo' AND organization='Shine Pediatric Dental Co.' AND amount=195 AND id<>${keep}`;
    }
    const body=req.method==='POST'||req.method==='PATCH'?jsonBody(req):{};

    if(req.method==='POST' && body.action==='login') return handleLogin(sql,body,res);
    if(req.method==='POST' && body.action==='change-password') return handlePasswordChange(sql,req,body,res);
    if(req.method==='POST' && body.action==='logout'){
      const token=String(req.headers['x-admin-session']||'').trim();
      if(token) await sql`DELETE FROM pta_board_sessions WHERE token_hash=${digestToken(token)}`;
      return send(res,200,{ok:true});
    }

    const member=await sessionMember(sql,req);
    if(!member) return send(res,401,{error:'Please sign in to the PTA board dashboard.'});
    if(member.mustChangePassword) return send(res,403,{error:'Password change required.',mustChangePassword:true});

    if(req.method==='GET'){
      const volunteers=await sql`SELECT id,created_at,status,first_name,last_name,email,phone,event,payload FROM pta_volunteers ORDER BY created_at DESC LIMIT 500`;
      const vendors=await sql`SELECT id,created_at,status,business_name,contact_name,email,phone,payload,confirmed_at,confirmed_by,confirmation_email_sent_at FROM pta_vendors ORDER BY created_at DESC LIMIT 500`;
      const trunkHosts=await sql`SELECT id,created_at,status,host_name,host_type,grade_org,email,phone,theme,vehicle_type,payload FROM pta_trunk_hosts ORDER BY created_at DESC LIMIT 500`;
      const newsletter=await sql`SELECT id,created_at,email,source FROM pta_newsletter ORDER BY created_at DESC LIMIT 1000`;
      const sponsorships=await sql`SELECT id,created_at,updated_at,need_id,need_title,amount::float,status,donor_name,organization,email,phone,recognition,notes,payment_reference,paid_at FROM pta_sponsorships ORDER BY created_at DESC LIMIT 500`;
      return send(res,200,{member,volunteers,vendors,trunkHosts,newsletter,sponsorships});
    }
    if(req.method==='PATCH'){
      const id=Number(body.id); const kind=cleanText(body.kind,40); const status=cleanText(body.status,40);
      const allowed=new Set(['new','reviewing','approved','contacted','closed','pending','pending_payment','pledged','confirmed','paid','declined']);
      if(!id||!allowed.has(status)) return send(res,400,{error:'Invalid update.'});
      if(kind==='volunteers') await sql`UPDATE pta_volunteers SET status=${status} WHERE id=${id}`;
      else if(kind==='vendors'){
        if(status==='confirmed'){
          const rows=await sql`SELECT id,status,business_name,contact_name,email,payload,confirmation_email_sent_at FROM pta_vendors WHERE id=${id} LIMIT 1`;
          const vendor=rows[0];
          if(!vendor) return send(res,404,{error:'Vendor application not found.'});
          if(vendor.status!=='confirmed'){
            await sendVendorConfirmation({email:vendor.email,contactName:vendor.contact_name,businessName:vendor.business_name,payload:vendor.payload||{}});
            await sql`UPDATE pta_vendors SET status='confirmed',confirmed_at=NOW(),confirmed_by=${member.username},confirmation_email_sent_at=NOW() WHERE id=${id}`;
          }
        } else {
          await sql`UPDATE pta_vendors SET status=${status} WHERE id=${id}`;
        }
      }
      else if(kind==='trunkHosts') await sql`UPDATE pta_trunk_hosts SET status=${status} WHERE id=${id}`;
      else if(kind==='sponsorships'){
        if(status==='paid') await sql`UPDATE pta_sponsorships SET status='paid',paid_at=COALESCE(paid_at,NOW()),updated_at=NOW() WHERE id=${id}`;
        else await sql`UPDATE pta_sponsorships SET status=${status},updated_at=NOW() WHERE id=${id}`;
      }
      else return send(res,400,{error:'Invalid record type.'});
      return send(res,200,{ok:true,member});
    }
    return send(res,405,{error:'Method not allowed'});
  }catch(err){console.error(err);return send(res,500,{error:'PTA data service is not connected yet.'});}
}

