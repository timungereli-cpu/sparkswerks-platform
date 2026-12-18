// Home Files: share a home's electrical record with homeowners and other trades.
//
// Plain JavaScript, not React, first written directly on the hosted preview page.
// Reads app data through window.__ssw (set in SparkswerksBusinessSuite.tsx).
// Sharing is a preview only: everything is saved in this browser and no invite
// is emailed.
(function(){
'use strict';
var KEY='sparkswerks.v1.homeShares';
var mem=null;
function load(){
  if(mem)return mem;
  var d=null;
  try{d=JSON.parse(window.localStorage.getItem(KEY)||'null')}catch(e){}
  if(!d||typeof d!=='object')d={};
  mem={shares:Array.isArray(d.shares)?d.shares:[],requests:Array.isArray(d.requests)?d.requests:[],suggestions:Array.isArray(d.suggestions)?d.suggestions:[]};
  return mem;
}
function save(){try{window.localStorage.setItem(KEY,JSON.stringify(mem))}catch(e){}}
function uid(p){return p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function app(){return window.__ssw||{}}
function money(n){n=Number(n)||0;return(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function day(iso){if(!iso)return'';var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso),d=m?new Date(+m[1],+m[2]-1,+m[3]):new Date(iso);return isNaN(d)?'':d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function toast(m){if(window.__hsToast)window.__hsToast(m)}

var SECTIONS=[
  {id:'plan',label:'Floor plan & wiring',hint:'Walls, wire runs and devices from the planner'},
  {id:'rooms',label:'Room-by-room record',hint:'Devices, fixtures, bulbs and notes for each room'},
  {id:'panels',label:'Panels & disconnects',hint:'Panel ratings, breakers and circuit directories'},
  {id:'equipment',label:'Equipment',hint:'Equipment log with model and serial numbers'},
  {id:'history',label:'Service history',hint:'Filed worksheets: what was done and when'},
  {id:'documents',label:'Permits & files',hint:'Permits, inspection reports, plans and photos filed for this home'},
  {id:'estimates',label:'Estimates',hint:'Estimates written for this client'},
  {id:'invoices',label:'Invoices',hint:'Invoices and balances for this client'}
];
var ROLES=[
  {id:'homeowner',label:'Homeowner',defaults:['plan','rooms','panels','equipment','history','documents','estimates','invoices']},
  {id:'electrician',label:'Electrical contractor',defaults:['plan','rooms','panels','equipment']},
  {id:'trade',label:'Builder or other trade',defaults:['plan','rooms','panels','equipment']}
];
var PERMS=[
  {id:'view',label:'View only',hint:'Can read the file and send suggestions'},
  {id:'edit_own_trade',label:'Edit their own work',hint:'Can add and update their own trade’s records'},
  {id:'edit_all',label:'Edit everything',hint:'Full editing, same as your own crew'}
];
var TRADES=['Electrical','Low voltage / AV','Lighting control','HVAC','Plumbing','Pool / spa','Generator','Builder / GC','Other'];
function roleOf(id){return ROLES.filter(function(r){return r.id===id})[0]||ROLES[0]}
function permOf(id){return PERMS.filter(function(r){return r.id===id})[0]||PERMS[0]}
function secOf(id){return SECTIONS.filter(function(r){return r.id===id})[0]}

var st={open:false,clientId:null,tab:'people',preview:null,form:null,confirm:null,editing:null,suggest:null,invite:null,err:''};
function blankForm(role){var r=roleOf(role||'homeowner');return{email:'',name:'',role:r.id,permission:'view',trade:'Electrical',sections:r.defaults.slice()}}

function clients(){return(Array.isArray(app().clients)?app().clients:[]).filter(function(c){return c.kind!=='contractor'})}
function files(c){var d=app().docs;return d&&typeof d.list==='function'?d.list(c.id):[]}
function kb(n){n=Number(n)||0;return n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function client(id){return clients().filter(function(c){return String(c.id)===String(id)})[0]}
function addr(c){
  if(!c)return'';
  var b=(c.serviceSame===false?c.service:c.billing)||{};
  var parts=[b.street,[b.city,b.state].filter(Boolean).join(', '),b.zip].filter(Boolean);
  return parts.join(' ')||c.address||'';
}
function sharesFor(id){return load().shares.filter(function(s){return String(s.clientId)===String(id)})}
function reqFor(id,pendingOnly){return load().requests.filter(function(s){return String(s.clientId)===String(id)&&(!pendingOnly||s.status==='pending')})}
function sugFor(id,pendingOnly){return load().suggestions.filter(function(s){return String(s.clientId)===String(id)&&(!pendingOnly||s.status==='pending')})}
function docsFor(list,c){return(Array.isArray(list)?list:[]).filter(function(d){return d&&d.status!=='Void'&&(String(d.clientId)===String(c.id)||(!d.clientId&&d.clientName===c.name))})}
function total(d){var f=app().calc;try{if(typeof f==='function')return f(d)}catch(e){}var t=(d.lines||[]).reduce(function(a,l){return a+(Number(l.qty)||0)*(Number(l.rate)||0)},0);return{total:t,balance:t,paid:0}}

/* ---------- section renderers (what a recipient sees) ---------- */
/* Black is what the plan showed originally; red is a correction or add-on. */
function markColor(e){var m=app().markColors||{original:'#111827',change:'#DC2626'};return e&&e.mark==='change'?m.change:m.original}
function planSvg(els,bp){
  var xs=[],ys=[];
  els.forEach(function(e){if(e.type==='device'){xs.push(e.x);ys.push(e.y)}else{xs.push(e.x1,e.x2);ys.push(e.y1,e.y2)}});
  var src=bp&&!bp.hidden&&typeof app().blueprintUrl==='function'?app().blueprintUrl(bp.fileId):'';
  if(src){xs.push(bp.x,bp.x+bp.w*bp.scale);ys.push(bp.y,bp.y+bp.h*bp.scale)}
  if(!xs.length)return'';
  var pad=30,x0=Math.min.apply(null,xs)-pad,y0=Math.min.apply(null,ys)-pad,w=Math.max.apply(null,xs)-x0+pad,h=Math.max.apply(null,ys)-y0+pad;
  var out='<svg class="hs-plan" viewBox="'+[x0,y0,Math.max(w,60),Math.max(h,60)].join(' ')+'" role="img" aria-label="Floor plan">';
  if(src)out+='<image href="'+esc(src)+'" x="'+(+bp.x)+'" y="'+(+bp.y)+'" width="'+(bp.w*bp.scale)+'" height="'+(bp.h*bp.scale)+'" opacity="'+(+bp.opacity||0.6)+'" preserveAspectRatio="none"/>';
  els.forEach(function(e){
    if(e.type==='wall')out+='<line x1="'+(+e.x1)+'" y1="'+(+e.y1)+'" x2="'+(+e.x2)+'" y2="'+(+e.y2)+'" stroke="'+markColor(e)+'" stroke-width="'+(+e.width||6)+'" stroke-linecap="square"/>';
  });
  els.forEach(function(e){
    if(e.type==='wire'){var t=e.wireType||{};out+='<line x1="'+(+e.x1)+'" y1="'+(+e.y1)+'" x2="'+(+e.x2)+'" y2="'+(+e.y2)+'" stroke="'+markColor(e)+'" stroke-width="'+(+t.width||2)+'"'+(t.dashed?' stroke-dasharray="6 4"':'')+'/>'}
  });
  els.forEach(function(e){
    if(e.type==='device'){var k=markColor(e);out+='<g data-mark="'+(e.mark==='change'?'change':'original')+'"><title>'+esc(e.label||'Device')+'</title><circle cx="'+(+e.x)+'" cy="'+(+e.y)+'" r="11" fill="#fff" stroke="'+k+'" stroke-width="2"/><text x="'+(+e.x)+'" y="'+((+e.y)+4)+'" font-size="11" text-anchor="middle" fill="'+k+'">'+esc(e.icon||'')+'</text></g>'}
  });
  return out+'</svg>';
}
var FLOORS=[['basement','Basement'],['main','Main floor'],['second','Second floor'],['third','Third floor'],['attic','Attic']];
/* A home's own plans: the ones linked to it in the planner. */
function plansOf(c){var f=app().plansFor;return c&&typeof f==='function'?f(c.id)||[]:[]}
function renderPlan(c){
  var plans=plansOf(c),html='';
  plans.forEach(function(plan){
    var f=plan.floors||{},b=plan.blueprints||{},part='',changes=0;
    FLOORS.forEach(function(p){
      var els=Array.isArray(f[p[0]])?f[p[0]]:[],bp=b[p[0]];
      if(!els.length&&!bp)return;
      var dev={};
      els.forEach(function(e){if(e.type==='device'){var k=e.label||'Device';dev[k]=dev[k]||{n:0,red:0};dev[k].n++;if(e.mark==='change'){dev[k].red++;changes++}}});
      var list=Object.keys(dev).map(function(k){return'<span class="hs-chip">'+dev[k].n+' \u00d7 '+esc(k)+(dev[k].red?' <b class="hs-red">('+dev[k].red+' corrected or added)</b>':'')+'</span>'}).join('');
      part+='<div class="hs-sub"><h4>'+p[1]+(bp?' <span class="hs-dim">\u00b7 over '+esc(bp.name||'blueprint')+'</span>':'')+'</h4>'+planSvg(els,bp)+(list?'<div class="hs-chips">'+list+'</div>':'')+'</div>';
    });
    if(!part)return;
    html+=(plans.length>1?'<h4 class="hs-plan-name">'+esc(plan.name||'Plan')+'</h4>':'')+'<p class="hs-dim hs-plan-key"><span class="hs-dot" style="background:'+markColor({})+'"></span> Original <span class="hs-dot" style="background:'+markColor({mark:'change'})+'"></span> Correction or add-on'+(changes?' ('+changes+')':'')+'</p>'+part;
  });
  return html||empty('No plan is linked to this home yet. In the Planner, open the plan\u2019s details and choose this customer.');
}
var DEV={receptacles:'Receptacles',switch1p:'Single-pole switches',switch3w:'3-way switches',switch4w:'4-way switches',smoke:'Smoke alarms',co:'CO alarms'};
/* Each home shows its own inspection, not whichever one happens to be open. */
function insp(c){var f=app().inspectionFor,i=typeof f==='function'&&c?f(c.id):null;return i||{rooms:[],health:{},equipment:[]}}
function roomPhotos(rec,r){
  var ph=app().photos;if(!ph||!rec||!rec.id)return'';
  var list=ph.list(ph.room(rec.id,r.id));if(!list.length)return'';
  return'<div class="sx-photos">'+list.map(function(p,i){var u=ph.url(p.id);
    return'<button type="button" class="sx-photo" data-act="photo-open" data-id="'+esc(p.id)+'" aria-label="Photo '+(i+1)+(p.caption?': '+esc(p.caption):'')+'">'+(u?'<img src="'+esc(u)+'" alt="">':'<span class="sx-photo-wait">'+(u===''?'Not on this device':'Loading\u2026')+'</span>')+(p.caption?'<span class="sx-photo-cap">'+esc(p.caption)+'</span>':'')+'</button>'}).join('')+'</div>';
}
function renderRooms(c){
  var rec=insp(c),rooms=rec.rooms||[],html='';
  rooms.forEach(function(r){
    var rows=[];
    Object.keys(r.deviceCounts||{}).forEach(function(k){var d=r.deviceCounts[k]||{};if(Number(d.count)>0)rows.push('<li><b>'+Number(d.count)+'</b> '+esc(DEV[k]||k)+(d.color?' <span class="hs-dim">'+esc(d.color)+'</span>':'')+'</li>')});
    (r.fixtures||[]).forEach(function(x){var spec=[x.base,x.watts?x.watts+'W':'',x.color,x.lumens?x.lumens+' lm':''].filter(Boolean).join(' / ');rows.push('<li><b>'+(Number(x.count)||1)+'</b> '+esc(x.type||'Fixture')+(spec?' <span class="hs-dim">'+esc(spec)+'</span>':'')+'</li>')});
    (r.controls||[]).forEach(function(x){rows.push('<li><b>'+(Number(x.count)||1)+'</b> '+esc(x.type||'Control')+(x.color?' <span class="hs-dim">'+esc(x.color)+'</span>':'')+'</li>')});
    var note=(r.notes||'').trim(),pics=roomPhotos(rec,r);
    if(!rows.length&&!note&&!pics)return;
    html+='<div class="hs-sub"><h4>'+esc(r.name||'Room')+'</h4>'+(rows.length?'<ul class="hs-list">'+rows.join('')+'</ul>':'')+(note?'<p class="hs-note">'+esc(note)+'</p>':'')+pics+'</div>';
  });
  return html||empty('No room records have been entered yet.');
}
var GROUPS=[['disconnects','Service disconnects'],['mainPanels','Main panels'],['subPanels','Sub panels'],['disconnects60','Equipment disconnects'],['acPanels','A/C panels'],['poolPanels','Pool panels']];
function renderPanels(c){
  var h=insp(c).health||{},html='';
  GROUPS.forEach(function(g){
    var list=Array.isArray(h[g[0]])?h[g[0]]:[];
    if(!list.length)return;
    html+='<div class="hs-sub"><h4>'+g[1]+'</h4>';
    list.forEach(function(p){
      var facts=[p.loc||p.location,p.ampacity?p.ampacity+'A bus':'',p.mainBreaker?p.mainBreaker+'A main':'',p.mca?'MCA '+p.mca:'',p.mop?'MOP '+p.mop:'',p.wire?'#'+p.wire+' '+(p.type||''):'',p.fuse,p.manufacturer].filter(Boolean);
      var circ=(p.circuits||[]).map(function(c,i){c=c||{};var d=c.desc||c.description||c.name||c.label;return d?'<li><b>'+(i+1)+'</b> '+esc(d)+(c.amps?' <span class="hs-dim">'+esc(c.amps)+'A</span>':'')+'</li>':''}).join('');
      html+='<div class="hs-row"><div><div class="hs-strong">'+esc(p.name||'Unnamed')+'</div><div class="hs-dim">'+esc(facts.join(' · '))+'</div>'+(circ?'<ul class="hs-list hs-circ">'+circ+'</ul>':'')+'</div></div>';
    });
    html+='</div>';
  });
  return html||empty('No panels or disconnects have been recorded yet.');
}
function renderEquipment(c){
  var list=(insp(c).equipment||[]).filter(function(e){return e&&(e.name||e.model||e.serial)});
  if(!list.length)return empty('No equipment has been logged yet.');
  return'<div class="hs-sub">'+list.map(function(e){
    var facts=[e.type,e.volts,e.amps?e.amps+'A':'',e.watts?e.watts+'W':'',e.model?'Model '+e.model:'',e.serial?'S/N '+e.serial:''].filter(Boolean);
    return'<div class="hs-row"><div><div class="hs-strong">'+esc(e.name||'Equipment')+'</div><div class="hs-dim">'+esc(facts.join(' · '))+'</div></div></div>';
  }).join('')+'</div>';
}
function renderDocs(kind,c){
  var list=docsFor(kind==='estimates'?app().estimates:app().invoices,c);
  if(!list.length)return empty(kind==='estimates'?'No estimates for this client yet.':'No invoices for this client yet.');
  return'<div class="hs-sub">'+list.map(function(d){
    var t=total(d),right=kind==='invoices'&&Number(t.balance)>0&&Number(t.paid)>0?'<div class="hs-dim">Balance '+money(t.balance)+'</div>':'';
    return'<div class="hs-row"><div><div class="hs-strong">'+esc(d.number||'')+(d.title?' · '+esc(d.title):'')+'</div><div class="hs-dim">'+esc(day(d.date))+((d.lines||[]).length?' · '+d.lines.length+' line'+(d.lines.length===1?'':'s'):'')+'</div></div><div class="hs-amt"><div class="hs-strong">'+money(t.total)+'</div>'+right+'</div></div>';
  }).join('')+'</div>';
}
function renderHistory(c){
  var list=window.__suite&&window.__suite.history?window.__suite.history(c):[];
  if(!list.length)return empty('No filed worksheets for this home yet.');
  return list.map(function(w){
    var rows=w.items.map(function(i){return'<li><b>'+esc(i.qty||1)+'</b> '+esc(i.name)+(i.action?' <span class="hs-dim">'+esc(i.action)+'</span>':'')+(i.location?' <span class="hs-dim">\u00b7 '+esc(i.location)+'</span>':'')+'</li>'}).join('');
    return'<div class="hs-sub"><h4>'+esc(day(w.date))+' \u00b7 '+esc(w.type)+(w.workType?' \u00b7 '+esc(w.workType):'')+'</h4>'+(rows?'<ul class="hs-list">'+rows+'</ul>':'')+(w.notes?'<p class="hs-note">'+esc(w.notes)+'</p>':'')+'</div>';
  }).join('');
}
function renderFiles(c){
  var list=files(c);
  if(!list.length)return empty('No permits or files have been added for this home yet.');
  return'<div class="hs-sub">'+list.map(function(d){
    var facts=[d.category,d.reference?'No. '+d.reference:'',day(d.date),kb(d.size)].filter(Boolean);
    return'<div class="hs-row"><div><div class="hs-strong">'+esc(d.title||d.fileName||'File')+'</div><div class="hs-dim">'+esc(facts.join(' \u00b7 '))+'</div>'+(d.note?'<div class="hs-dim">'+esc(d.note)+'</div>':'')+'</div><div class="hs-amt"><button class="hs-btn" data-act="doc-open" data-id="'+esc(d.id)+'">View</button></div></div>';
  }).join('')+'</div>';
}
function vFiles(c){
  return'<section class="hs-card"><div class="hs-sechead"><div><h3 class="hs-h3 hs-h3-flat">Permits &amp; files</h3><div class="hs-dim">Kept with this home\u2019s record on this device. Share them with the Permits &amp; files tick box under Sharing.</div></div><button class="hs-btn hs-btn-y" data-act="doc-add">Add permit or file</button></div>'+renderFiles(c)+'</section>';
}
function empty(t){return'<p class="hs-empty">'+t+'</p>'}
function renderSection(id,c){
  if(id==='documents')return renderFiles(c);
  if(id==='plan')return renderPlan(c);
  if(id==='rooms')return renderRooms(c);
  if(id==='panels')return renderPanels(c);
  if(id==='equipment')return renderEquipment(c);
  if(id==='history')return renderHistory(c);
  return renderDocs(id,c);
}

/* ---------- views ---------- */
function vHomes(){
  var list=clients();
  var html='<div class="hs-wrap"><p class="hs-lead">Each client’s home has one electrical file. Share it with the homeowner and with other contractors working on the house, and choose what each of them can see and change.</p>';
  if(!list.length)return html+empty('Add a client first. Every client gets a home file you can share.')+'</div>';
  html+='<div class="hs-grid">';
  list.forEach(function(c){
    var n=sharesFor(c.id).length,p=reqFor(c.id,true).length+sugFor(c.id,true).length;
    html+='<button class="hs-card hs-home" data-act="home" data-id="'+esc(c.id)+'"><div class="hs-avatar">'+esc((c.name||'?').charAt(0).toUpperCase())+'</div><div class="hs-grow"><div class="hs-strong">'+esc(c.name)+'</div><div class="hs-dim">'+esc(addr(c)||'No address on file')+'</div><div class="hs-chips">'+(n?'<span class="hs-chip hs-chip-on">Shared with '+n+'</span>':'<span class="hs-chip">Not shared</span>')+(p?'<span class="hs-chip hs-chip-warn">'+p+' to review</span>':'')+'</div></div><span class="hs-chev" aria-hidden="true">›</span></button>';
  });
  return html+'</div></div>';
}
function secChecks(sel,name){
  return'<div class="hs-secs">'+SECTIONS.map(function(s){
    return'<label class="hs-check"><input type="checkbox" data-in="'+name+'" value="'+s.id+'"'+(sel.indexOf(s.id)>=0?' checked':'')+'><span><b>'+s.label+'</b><small>'+s.hint+'</small></span></label>';
  }).join('')+'</div>';
}
function opt(list,val){return list.map(function(o){var id=o.id||o,l=o.label||o;return'<option value="'+esc(id)+'"'+(id===val?' selected':'')+'>'+esc(l)+'</option>'}).join('')}
function vPeople(c){
  var f=st.form||(st.form=blankForm()),list=sharesFor(c.id),html='';
  var has=function(e){return list.some(function(s){return s.email.toLowerCase()===String(e).toLowerCase()})};
  if(c.email&&!has(c.email))html+='<div class="hs-card hs-quick"><div class="hs-grow"><div class="hs-strong">Give the homeowner their file</div><div class="hs-dim">'+esc(c.name)+' · '+esc(c.email)+'</div></div><button class="hs-btn hs-btn-y" data-act="quick">Share with homeowner</button></div>';
  if(list.length){
    html+='<h3 class="hs-h3">People with access</h3>';
    list.forEach(function(s){
      var r=roleOf(s.role),ed=st.editing===s.id;
      html+='<div class="hs-card hs-person"><div class="hs-person-top"><div class="hs-avatar hs-avatar-sm">'+esc((s.name||s.email).charAt(0).toUpperCase())+'</div><div class="hs-grow"><div class="hs-strong hs-break">'+esc(s.name||s.email)+'</div><div class="hs-dim hs-break">'+(s.name?esc(s.email)+' · ':'')+esc(r.label)+(s.role!=='homeowner'&&s.trade?' · '+esc(s.trade):'')+'</div></div></div>'+
        '<div class="hs-person-ctl"><label class="hs-sr" for="p_'+s.id+'">Access for '+esc(s.email)+'</label><select id="p_'+s.id+'" class="hs-input hs-sel" data-change="perm" data-id="'+s.id+'">'+opt(PERMS,s.permission)+'</select>'+
        '<button class="hs-btn" data-act="edit" data-id="'+s.id+'">'+s.sections.length+' of '+SECTIONS.length+' sections</button>'+
        '<button class="hs-btn" data-act="preview" data-id="'+s.id+'">View as them</button>'+
        '<button class="hs-btn" data-act="invite" data-id="'+s.id+'">Invite text</button>'+
        (st.confirm===s.id?'<button class="hs-btn hs-btn-red" data-act="remove" data-id="'+s.id+'">Confirm remove</button><button class="hs-btn" data-act="cancel-remove">Keep</button>':'<button class="hs-btn hs-btn-ghost-red" data-act="ask-remove" data-id="'+s.id+'">Remove</button>')+'</div>'+
        (ed?'<div class="hs-edit">'+secChecks(s.sections,'esec:'+s.id)+'<button class="hs-btn hs-btn-dark" data-act="edit-done">Done</button></div>':'')+
        (st.invite===s.id?'<div class="hs-edit"><label class="hs-label" for="inv_'+s.id+'">Copy this into an email or text</label><textarea id="inv_'+s.id+'" class="hs-input hs-ta" rows="6" readonly>'+esc(inviteText(c,s))+'</textarea><div class="hs-actions"><button class="hs-btn hs-btn-dark" data-act="copy" data-id="'+s.id+'">Copy</button><button class="hs-btn" data-act="invite-close">Close</button></div></div>':'')+
        '</div>';
    });
  }
  html+='<h3 class="hs-h3">'+(list.length?'Add someone else':'Share this home file')+'</h3><form class="hs-card hs-form" data-form="share" novalidate>'+
    '<div class="hs-two"><div><label class="hs-label" for="hs_email">Email</label><input id="hs_email" class="hs-input" type="email" inputmode="email" autocomplete="off" placeholder="name@example.com" data-in="email" value="'+esc(f.email)+'"></div>'+
    '<div><label class="hs-label" for="hs_name">Name or company <span class="hs-dim">(optional)</span></label><input id="hs_name" class="hs-input" type="text" autocomplete="off" data-in="name" value="'+esc(f.name)+'"></div></div>'+
    '<div class="hs-two"><div><label class="hs-label" for="hs_role">Who are they?</label><select id="hs_role" class="hs-input" data-change="role">'+opt(ROLES,f.role)+'</select></div>'+
    (f.role==='homeowner'?'':'<div><label class="hs-label" for="hs_trade">Their trade</label><select id="hs_trade" class="hs-input" data-in="trade">'+opt(TRADES,f.trade)+'</select></div>')+'</div>'+
    '<fieldset class="hs-field"><legend class="hs-label">What can they do?</legend><div class="hs-perms">'+PERMS.map(function(p){return'<label class="hs-perm'+(f.permission===p.id?' hs-perm-on':'')+'"><input type="radio" name="hs_perm" data-change="fperm" value="'+p.id+'"'+(f.permission===p.id?' checked':'')+'><span><b>'+p.label+'</b><small>'+p.hint+'</small></span></label>'}).join('')+'</div></fieldset>'+
    '<fieldset class="hs-field"><legend class="hs-label">What can they see?</legend>'+secChecks(f.sections,'fsec')+'</fieldset>'+
    (st.err?'<p class="hs-err" role="alert">'+esc(st.err)+'</p>':'')+
    '<button type="submit" class="hs-btn hs-btn-y hs-btn-lg">Share home file</button></form>';
  return html;
}
function inviteText(c,s){
  var co=(app().company||{}).name||'Your electrical contractor';
  var secs=s.sections.map(function(id){return(secOf(id)||{}).label}).filter(Boolean).join(', ');
  return'Hi'+(s.name?' '+s.name:'')+',\n\n'+co+' has shared the electrical home file for '+(addr(c)||c.name)+' with you.\n\nYou can see: '+secs+'.\nYour access: '+permOf(s.permission).label+'.\n\nSign in with '+s.email+' to open it.\n\n'+co+((app().company||{}).phone?'\n'+app().company.phone:'');
}
function vRequests(c){
  var list=reqFor(c.id).slice().reverse();
  if(!list.length)return empty('No access requests. When someone you shared with asks for more access, or another contractor asks to see this home, it shows up here.');
  return list.map(function(r){
    return'<div class="hs-card hs-person"><div class="hs-grow"><div class="hs-strong hs-break">'+esc(r.name||r.email)+' <span class="hs-chip '+(r.status==='pending'?'hs-chip-warn':r.status==='accepted'?'hs-chip-on':'')+'">'+esc(r.status)+'</span></div><div class="hs-dim">Asked for: '+esc(permOf(r.want).label)+' · '+esc(day(r.createdAt))+'</div>'+(r.message?'<p class="hs-note">'+esc(r.message)+'</p>':'')+'</div>'+
      (r.status==='pending'?'<div class="hs-actions"><button class="hs-btn hs-btn-dark" data-act="req-yes" data-id="'+r.id+'">Accept</button><button class="hs-btn" data-act="req-no" data-id="'+r.id+'">Decline</button></div>':'')+'</div>';
  }).join('');
}
function vSuggestions(c){
  var list=sugFor(c.id).slice().reverse();
  if(!list.length)return empty('No suggestions. People with view access can flag something that needs a change, and you resolve it here.');
  return list.map(function(r){
    return'<div class="hs-card hs-person"><div class="hs-grow"><div class="hs-strong">'+esc((secOf(r.section)||{}).label||'Home file')+' <span class="hs-chip '+(r.status==='pending'?'hs-chip-warn':'hs-chip-on')+'">'+esc(r.status)+'</span></div><div class="hs-dim hs-break">'+esc(r.byName)+' · '+esc(day(r.createdAt))+'</div><p class="hs-note">'+esc(r.note)+'</p></div>'+
      '<div class="hs-actions">'+(r.status==='pending'?'<button class="hs-btn hs-btn-dark" data-act="sug-done" data-id="'+r.id+'">Mark resolved</button>':'')+'<button class="hs-btn hs-btn-ghost-red" data-act="sug-del" data-id="'+r.id+'">Delete</button></div></div>';
  }).join('');
}
function vHome(c){
  var nr=reqFor(c.id,true).length,ns=sugFor(c.id,true).length;
  var tabs=[['people','Sharing',sharesFor(c.id).length],['files','Permits & files',files(c).length],['requests','Requests',nr],['suggestions','Suggestions',ns]];
  var html='<div class="hs-wrap"><div class="hs-homehead"><div class="hs-avatar">'+esc((c.name||'?').charAt(0).toUpperCase())+'</div><div class="hs-grow"><h2 class="hs-h2">'+esc(c.name)+'</h2><div class="hs-dim">'+esc(addr(c)||'No address on file')+'</div></div></div>'+
    '<div class="hs-tabs" role="tablist">'+tabs.map(function(t){return'<button role="tab" aria-selected="'+(st.tab===t[0])+'" class="hs-tab'+(st.tab===t[0]?' hs-tab-on':'')+'" data-act="tab" data-id="'+t[0]+'">'+t[1]+(t[2]?' <span class="hs-count">'+t[2]+'</span>':'')+'</button>'}).join('')+'</div>';
  html+=st.tab==='files'?vFiles(c):st.tab==='requests'?vRequests(c):st.tab==='suggestions'?vSuggestions(c):vPeople(c);
  return html+'</div>';
}
function vPreview(c,s){
  var co=app().company||{},view=s.permission==='view';
  var pendingReq=load().requests.some(function(r){return r.shareId===s.id&&r.status==='pending'});
  var html='<div class="hs-pvbar"><div class="hs-grow"><b>Viewing as '+esc(s.name||s.email)+'</b><span> · '+esc(permOf(s.permission).label)+'</span></div><button class="hs-btn hs-btn-dark" data-act="exit-preview">Exit</button></div>'+
    '<div class="hs-wrap hs-pv"><div class="hs-pvhead"><div class="hs-dim">'+esc(co.name||'Electrical home file')+'</div><h2 class="hs-h2">'+esc(addr(c)||c.name)+'</h2><div class="hs-dim">Electrical home file for '+esc(c.name)+'</div></div>';
  if(!s.sections.length)html+=empty('No sections are shared with this person.');
  s.sections.forEach(function(id){
    var sec=secOf(id);if(!sec)return;
    html+='<section class="hs-card hs-sec"><div class="hs-sechead"><h3 class="hs-h3 hs-h3-flat">'+sec.label+'</h3><button class="hs-btn" data-act="suggest" data-id="'+id+'">Suggest a change</button></div>'+
      (st.suggest&&st.suggest.section===id?'<div class="hs-edit"><label class="hs-label" for="hs_sug">What should change?</label><textarea id="hs_sug" class="hs-input hs-ta" rows="3" data-in="sug" placeholder="Example: the pool panel was replaced in May">'+esc(st.suggest.note)+'</textarea><div class="hs-actions"><button class="hs-btn hs-btn-dark" data-act="sug-send">Send suggestion</button><button class="hs-btn" data-act="sug-cancel">Cancel</button></div></div>':'')+
      renderSection(id,c)+'</section>';
  });
  if(view)html+='<div class="hs-card hs-quick"><div class="hs-grow"><div class="hs-strong">Need to make changes yourself?</div><div class="hs-dim">'+(pendingReq?'Your request is waiting on '+esc(co.name||'the contractor')+'.':'Ask '+esc(co.name||'the contractor')+' for edit access.')+'</div></div>'+(pendingReq?'':'<button class="hs-btn hs-btn-y" data-act="req-edit">Request edit access</button>')+'</div>';
  return html+'</div>';
}
function render(){
  var root=document.getElementById('hs-root');
  if(!st.open){root.hidden=true;root.innerHTML='';return}
  root.hidden=false;
  var c=st.clientId!=null?client(st.clientId):null;
  if(st.clientId!=null&&!c){st.clientId=null;st.preview=null}
  var s=st.preview?load().shares.filter(function(x){return x.id===st.preview})[0]:null;
  if(st.preview&&!s)st.preview=null;
  var body=c?(s?vPreview(c,s):vHome(c)):vHomes();
  var keep=root.querySelector('.hs-body'),top=keep&&keep.dataset.view===viewKey()?keep.scrollTop:0;
  var act=document.activeElement&&root.contains(document.activeElement)?document.activeElement.id:'';
  root.innerHTML='<div class="hs-shell" role="dialog" aria-modal="true" aria-label="Home files"><header class="hs-top">'+
    (c&&!s?'<button class="hs-icon" data-act="back" aria-label="Back to all homes">‹</button>':'<div class="hs-logo" aria-hidden="true">HF</div>')+
    '<div class="hs-grow"><div class="hs-title">Home Files</div><div class="hs-subtitle">Preview · saved on this device, invites are not emailed yet</div></div>'+
    '<button class="hs-btn hs-btn-y" data-act="close">Close</button></header><div class="hs-body" data-view="'+viewKey()+'">'+body+'</div></div>';
  var b=root.querySelector('.hs-body');if(b)b.scrollTop=top;
  if(act){var el=document.getElementById(act);if(el)try{el.focus()}catch(e){}}
}
function viewKey(){return[st.clientId,st.preview,st.tab].join('|')}

/* ---------- actions ---------- */
function addShare(c,f){
  var email=String(f.email||'').trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return'Enter a valid email address.';
  if(sharesFor(c.id).some(function(s){return s.email.toLowerCase()===email.toLowerCase()}))return'This home is already shared with '+email+'.';
  if(!f.sections.length)return'Pick at least one section to share.';
  load().shares.push({id:uid('sh'),clientId:c.id,email:email,name:String(f.name||'').trim(),role:f.role,trade:f.role==='homeowner'?'':f.trade,permission:f.permission,sections:SECTIONS.map(function(s){return s.id}).filter(function(id){return f.sections.indexOf(id)>=0}),createdAt:new Date().toISOString()});
  save();return'';
}
function find(list,id){return list.filter(function(x){return x.id===id})[0]}
function onClick(ev){
  var t=ev.target.closest('[data-act]');if(!t)return;
  var a=t.dataset.act,id=t.dataset.id,d=load(),c=st.clientId!=null?client(st.clientId):null;
  if(a==='close'){api.close();return}
  if(a==='doc-add'){var da=app().docs;if(da&&da.add&&st.clientId!=null)da.add(st.clientId);return}
  if(a==='doc-open'){var dv=app().docs;if(dv&&dv.open)dv.open(id);return}
  if(a==='photo-open'){var pv=app().photos;if(pv&&pv.view)pv.view(id,true);return}
  if(a==='home'){st.clientId=id;st.tab='people';st.form=blankForm();st.err='';st.confirm=st.editing=st.invite=null}
  else if(a==='back'){st.clientId=null}
  else if(a==='tab'){st.tab=id}
  else if(a==='quick'&&c){var f=blankForm('homeowner');f.email=c.email;f.name=c.name;var e=addShare(c,f);if(!e)toast('Home file shared with '+c.name)}
  else if(a==='ask-remove'){st.confirm=id}
  else if(a==='cancel-remove'){st.confirm=null}
  else if(a==='remove'){d.shares=d.shares.filter(function(x){return x.id!==id});st.confirm=null;save();toast('Access removed')}
  else if(a==='edit'){st.editing=st.editing===id?null:id;st.invite=null}
  else if(a==='edit-done'){st.editing=null}
  else if(a==='invite'){st.invite=st.invite===id?null:id;st.editing=null}
  else if(a==='invite-close'){st.invite=null}
  else if(a==='copy'){var ta=document.getElementById('inv_'+id);if(ta){ta.focus();ta.select();var ok=function(){toast('Invite text copied')};try{navigator.clipboard.writeText(ta.value).then(ok,function(){try{document.execCommand('copy')&&ok()}catch(e){}})}catch(e){try{document.execCommand('copy')&&ok()}catch(e2){}}}return}
  else if(a==='preview'){st.preview=id;st.suggest=null}
  else if(a==='exit-preview'){st.preview=null;st.suggest=null}
  else if(a==='suggest'){st.suggest={section:id,note:''}}
  else if(a==='sug-cancel'){st.suggest=null}
  else if(a==='sug-send'){var s=find(d.shares,st.preview),note=(st.suggest&&st.suggest.note||'').trim();if(!s||!note)return;d.suggestions.push({id:uid('sg'),clientId:s.clientId,section:st.suggest.section,note:note,byName:s.name||s.email,status:'pending',createdAt:new Date().toISOString()});st.suggest=null;save();toast('Suggestion sent')}
  else if(a==='req-edit'){var s2=find(d.shares,st.preview);if(!s2)return;d.requests.push({id:uid('rq'),clientId:s2.clientId,shareId:s2.id,email:s2.email,name:s2.name,want:s2.role==='homeowner'?'edit_all':'edit_own_trade',message:'',status:'pending',createdAt:new Date().toISOString()});save();toast('Edit access requested')}
  else if(a==='req-yes'||a==='req-no'){var r=find(d.requests,id);if(!r)return;r.status=a==='req-yes'?'accepted':'declined';r.respondedAt=new Date().toISOString();if(a==='req-yes'){var sh=find(d.shares,r.shareId);if(sh)sh.permission=r.want}save();toast(a==='req-yes'?'Request accepted':'Request declined')}
  else if(a==='sug-done'){var g=find(d.suggestions,id);if(g){g.status='resolved';g.resolvedAt=new Date().toISOString();save()}}
  else if(a==='sug-del'){d.suggestions=d.suggestions.filter(function(x){return x.id!==id});save()}
  else return;
  render();
}
function onInput(ev){
  var t=ev.target,k=t.dataset.in;if(!k)return;
  if(k==='email'||k==='name'||k==='trade'){st.form[k]=t.value;return}
  if(k==='sug'){if(st.suggest)st.suggest.note=t.value;return}
  if(t.type!=='checkbox')return;
  var arr;
  if(k==='fsec')arr=st.form.sections;
  else if(k.indexOf('esec:')===0){var s=find(load().shares,k.slice(5));if(!s)return;arr=s.sections}
  if(!arr)return;
  var i=arr.indexOf(t.value);
  if(t.checked&&i<0)arr.push(t.value);if(!t.checked&&i>=0)arr.splice(i,1);
  if(k!=='fsec'){var s3=find(load().shares,k.slice(5));s3.sections=SECTIONS.map(function(x){return x.id}).filter(function(x){return arr.indexOf(x)>=0});save()}
}
function onChange(ev){
  var t=ev.target,k=t.dataset.change;if(!k)return;
  if(k==='role'){var r=roleOf(t.value);st.form.role=r.id;st.form.sections=r.defaults.slice();render()}
  else if(k==='fperm'){st.form.permission=t.value;render()}
  else if(k==='perm'){var s=find(load().shares,t.dataset.id);if(s){s.permission=t.value;save();toast('Access updated')}}
}
function onSubmit(ev){
  if(!ev.target.matches('[data-form="share"]'))return;
  ev.preventDefault();
  var c=client(st.clientId);if(!c)return;
  var email=st.form.email;
  st.err=addShare(c,st.form);
  if(!st.err){st.form=blankForm();toast('Home file shared with '+email.trim())}
  render();
  if(st.err){var el=document.getElementById('hs_email');if(el)el.focus()}
}
var lastFocus=null;
var api={
  open:function(clientId){lastFocus=document.activeElement;st.open=true;st.preview=null;st.suggest=null;st.err='';st.clientId=clientId!=null&&client(clientId)?clientId:null;st.tab='people';st.form=blankForm();render();var b=document.querySelector('#hs-root [data-act="close"]');if(b)b.focus()},
  close:function(){st.open=false;render();if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}},
  refresh:function(){if(st.open)render()}
};
window.__homeShare=api;
function boot(){
  var root=document.createElement('div');root.id='hs-root';root.className='hs-ov';root.hidden=true;document.body.appendChild(root);
  root.addEventListener('click',onClick);root.addEventListener('input',onInput);root.addEventListener('change',onChange);root.addEventListener('submit',onSubmit);
  root.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Escape'){if(st.preview){st.preview=null;render()}else api.close()}});
}
if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);
})();
