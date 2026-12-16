import {createHash} from 'node:crypto';
import {db,cleanText,jsonBody,send} from './_db.js';

const categories=new Set(['Auction','Refreshments','Flowers','Event services','Other']);
const statuses=new Set(['verify','submitted','conditional','quote','offered','accepted','received','declined','hold','fulfilled']);
const date=v=>{if(!v)return null; const s=String(v); if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(Date.parse(s))||new Date(s).toISOString().slice(0,10)!==s)throw Error('Invalid date');return s;};
export default async function handler(req,res){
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
      rows=await sql`UPDATE pta_valentine_tracker SET donor=${donor},category=${category},request=${request},status=${status},value=${value},contact=${contact},requested_on=${requested},follow_up=${followUp},expiry=${expiry},certificate=${certificate},recognition=${recognition},notes=${notes},source=${source},updated_by=${member.username},updated_at=NOW() WHERE id=${id} AND date_trunc('milliseconds',updated_at)=date_trunc('milliseconds',${b.updated_at}::timestamptz) RETURNING id`;
      if(!rows.length)return send(res,409,{error:'Record changed or no longer exists. Refresh before editing.'});
    }
    return send(res,200,{ok:true,id:rows[0].id});
  }catch(err){if(err.code==='23505')return send(res,409,{error:'A record with that donor and category already exists.'});console.error('Valentine tracker error',err.code||err.name);return send(res,500,{error:'Tracker temporarily unavailable.'});}
}
