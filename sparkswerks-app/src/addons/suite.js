// Worksheets and Settings.
//
// Plain JavaScript, not React. It was first written directly on the hosted
// preview page and is kept here unchanged in structure so the codebase and the
// preview stay the same. It draws its own full-screen overlay and talks to the
// React app through two globals:
//   window.__ssw      current app data and setters (set in SparkswerksBusinessSuite.tsx)
//   window.__sswList  editable option lists (see src/lib/lists.js)
// It must load before the React app; src/main.jsx imports it first.
import { plainCollection, sharedOn } from '../lib/shared.js';

(function(){
'use strict';
/* ---------- storage ---------- */
var SKEY='sparkswerks.v1.suiteSettings',WKEY='sparkswerks.v1.worksheets';
function rd(k){try{return JSON.parse(window.localStorage.getItem(k)||'null')}catch(e){return null}}
function wr(k,v){try{window.localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function clone(o){return JSON.parse(JSON.stringify(o))}
function uid(p){return p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function num(v){var n=parseFloat(v);return isFinite(n)?n:0}
function money(n){n=num(n);return(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function day(iso){if(!iso)return'';var p=String(iso).slice(0,10).split('-');var d=new Date(+p[0],(+p[1]||1)-1,+p[2]||1);return isNaN(d)?'':d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function app(){return window.__ssw||{}}
var toastTimer=null;
function toast(m){
  var el=document.getElementById('hs-toast');
  if(!el){el=document.createElement('div');el.id='hs-toast';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.appendChild(el)}
  el.textContent=m;el.className='hs-toast-on';
  clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.className='';el.textContent=''},2600);
}
window.__hsToast=toast;
function refreshApp(){var a=app();if(typeof a.refresh==='function')a.refresh()}
function setApp(key,setter,val){var a=app();a[key]=val;if(typeof a[setter]==='function')a[setter](val)}

/* ---------- worksheet templates (from the HouseFilez worksheets) ---------- */
function L(s){return s?s.split('|'):[]}
function I(rows){return rows.map(function(r){var o={name:r[0]};if(r[1]){o.subLabel=r[1];o.subOptions=L(r[2])}if(r[3]){o.sub2Label=r[3];o.sub2Options=L(r[4])}return o})}
var ACTIONS='Add|Repair|Replace|Install|Maintain';
var STATUSES='Complete|Incomplete — schedule next visit|Ready for Rough Inspection|Ready for Partial Inspection|Ready for Temp/Perm Inspection|Ready for Final|Schedule Consultation';
var BOXES='1-Gang Box|2-Gang Box|3-Gang Box|4-Gang Box|5-Gang Box|6-Gang Box';
var LVWIRE='22-4|22-6|22-8|20-2|20-4|20-6|20-8|18-2|18-4|16-2|16-4|14-2|14-3|12-2|12-3|12-4|10-2|10-3|8-2|8-3|6-2|6-3|4-2|4-3|2-2|2-3|1-1-1|1/0-1/0-1/0|2/0-2/0-2/0-#6|4/0-4/0-4/0-4/0-#4';
var LVTYPES='Romex|SE|SER|THHN|XHW|SJO|SOOW|Landscape|Cat5|Cat6|RG6Q|RG6|Shielded';
var SIZES='1"|2"|3"|4"|5"|6"|8"|10"|12"|14"';
var COLORS='White|Light Almond|Ivory|Gray|Black|Brown';
var RBRANDS='Halo|Juno|Elco|Nora|WAC|Visual Comfort|Lutron';
var CSIZE='1/2"|3/4"|1"|1-1/4"|1-1/2"|2"|3"|4"';
var ALARM=['Brand & Model','Kidde Hardwired|Kidde Wireless|BRK Hardwired|BRK Wireless|Ring Wired|Ring Wireless','Alarm Type','Smoke Alarm|Smoke Carbon Combo|Heat|Smoke & Flame Dual Detection'];
var DEFAULTS={
electrical:{id:'electrical',name:'Electrical',builtin:true,
 items:I([
  ['Outlet','Outlet Type','15A Duplex|15A GFCI|Floor Outlet|20A Duplex|20A GFCI|USB Combo|Range|Dryer|TR-WR 15A Duplex|TR-WR 15A GFCI|220V 15A|220V 20A'],
  ['Switch','Switch Type','Single Pole|3 Way|4 Way|SP Decora|3 Way Decora|4 Way Decora|Timer|Motion Sensor|Fan Control|Lutron 153P|Lutron Diva|Lutron Maestro|Lutron Caseta PD5|Lutron Caseta PD6|Lutron Caseta PD-5NE|Lutron Caseta PD-6WCL|Lutron RadioRA'],
  ['Smoke Alarm'].concat(ALARM),['Combo Alarm'],
  ['Recess Light','Brand','Halo|Lithonia|Nora|Visual Comfort|Lutron|Juno|Elco|WAC','Size',SIZES],
  ['Wafer Light','Brand','Halo|Juno|Elco|Lithonia|Rab|Kichler|Maxxima|Luxrite|Nora|Visual Comfort|Lutron|WAC','Size',SIZES],
  ['Interior Light','Fixture Type','Flush Mount|Semi-Flush|Pendant|Chandelier|Sconce|Vanity Bar|Track Head|Monorail|Picture Light|Cove / LED Tape|Under-Cabinet|Closet LED'],
  ['Exterior Light','Fixture Type','Wall Lantern|Hanging Lantern|Post Light|Soffit Recess|Step Light|Gooseneck|String Light Run'],
  ['Landscape Light','Fixture Type','Path Light|Up Light|Well Light|Hardscape|Deck Light|Transformer|Photocell / Timer'],
  ['Flood Light','Style','Single Head|Double Head|Triple Head|Motion|Dusk to Dawn'],
  ['Ceiling Fan','Mount','Standard|Downrod|Sloped Ceiling|Fan w/ Light|Remote Kit'],
  ['Exhaust Fan','Type','Bath Fan|Bath Fan w/ Light|Bath Fan w/ Heater|Humidity Sensing|Inline'],
  ['Chandelier Lift'],['Doorbell'],['Chime'],['Doorbell Button'],['Indoor Panel'],['Outdoor Panel'],['Sub Panel'],['Whole-Home Surge Protector'],['A/C Disconnect'],['200A Meter'],['320A Meter'],['Pool Panel'],['Pool / Spa Bond'],
  ['EV Charger','Brand','Tesla Wall Connector|ChargePoint|Emporia|JuiceBox|Wallbox|NEMA 14-50 Outlet'],
  ['Generator Inlet / Interlock'],['Sauna / Steam Unit'],
  ['Low Voltage Drop','Cable','Cat6|Cat6 Shielded|RG6Q|Fiber|Speaker Wire|18-2 LV']]),
 actions:L(ACTIONS),statuses:L(STATUSES),
 workTypes:L('Service|Remodel|Addition|New Construction|Maintenance|Service Upgrade|Pool & Spa|Gate & Access Controls'),
 quickAdds:['Outlet','Switch'],
 boxSizes:L(BOXES),
 wireSizes:L('22-4|22-6|22-8|20-2|20-4|20-6|20-8|18-2|18-4|18-6|18-8|16-2|16-4|16-6|16-8|14-2|14-3|12-2|12-3|12-4|10-2|10-3|8-2|8-3|6-2|6-3|4-2|4-3|2-2|2-3|1-2|1-3|1/0-2|1/0-3|2/0-2|2/0-3|4/0-2|4/0-3'),
 wireTypes:L('Romex|UF|SE|SER|MC|THHN|XHHW|SJO|SOOW|Landscape|Cat5|Cat6|RG6Q|RG6|Shielded'),
 stock:I([
  ['Outlet','Color',COLORS+'|Red|Orange','Style','Single|Duplex|GFCI|USB Combo|Floor Single Round|Floor Duplex Round|Floor Single Rectangle|Floor Duplex Rectangle'],
  ['Switch','Color',COLORS,'Type','Single Pole|3 Way|4 Way|SP Decora|3 Way Decora|4 Way Decora|Timer|Motion|Fan Control'],
  ['Dimmer','Brand','Lutron Diva|Lutron Maestro|Lutron Caseta|Lutron RadioRA|Leviton|Legrand','Type','Single Pole|3 Way|ELV|MLV|0-10V'],
  ['Coverplate','Color',COLORS+'|Stainless|Screwless White|Screwless Black','Style','Single|Duplex|Decora 1G|Decora 2G|Decora 3G|Decora 4G|Jumbo|Weatherproof In-Use'],
  ['Specialty Box','Type','1G Old Work|2G Old Work|4" Square|4-11/16 Square|Pancake|Fan-Rated Brace Box|FS Weatherproof|Floor Box Kit|Mud Ring 1G|Mud Ring 2G'],
  ['Breaker','Type','Standard 1-Pole|Standard 2-Pole|AFCI|GFCI|Dual Function|Tandem','Amps','15A|20A|25A|30A|40A|50A|60A|70A|100A|125A|150A|200A'],
  ['Panel Accessory','Type','Ground Bar Kit|Neutral Bar|Filler Plate|Hub|Surge Protector|Panel Lock Kit'],
  ['Recess Housing','Brand',RBRANDS,'Size','2"|3"|4"|6"'],['Recess Trim','Brand',RBRANDS,'Size','2"|3"|4"|6"'],
  ['Bulb / Lamp','Type','A19|BR30|BR40|PAR20|PAR30|PAR38|MR16|Candelabra|G9|LED Retrofit','Color Temp','2700K|3000K|3500K|4000K|5000K'],
  ['LED Tape','Type','Indoor|Outdoor IP65|RGBW|Tunable White','Per Ft / Roll','Per Foot|16ft Roll|32ft Roll'],
  ['LED Driver','Wattage','24W|60W|96W|150W|300W','Voltage','12V|24V'],
  ['Under-Cabinet Light','Length','12"|18"|24"|36"|42"'],
  ['Fan Accessory','Type','Fan Brace|Downrod 12"|Downrod 18"|Downrod 24"|Downrod 36"|Downrod 48"|Downrod 72"|Remote Kit|Sloped Ceiling Adapter'],
  ['Wire Connectors','Type','Yellow Wire Nut|Red Wire Nut|Blue Wire Nut|Gray Wire Nut|Wago 2-Port|Wago 3-Port|Wago 5-Port|Crimp Sleeve|Split Bolt'],
  ['Cable Connectors','Type','NM 1/2"|NM 3/4"|NM 1/2" Push-In Button|NM 3/4" Push-In Button|MC 3/8"|MC Duplex|2-Screw 1/2"|2-Screw 3/4"|SE Connector'],
  ['Staples & Straps','Type','NM Staple|Stack-It|1/2" Strap|3/4" Strap|1" Strap|2" Strap|Zip Tie Bundle'],
  ['Conduit','Type','EMT|PVC Sch 40|PVC Sch 80|Flex FMC|Liquid-Tight|ENT Smurf','Size',CSIZE],
  ['Conduit Fitting','Type','EMT Coupling|EMT Connector|PVC Coupling|PVC 90|PVC LB|Liquid-Tight Connector|Strut Strap','Size',CSIZE],
  ['Grounding','Type','Ground Rod 8ft|Ground Rod Clamp|Water Bond Clamp|#6 Bare Copper (ft)|#4 Bare Copper (ft)|Intersystem Bridge'],
  ['Service Part','Type','Weatherhead|Riser Mast|Meter Base 200A|Meter Base 320A|Hub|Sill Plate|Duct Seal'],
  ['Low Voltage','Type','Cat6 Jack|Keystone Plate 1-Port|Keystone Plate 2-Port|Keystone Plate 4-Port|Keystone Plate 6-Port|RG6 Compression End|HDMI Plate|LV Ring 1G|LV Ring 2G'],
  ['Consumables','Type','Electrical Tape|Duct Seal|Fire Caulk|Silicone|Wire Lube|Tapcon Kit|Screw Assortment|Sawzall Blade|Hole Saw'],
  ['Panel','Type','Main 100A|Main 150A|Main 200A|Sub 60A|Sub 100A|Sub 125A|Sub 200A|Pool Panel|Outdoor Main','Brand','Square D QO|Square D Homeline|Eaton BR|Eaton CH|Siemens|GE'],
  ['Smoke Alarm'].concat(ALARM)])},
gates:{id:'gates',name:'Gates & Access',builtin:true,
 items:I([['Gate Operator','Gate Type','Swing Arm|Slide|Barrier Arm|Pedestrian'],['Keypad'],['Card Reader'],['Telephone Entry'],['Intercom'],['Loop Detector'],['Underground Loop'],['Photo Eye'],['Safety Edge'],['Receiver / Remotes'],['Mag Lock'],['Electric Strike'],['Gate Camera']]),
 actions:L(ACTIONS),statuses:L(STATUSES),workTypes:L('Service|Remodel|Addition|New Construction|Maintenance|Warranty'),quickAdds:[],
 boxSizes:L(BOXES),wireSizes:L(LVWIRE),wireTypes:L(LVTYPES),stock:[]},
av:{id:'av',name:'Audio Visual',builtin:true,
 items:I([['TV Mount','Size','Up to 55"|56–75"|76"+|Articulating'],['Speaker','Speaker Type','In-Ceiling|In-Wall|Outdoor|Soundbar|Subwoofer'],['Receiver / Amp'],['Network Switch'],['WiFi Access Point'],['Prewire Drop','Cable','Cat6|RG6|Speaker Wire|HDMI|Fiber'],['Equipment Rack'],['Streaming Device'],['Universal Remote'],['Projector'],['Screen']]),
 actions:L(ACTIONS),statuses:L(STATUSES),workTypes:L('Service|Remodel|Addition|New Construction|Maintenance|Warranty'),quickAdds:[],
 boxSizes:L(BOXES),wireSizes:L(LVWIRE),wireTypes:L(LVTYPES),stock:[]}
};

/* ---------- settings + app option lists ---------- */
var settings=rd(SKEY);if(!settings||typeof settings!=='object')settings={};
if(!settings.lists||typeof settings.lists!=='object')settings.lists={};
if(!settings.templates||typeof settings.templates!=='object')settings.templates={};
Object.keys(DEFAULTS).forEach(function(k){if(!settings.templates[k])settings.templates[k]=clone(DEFAULTS[k])});
if(settings.laborRate==null)settings.laborRate='';
function saveSettings(){wr(SKEY,settings)}
// [key, title, hint, group]. A list shows in Settings once the app has asked for it with __sswList.
var listDefaults={},LISTS=[
 ['itemTypes','Item types','Kinds of price-list item, such as Service or Material','Sales & clients'],
 ['itemUnits','Units','What a price is per: each, hour, foot','Sales & clients'],
 ['paymentTerms','Payment terms','The days until due come from the number in the name. "Net 45" is 45 days; no number means due on receipt','Sales & clients'],
 ['paymentMethods','Payment methods','Offered when you record a payment','Sales & clients'],
 ['clientTypes','Client types','Residential, Commercial and so on','Sales & clients'],
 ['leadSources','How clients found you','Offered on the client form','Sales & clients'],
 ['noteTypes','Client note types','Offered when you log a note on a client','Sales & clients'],
 ['documentTypes','File types','Kinds of file on a client record: permit, inspection report, plans','Sales & clients'],
 ['defaultRooms','Rooms on a new inspection','The room list every new inspection starts with','Room-by-room audit'],
 ['switchModels','Switch & dimmer models','Offered when you add a control to a room','Room-by-room audit'],
 ['colors','Device colors','Colors for receptacles, switches and controls','Room-by-room audit'],
 ['fixtureTypes','Fixture types','Offered when you add a fixture to a room','Room-by-room audit'],
 ['panelBrands','Panel & breaker brands','Equipment label choices on panels and disconnects','Panels & equipment'],
 ['circuitSizes','Panel sizes (circuits)','Number of circuit spaces in a panel','Panels & equipment'],
 ['mainBreakerSizes','Main breaker sizes (amps)','Main breaker choices on panels','Panels & equipment'],
 ['busRatings','Bus ratings (amps)','Bus rating choices on panels','Panels & equipment'],
 ['breakerSizes','Breaker sizes (amps)','Circuit breaker sizes in panel directories','Panels & equipment'],
 ['breakerTypes','Breaker types','Standard, AFCI, GFCI and so on, in panel directories','Panels & equipment'],
 ['disconnectAmps','Disconnect sizes (amps)','Main disconnect ratings','Panels & equipment'],
 ['aicRatings','AIC ratings','Interrupting ratings on main disconnects','Panels & equipment'],
 ['torque','Torque values','Torque check choices on panels and disconnects','Panels & equipment'],
 ['equipmentVolts','Equipment voltages','Voltage choices in the equipment log','Panels & equipment']];
window.__sswList=function(key,def){
  listDefaults[key]=def.slice();
  var s=settings.lists[key];
  if(!Array.isArray(s)||!s.length)s=settings.lists[key]=def.slice();
  return s;
};
window.__sswList('fixtureTypes',['3" Recess','4" Recess','6" Recess','Eyeball','Specialty','Lamp']);
// Worksheets are shared between devices when sign-in is on (see src/lib/shared.js);
// otherwise they stay on this device.
var wsStore=null,worksheets;
if(sharedOn){
  // A fresh copy from the server replaces the list. The list view redraws; an open
  // worksheet is left alone so typing is not interrupted.
  wsStore=plainCollection('worksheets',function(rows){worksheets=rows;if(typeof st!=='undefined'&&st&&st.open&&!st.wsId&&st.view==='worksheets'&&typeof render==='function')render()});
  worksheets=wsStore.get();
}else{worksheets=rd(WKEY);if(!Array.isArray(worksheets))worksheets=[]}
function saveWs(){if(wsStore)wsStore.set(worksheets);else wr(WKEY,worksheets)}
function tpl(id){return settings.templates[id]||settings.templates.electrical}
function tplList(){return Object.keys(settings.templates).map(function(k){return settings.templates[k]})}

/* ---------- worksheet math ---------- */
function mins(t){var m=/^(\d{1,2}):(\d{2})$/.exec(t||'');return m?+m[1]*60+ +m[2]:null}
function laborOf(w){
  var a=mins(w.start),b=mins(w.finish);
  if(a==null||b==null||b<=a)return{hours:0,lunch:false,manHours:0,amount:0};
  var span=b-a,lunch=!w.noLunch&&span>300;if(lunch)span-=30;
  var hours=span/60,crew=Math.max(1,Math.round(num(w.crew))||1);
  return{hours:hours,lunch:lunch,manHours:hours*crew,amount:hours*crew*num(w.rate)};
}
function matLine(m){
  if(m.kind==='wire')return num(m.feet)*num(m.perFoot);
  var t=num(m.qty)*num(m.price);
  if(m.kind==='stock')t*=1+num(m.markup)/100;
  return t;
}
function totals(w){var l=laborOf(w),m=(w.materials||[]).reduce(function(a,x){return a+matLine(x)},0);return{labor:l,materials:m,total:l.amount+m}}
function matName(m){
  if(m.kind==='box')return m.size||'Box';
  if(m.kind==='wire')return[m.size,m.type].filter(Boolean).join(' ')||'Wire';
  return[m.name,m.subType,m.subType2].filter(Boolean).join(' · ')||'Material';
}
function itemName(i){return[i.item,i.subType,i.subType2].filter(Boolean).join(' · ')||'Item'}
/* What a filed worksheet bills: labour as one line, then each material. */
function invoiceDraft(w){
  var t=tpl(w.templateId),l=laborOf(w),crew=Math.max(1,Math.round(num(w.crew))||1),lines=[];
  var work=(w.items||[]).map(function(i){return(i.action?i.action+' ':'')+(num(i.qty)||1)+' \u00d7 '+itemName(i)+(i.location?' ('+i.location+')':'')}).join('; ');
  if(l.manHours>0)lines.push({name:'Labor',description:[day(w.date),crew>1?crew+' techs \u00d7 '+l.hours.toFixed(2)+' hrs':'',work].filter(Boolean).join(' \u00b7 '),qty:Math.round(l.manHours*100)/100,rate:num(w.rate),taxable:false});
  else if(work)lines.push({name:'Work performed',description:[day(w.date),work].filter(Boolean).join(' \u00b7 '),qty:1,rate:0,taxable:false});
  (w.materials||[]).forEach(function(m){
    if(m.kind==='wire'){if(num(m.feet)>0)lines.push({name:matName(m)+' wire',description:'Per foot',qty:num(m.feet),rate:num(m.perFoot),taxable:true});return}
    var rate=num(m.price)*(m.kind==='stock'?1+num(m.markup)/100:1);
    if(!num(m.qty)&&!rate&&matName(m)==='Material')return;
    lines.push({name:matName(m),description:'',qty:num(m.qty)||1,rate:Math.round(rate*100)/100,taxable:true});
  });
  return{worksheetId:w.id,clientId:w.clientId,clientName:w.clientName,title:t.name+' worksheet'+(w.po?' \u00b7 PO '+w.po:''),memo:'From '+t.name+' worksheet, '+day(w.date)+(w.tech?', tech '+w.tech:''),lines:lines};
}
function newWs(tid){
  var t=tpl(tid),c=app().activeClient;
  return{id:uid('ws'),templateId:t.id,po:'',date:today(),start:'',finish:'',noLunch:false,crew:'1',tech:'',clientId:c?c.id:'',clientName:c?c.name:'',workType:t.workTypes[0]||'',items:[],materials:[],statuses:[],notes:'',rate:settings.laborRate||'',status:'draft',createdAt:new Date().toISOString()};
}
function applyInventory(w,sign){
  var inv=Array.isArray(app().inventory)?app().inventory.slice():[],hit=false;
  (w.materials||[]).forEach(function(m){
    if(m.invId==null)return;
    inv=inv.map(function(r){if(String(r.id)!==String(m.invId))return r;hit=true;return Object.assign({},r,{qty:Math.max(0,num(r.qty)+sign*num(m.qty))})});
  });
  if(hit)setApp('inventory','setInventory',inv);
  return hit;
}

/* ---------- job photos (kept by the app, see src/lib/photos.js) ---------- */
function P(){return app().photos||null}
function wsPhotos(w){var ph=P();return ph&&w?ph.list(ph.worksheet(w.id)):[]}
function photoGrid(list){
  var ph=P();if(!ph||!list.length)return'';
  return'<div class="sx-photos">'+list.map(function(p,i){var u=ph.url(p.id);
    return'<button type="button" class="sx-photo" data-act="photo-view" data-id="'+esc(p.id)+'" aria-label="Photo '+(i+1)+(p.caption?': '+esc(p.caption):'')+'">'+(u?'<img src="'+esc(u)+'" alt="">':'<span class="sx-photo-wait">'+(u===''?'Not on this device':'Loading…')+'</span>')+(p.caption?'<span class="sx-photo-cap">'+esc(p.caption)+'</span>':'')+'</button>'}).join('')+'</div>';
}

/* ---------- small html helpers ---------- */
function bid(b){return'sx_'+b.replace(/[^\w]/g,'_')}
function fld(label,inner,cls){return'<div class="sx-f'+(cls?' '+cls:'')+'">'+label+inner+'</div>'}
function inp(bind,val,label,o){o=o||{};var id=bid(bind);
  return fld('<label class="hs-label" for="'+id+'">'+esc(label)+'</label>','<input id="'+id+'" class="hs-input" data-bind="'+esc(bind)+'" type="'+(o.type||'text')+'" value="'+esc(val)+'"'+(o.mode?' inputmode="'+o.mode+'"':'')+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+(o.list?' list="'+o.list+'"':'')+(o.dis?' disabled':'')+' autocomplete="off">',o.cls)}
function sel(bind,opts,val,label,o){o=o||{};var id=bid(bind),has=false;
  var h=opts.map(function(x){var v=typeof x==='string'?x:x[0],l=typeof x==='string'?x:x[1];if(String(v)===String(val))has=true;return'<option value="'+esc(v)+'"'+(String(v)===String(val)?' selected':'')+'>'+esc(l)+'</option>'}).join('');
  if(!has&&val!==''&&val!=null)h='<option value="'+esc(val)+'" selected>'+esc(val)+'</option>'+h;
  if(o.blank!=null)h='<option value=""'+(val===''||val==null?' selected':'')+'>'+esc(o.blank)+'</option>'+h;
  return fld('<label class="hs-label" for="'+id+'">'+esc(label)+'</label>','<select id="'+id+'" class="hs-input" data-bind="'+esc(bind)+'"'+(o.dis?' disabled':'')+'>'+h+'</select>',o.cls)}
function empty(t){return'<p class="hs-empty">'+t+'</p>'}

/* ---------- state ---------- */
var st={open:false,view:'worksheets',wsId:null,filter:'all',picking:false,confirm:null,tab:'company',tplId:'electrical',openSet:{},co:null,photoBusy:''};
function ws(){return worksheets.filter(function(w){return w.id===st.wsId})[0]}

/* ---------- worksheets: list ---------- */
function vList(){
  var list=worksheets.filter(function(w){return st.filter==='all'||w.templateId===st.filter}).sort(function(a,b){return(b.date||'').localeCompare(a.date||'')||(b.createdAt||'').localeCompare(a.createdAt||'')});
  var h='<div class="hs-wrap"><div class="sx-bar"><h2 class="hs-h2">Worksheets</h2><button class="hs-btn hs-btn-y" data-act="pick">New worksheet</button></div>';
  if(st.picking)h+='<div class="hs-card"><div class="hs-strong">Which worksheet?</div><div class="hs-actions">'+tplList().map(function(t){return'<button class="hs-btn hs-btn-dark" data-act="new" data-id="'+esc(t.id)+'">'+esc(t.name)+'</button>'}).join('')+'<button class="hs-btn" data-act="pick">Cancel</button></div></div>';
  h+='<div class="sx-chips">'+[{id:'all',name:'All'}].concat(tplList()).map(function(t){return'<button class="sx-chipbtn'+(st.filter===t.id?' sx-chipbtn-on':'')+'" data-act="filter" data-id="'+esc(t.id)+'" aria-pressed="'+(st.filter===t.id)+'">'+esc(t.name)+'</button>'}).join('')+'</div>';
  if(!list.length)return h+empty(worksheets.length?'No worksheets of this type yet.':'No worksheets yet. Start one for today’s job with New worksheet.')+'</div>';
  list.forEach(function(w){
    var t=totals(w);
    h+='<button class="hs-card hs-home" data-act="open-ws" data-id="'+w.id+'"><div class="hs-grow"><div class="hs-strong">'+esc(w.clientName||'No client')+(w.po?' <span class="hs-dim">PO '+esc(w.po)+'</span>':'')+'</div><div class="hs-dim">'+esc(day(w.date))+' · '+esc(tpl(w.templateId).name)+(w.workType?' · '+esc(w.workType):'')+'</div><div class="hs-chips"><span class="hs-chip '+(w.status==='filed'?'hs-chip-on':'hs-chip-warn')+'">'+(w.status==='filed'?'Filed':'Draft')+'</span><span class="hs-chip">'+w.items.length+' item'+(w.items.length===1?'':'s')+'</span>'+(wsPhotos(w).length?'<span class="hs-chip">'+wsPhotos(w).length+' photo'+(wsPhotos(w).length===1?'':'s')+'</span>':'')+(w.invoiceId?'<span class="hs-chip hs-chip-on">Invoiced '+esc(w.invoiceNumber||'')+'</span>':'')+'</div></div><div class="hs-amt hs-strong">'+money(t.total)+'</div></button>';
  });
  return h+'</div>';
}

/* ---------- worksheets: editor ---------- */
function vEdit(w){
  var t=tpl(w.templateId),dis=w.status==='filed',d={dis:dis};
  var all=app().clients||[];
  var clients=all.map(function(c){var g=c.contractorId!==''&&c.contractorId!=null?all.filter(function(x){return x.kind==='contractor'&&String(x.id)===String(c.contractorId)})[0]:null;return[String(c.id),c.name+(c.kind==='contractor'?' (contractor)':g?' \u2014 '+g.name:'')]});
  var rooms=(app().rooms||[]).map(function(r){return r.name}).filter(Boolean);
  var h='<div class="hs-wrap"><div class="sx-bar"><div><h2 class="hs-h2">'+esc(t.name)+' worksheet</h2><div class="hs-dim">'+(dis?'Filed '+esc(day(w.filedAt))+'. Reopen to change it.':'Draft · saves as you type')+'</div></div><span class="hs-chip '+(dis?'hs-chip-on':'hs-chip-warn')+'">'+(dis?'Filed':'Draft')+'</span></div>';
  h+='<datalist id="sx_rooms">'+rooms.map(function(r){return'<option value="'+esc(r)+'">'}).join('')+'</datalist>';
  /* job */
  h+='<section class="hs-card"><h3 class="hs-h3 sx-h3">Job</h3><div class="sx-grid">'+
    sel('ws.clientId',clients,String(w.clientId||''),'Client',{blank:w.clientId===''&&w.clientName?w.clientName:'Choose a client',dis:dis,cls:'sx-wide'})+
    inp('ws.date',w.date,'Work date',{type:'date',dis:dis})+
    sel('ws.workType',t.workTypes,w.workType,'Work type',d)+
    inp('ws.po',w.po,'PO / job number',d)+
    inp('ws.tech',w.tech,'Technician',d)+
    inp('ws.start',w.start,'Start',{type:'time',dis:dis})+
    inp('ws.finish',w.finish,'Finish',{type:'time',dis:dis})+
    inp('ws.crew',w.crew,'Techs on job',{mode:'numeric',dis:dis})+
    inp('ws.rate',w.rate,'Labor rate ($/hr)',{mode:'decimal',dis:dis})+
    '</div><label class="hs-check sx-inline"><input type="checkbox" data-bind="ws.noLunch"'+(w.noLunch?' checked':'')+(dis?' disabled':'')+'><span><b>No lunch taken</b><small>Otherwise 30 minutes come off days over 5 hours</small></span></label></section>';
  /* items */
  h+='<section class="hs-card"><h3 class="hs-h3 sx-h3">Work performed</h3>';
  if(!w.items.length)h+=empty('Nothing added yet.');
  w.items.forEach(function(it,i){
    var def=t.items.filter(function(x){return x.name===it.item})[0]||{},b='wsi.'+i+'.';
    h+='<div class="sx-line"><div class="sx-grid">'+
      sel(b+'item',t.items.map(function(x){return x.name}),it.item,'Item',{blank:'Choose an item',dis:dis,cls:'sx-wide'})+
      (def.subOptions&&def.subOptions.length?sel(b+'subType',def.subOptions,it.subType||'',def.subLabel||'Type',{blank:'—',dis:dis}):'')+
      (def.sub2Options&&def.sub2Options.length?sel(b+'subType2',def.sub2Options,it.subType2||'',def.sub2Label||'Option',{blank:'—',dis:dis}):'')+
      sel(b+'action',t.actions,it.action||'','Action',d)+
      inp(b+'qty',it.qty,'Qty',{mode:'numeric',dis:dis,cls:'sx-narrow'})+
      inp(b+'location',it.location||'','Location',{list:'sx_rooms',ph:'Room or area',dis:dis})+
      inp(b+'desc',it.desc||'','Notes',{dis:dis,cls:'sx-wide'})+
      '</div>'+(dis?'':'<button class="hs-btn hs-btn-ghost-red sx-del" data-act="del-item" data-id="'+i+'">Remove</button>')+'</div>';
  });
  if(!dis)h+='<div class="hs-actions">'+(t.quickAdds||[]).filter(function(q){return t.items.some(function(x){return x.name===q})}).map(function(q){return'<button class="hs-btn" data-act="add-item" data-id="'+esc(q)+'">+ '+esc(q)+'</button>'}).join('')+'<button class="hs-btn hs-btn-dark" data-act="add-item" data-id="">Add item</button></div>';
  h+='</section>';
  /* materials */
  var inv=(app().inventory||[]).filter(function(r){return r&&r.name});
  h+='<section class="hs-card"><h3 class="hs-h3 sx-h3">Materials</h3>';
  if(!w.materials.length)h+=empty('No materials added yet.');
  w.materials.forEach(function(m,i){
    var b='wsm.'+i+'.',g='';
    if(m.kind==='box')g=sel(b+'size',t.boxSizes,m.size||'','Box',{dis:dis,cls:'sx-wide'})+inp(b+'qty',m.qty,'Qty',{mode:'numeric',dis:dis})+inp(b+'price',m.price,'Price each',{mode:'decimal',dis:dis});
    else if(m.kind==='wire')g=sel(b+'size',t.wireSizes,m.size||'','Wire size',d)+sel(b+'type',t.wireTypes,m.type||'','Wire type',d)+inp(b+'feet',m.feet,'Feet',{mode:'decimal',dis:dis})+inp(b+'perFoot',m.perFoot,'Price per foot',{mode:'decimal',dis:dis});
    else if(m.kind==='stock'){
      var opts=inv.map(function(r){return['inv:'+r.id,r.name+' (inventory, '+num(r.qty)+' on hand)']}).concat(t.stock.map(function(x){return['tpl:'+x.name,x.name]}));
      var cur=m.invId!=null?'inv:'+m.invId:m.name?'tpl:'+m.name:'';
      var def=m.invId==null?(t.stock.filter(function(x){return x.name===m.name})[0]||{}):{};
      if(cur&&!opts.some(function(o){return o[0]===cur}))opts.unshift([cur,m.name]);
      g=sel(b+'pick',opts,cur,'Stock item',{blank:'Choose stock',dis:dis,cls:'sx-wide'})+
        (def.subOptions&&def.subOptions.length?sel(b+'subType',def.subOptions,m.subType||'',def.subLabel||'Type',{blank:'—',dis:dis}):'')+
        (def.sub2Options&&def.sub2Options.length?sel(b+'subType2',def.sub2Options,m.subType2||'',def.sub2Label||'Option',{blank:'—',dis:dis}):'')+
        inp(b+'qty',m.qty,'Qty',{mode:'decimal',dis:dis})+inp(b+'price',m.price,'Price each',{mode:'decimal',dis:dis})+inp(b+'markup',m.markup,'Markup %',{mode:'decimal',dis:dis});
    }else g=inp(b+'name',m.name||'','Material',{dis:dis,cls:'sx-wide'})+inp(b+'qty',m.qty,'Qty',{mode:'decimal',dis:dis})+inp(b+'price',m.price,'Price each',{mode:'decimal',dis:dis});
    h+='<div class="sx-line"><div class="sx-grid">'+g+'</div><div class="sx-linefoot"><span class="hs-strong" data-mat="'+i+'">'+money(matLine(m))+'</span>'+(dis?'':'<button class="hs-btn hs-btn-ghost-red" data-act="del-mat" data-id="'+i+'">Remove</button>')+'</div></div>';
  });
  if(!dis)h+='<div class="hs-actions"><button class="hs-btn" data-act="add-mat" data-id="box">+ Box</button><button class="hs-btn" data-act="add-mat" data-id="wire">+ Wire</button><button class="hs-btn" data-act="add-mat" data-id="stock">+ Stock</button><button class="hs-btn" data-act="add-mat" data-id="other">+ Other</button></div>';
  h+='</section>';
  /* status + notes */
  h+='<section class="hs-card"><h3 class="hs-h3 sx-h3">Job status</h3><div class="hs-secs">'+t.statuses.map(function(s2){return'<label class="hs-check"><input type="checkbox" data-bind="wss" value="'+esc(s2)+'"'+(w.statuses.indexOf(s2)>=0?' checked':'')+(dis?' disabled':'')+'><span><b>'+esc(s2)+'</b></span></label>'}).join('')+'</div>'+
    '<div class="sx-f sx-top"><label class="hs-label" for="sx_ws_notes">Notes</label><textarea id="sx_ws_notes" class="hs-input hs-ta" rows="4" data-bind="ws.notes"'+(dis?' disabled':'')+'>'+esc(w.notes)+'</textarea></div></section>';
  /* photos */
  if(P()){
    var pl=wsPhotos(w);
    h+='<section class="hs-card" id="sx_photos"><div class="hs-sechead sx-photohead"><div><h3 class="hs-h3 hs-h3-flat">Photos <span class="hs-dim">('+pl.length+')</span></h3><div class="hs-dim">'+(dis?'Reopen the worksheet to add or change photos.':'Before, during and after. Tap a photo to caption it.')+'</div></div>'+
      (dis?'':'<div class="hs-actions sx-photo-actions"><label class="hs-btn hs-btn-dark sx-pick">Take photo<input type="file" accept="image/*" capture="environment" data-photo="add" class="sx-file" id="sx_photo_camera"'+(st.photoBusy?' disabled':'')+'></label><label class="hs-btn sx-pick">Upload<input type="file" accept="image/*" multiple data-photo="add" class="sx-file" id="sx_photo_upload"'+(st.photoBusy?' disabled':'')+'></label></div>')+'</div>'+
      (st.photoBusy?'<p class="hs-dim" role="status">'+esc(st.photoBusy)+'</p>':'')+(pl.length?photoGrid(pl):empty('No photos yet.'))+'</section>';
  }
  h+='<section class="hs-card sx-totals" id="sx_totals">'+totalsHtml(w)+'</section>';
  h+='<div class="hs-actions sx-foot">'+(dis?(w.invoiceId?'<button class="hs-btn hs-btn-y sx-big" data-act="open-invoice">Open invoice '+esc(w.invoiceNumber||'')+'</button>':'<button class="hs-btn hs-btn-y sx-big" data-act="invoice">Create invoice</button>')+'<button class="hs-btn hs-btn-dark" data-act="reopen">Reopen</button>':'<button class="hs-btn hs-btn-y sx-big" data-act="file">File worksheet</button>')+
    (st.confirm==='ws'?'<button class="hs-btn hs-btn-red" data-act="del-ws">Confirm delete</button><button class="hs-btn" data-act="cancel">Keep</button>':'<button class="hs-btn hs-btn-ghost-red" data-act="ask" data-id="ws">Delete</button>')+'</div></div>';
  return h;
}
function totalsHtml(w){
  var t=totals(w),l=t.labor;
  return'<div class="hs-row sx-first"><div><div class="hs-strong">Labor</div><div class="hs-dim">'+(l.hours?l.manHours.toFixed(2)+' hours'+(l.lunch?' · 30 min lunch deducted':'')+(num(w.rate)?' at '+money(w.rate)+'/hr':' · add a labor rate to price it'):'Enter start and finish times')+'</div></div><div class="hs-amt hs-strong">'+money(l.amount)+'</div></div>'+
    '<div class="hs-row"><div class="hs-strong">Materials</div><div class="hs-amt hs-strong">'+money(t.materials)+'</div></div>'+
    '<div class="hs-row sx-grand"><div>Total</div><div class="hs-amt">'+money(t.total)+'</div></div>';
}

/* ---------- settings ---------- */
var TABS=[['company','Company'],['inventory','Inventory'],['rooms','Rooms'],['lists','Lists'],['wsset','Worksheets']];
function listRef(key){
  if(key.indexOf('app:')===0)return settings.lists[key.slice(4)];
  if(key.indexOf('tpl:')===0)return tpl(st.tplId)[key.slice(4)];
}
function listEd(key,title,hint,canReset){
  var arr=listRef(key)||[],open=st.openSet[key];
  var h='<details class="hs-card sx-det" data-det="'+esc(key)+'"'+(open?' open':'')+'><summary><span class="hs-strong">'+esc(title)+'</span> <span class="hs-count">'+arr.length+'</span>'+(hint?'<div class="hs-dim">'+esc(hint)+'</div>':'')+'</summary>';
  if(open){
    arr.forEach(function(v,i){h+='<div class="sx-row"><label class="hs-sr" for="'+bid('le.'+key+'.'+i)+'">'+esc(title)+' '+(i+1)+'</label><input id="'+bid('le.'+key+'.'+i)+'" class="hs-input" data-bind="le.'+esc(key)+'.'+i+'" value="'+esc(v)+'" autocomplete="off"><button class="hs-btn hs-btn-ghost-red" data-act="le-del" data-key="'+esc(key)+'" data-id="'+i+'" aria-label="Remove '+esc(v)+'">×</button></div>'});
    h+='<form class="sx-row" data-form="le-add" data-key="'+esc(key)+'"><label class="hs-sr" for="'+bid('add.'+key)+'">Add to '+esc(title)+'</label><input id="'+bid('add.'+key)+'" class="hs-input" placeholder="Add new" autocomplete="off"><button type="submit" class="hs-btn hs-btn-dark">Add</button></form>'+
      (canReset?'<div class="hs-actions"><button class="hs-btn" data-act="le-reset" data-key="'+esc(key)+'">Reset to default</button></div>':'');
  }
  return h+'</details>';
}
function vCompany(){
  var c=st.co||(st.co=Object.assign({},app().company||{}));
  return'<section class="hs-card"><h3 class="hs-h3 sx-h3">Company</h3><div class="sx-grid">'+
    inp('co.name',c.name||'','Company name',{cls:'sx-wide'})+inp('co.phone',c.phone||'','Phone',{type:'tel'})+inp('co.email',c.email||'','Email',{type:'email'})+
    inp('co.street',c.street||'','Street address',{cls:'sx-wide'})+inp('co.cityStateZip',c.cityStateZip||'','City, state, ZIP')+inp('co.website',c.website||'','Website')+inp('co.license',c.license||'','License number')+
    '</div></section><section class="hs-card"><h3 class="hs-h3 sx-h3">Worksheet defaults</h3><div class="sx-grid">'+inp('rate',settings.laborRate,'Labor rate ($/hr)',{mode:'decimal'})+'</div><p class="hs-dim sx-top">New worksheets start with this rate. Each worksheet can still change it.</p></section>';
}
function vInventory(){
  var inv=Array.isArray(app().inventory)?app().inventory:[],val=inv.reduce(function(a,r){return a+num(r.qty)*num(r.price)},0);
  var h='<section class="hs-card"><div class="sx-bar"><h3 class="hs-h3 sx-h3">Inventory</h3><span class="hs-dim">'+inv.length+' items · '+money(val)+' on hand</span></div>';
  if(!inv.length)h+=empty('No inventory yet.');
  inv.forEach(function(r,i){
    h+='<div class="sx-line"><div class="sx-grid">'+inp('inv.'+i+'.name',r.name||'','Item',{cls:'sx-wide'})+inp('inv.'+i+'.qty',r.qty,'Qty on hand',{mode:'decimal'})+inp('inv.'+i+'.price',r.price,'Cost each',{mode:'decimal'})+'</div>'+
      (st.confirm==='inv'+i?'<div class="hs-actions"><button class="hs-btn hs-btn-red" data-act="inv-del" data-id="'+i+'">Confirm remove</button><button class="hs-btn" data-act="cancel">Keep</button></div>':'<button class="hs-btn hs-btn-ghost-red sx-del" data-act="ask" data-id="inv'+i+'">Remove</button>')+'</div>';
  });
  return h+'<div class="hs-actions"><button class="hs-btn hs-btn-dark" data-act="inv-add">Add inventory item</button></div></section>';
}
function roomHasData(r){return(r.fixtures||[]).length||(r.controls||[]).length||(r.notes||'').trim()||Object.keys(r.deviceCounts||{}).some(function(k){return num((r.deviceCounts[k]||{}).count)>0})}
function vRooms(){
  var who=app().inspectionLabel;
  if(!who)return'<section class="hs-card"><h3 class="hs-h3 sx-h3">Rooms</h3><p class="hs-dim">Rooms belong to an inspection. Open a customer\u2019s inspection first (Operations, then Inspections), then come back here to rename, reorder, add or remove its rooms.</p><p class="hs-dim sx-top">To change the room list every new inspection starts with, use Lists, then \u201cRooms on a new inspection\u201d.</p></section>';
  var rooms=Array.isArray(app().rooms)?app().rooms:[];
  var h='<section class="hs-card"><div class="sx-bar"><h3 class="hs-h3 sx-h3">Rooms</h3><span class="hs-dim">'+rooms.length+' rooms</span></div><p class="hs-dim">These are the rooms in the inspection for '+esc(who)+'. Rename, reorder, add or remove them.</p>'+
    '<form class="sx-row sx-top" data-form="room-add"><label class="hs-sr" for="sx_room_new">New room name</label><input id="sx_room_new" class="hs-input" placeholder="New room name" autocomplete="off"><button type="submit" class="hs-btn hs-btn-dark">Add room</button></form>';
  rooms.forEach(function(r,i){
    h+='<div class="sx-row"><label class="hs-sr" for="'+bid('room.'+i)+'">Room '+(i+1)+' name</label><input id="'+bid('room.'+i)+'" class="hs-input" data-bind="room.'+i+'" value="'+esc(r.name)+'" autocomplete="off">'+
      '<button class="hs-btn" data-act="room-up" data-id="'+i+'" aria-label="Move '+esc(r.name)+' up"'+(i?'':' disabled')+'>↑</button><button class="hs-btn" data-act="room-down" data-id="'+i+'" aria-label="Move '+esc(r.name)+' down"'+(i<rooms.length-1?'':' disabled')+'>↓</button>'+
      (st.confirm==='room'+i?'<button class="hs-btn hs-btn-red" data-act="room-del" data-id="'+i+'">Delete</button><button class="hs-btn" data-act="cancel">Keep</button>':'<button class="hs-btn hs-btn-ghost-red" data-act="'+(roomHasData(r)?'ask':'room-del')+'" data-id="'+(roomHasData(r)?'room'+i:i)+'" aria-label="Remove '+esc(r.name)+'">×</button>')+'</div>'+
      (st.confirm==='room'+i?'<p class="hs-err">This room has devices, fixtures or notes recorded. Deleting it removes them.</p>':'');
  });
  return h+'</section>';
}
function vLists(){
  var group='';
  return'<p class="hs-lead">These are the choices offered in the menus across the app. Tap a list to add, rename or remove entries. Records you already saved keep the value they were saved with.</p>'+LISTS.filter(function(l){return settings.lists[l[0]]}).map(function(l){
    var head=l[3]&&l[3]!==group?'<h3 class="hs-h3 sx-h3 sx-top">'+esc(l[3])+'</h3>':'';group=l[3]||group;
    return head+listEd('app:'+l[0],l[1],l[2],true)}).join('');
}
function itemEd(kind,title,hint){
  var t=tpl(st.tplId),arr=t[kind]||[],key='ti:'+kind,open=st.openSet[key];
  var h='<details class="hs-card sx-det" data-det="'+key+'"'+(open?' open':'')+'><summary><span class="hs-strong">'+title+'</span> <span class="hs-count">'+arr.length+'</span><div class="hs-dim">'+hint+'</div></summary>';
  if(open){
    arr.forEach(function(it,i){
      var k2=key+':'+i,o2=st.openSet[k2],b='ti.'+kind+'.'+i+'.';
      h+='<details class="sx-sub" data-det="'+k2+'"'+(o2?' open':'')+'><summary>'+esc(it.name||'Unnamed')+((it.subOptions||[]).length?' <span class="hs-dim">'+it.subOptions.length+' options</span>':'')+'</summary>';
      if(o2)h+='<div class="sx-grid">'+inp(b+'name',it.name||'','Name',{cls:'sx-wide'})+inp(b+'subLabel',it.subLabel||'','First choice label',{ph:'Example: Brand'})+inp(b+'sub2Label',it.sub2Label||'','Second choice label',{ph:'Example: Size'})+'</div>'+
        '<div class="sx-grid2"><div class="sx-f"><label class="hs-label" for="'+bid(b+'subOptions')+'">First choices, one per line</label><textarea id="'+bid(b+'subOptions')+'" class="hs-input hs-ta" rows="5" data-bind="'+b+'subOptions">'+esc((it.subOptions||[]).join('\n'))+'</textarea></div>'+
        '<div class="sx-f"><label class="hs-label" for="'+bid(b+'sub2Options')+'">Second choices, one per line</label><textarea id="'+bid(b+'sub2Options')+'" class="hs-input hs-ta" rows="5" data-bind="'+b+'sub2Options">'+esc((it.sub2Options||[]).join('\n'))+'</textarea></div></div>'+
        '<div class="hs-actions"><button class="hs-btn hs-btn-ghost-red" data-act="ti-del" data-key="'+kind+'" data-id="'+i+'">Remove '+esc(it.name||'item')+'</button></div>';
      h+='</details>';
    });
    h+='<form class="sx-row sx-top" data-form="ti-add" data-key="'+kind+'"><label class="hs-sr" for="'+bid('tiadd.'+kind)+'">New name</label><input id="'+bid('tiadd.'+kind)+'" class="hs-input" placeholder="Add new" autocomplete="off"><button type="submit" class="hs-btn hs-btn-dark">Add</button></form>';
  }
  return h+'</details>';
}
function vWsSet(){
  var t=tpl(st.tplId);st.tplId=t.id;
  var h='<section class="hs-card"><div class="sx-grid">'+sel('tplpick',tplList().map(function(x){return[x.id,x.name]}),t.id,'Worksheet type')+inp('tn',t.name,'Name')+'</div>'+
    '<form class="sx-row sx-top" data-form="tpl-add"><label class="hs-sr" for="sx_tpl_new">New worksheet type</label><input id="sx_tpl_new" class="hs-input" placeholder="New worksheet type, e.g. Generator" autocomplete="off"><button type="submit" class="hs-btn hs-btn-dark">Add type</button></form>'+
    '<div class="hs-actions">'+(t.builtin?(st.confirm==='tplreset'?'<button class="hs-btn hs-btn-red" data-act="tpl-reset">Confirm reset</button><button class="hs-btn" data-act="cancel">Keep my changes</button>':'<button class="hs-btn" data-act="ask" data-id="tplreset">Reset '+esc(t.name)+' to default</button>'):(st.confirm==='tpldel'?'<button class="hs-btn hs-btn-red" data-act="tpl-del">Confirm delete</button><button class="hs-btn" data-act="cancel">Keep</button>':'<button class="hs-btn hs-btn-ghost-red" data-act="ask" data-id="tpldel">Delete this type</button>'))+'</div></section>';
  h+=itemEd('items','Work items','What techs pick under Work performed, with the choices for each')+
    listEd('tpl:quickAdds','Quick-add buttons','Item names that get their own one-tap button')+
    listEd('tpl:workTypes','Work types','')+listEd('tpl:actions','Actions','')+listEd('tpl:statuses','Job statuses','')+
    itemEd('stock','Stock materials','Parts techs pick under Materials, with the choices for each')+
    listEd('tpl:boxSizes','Box sizes','')+listEd('tpl:wireSizes','Wire sizes','')+listEd('tpl:wireTypes','Wire types','');
  return h;
}
function vSettings(){
  var body=st.tab==='inventory'?vInventory():st.tab==='rooms'?vRooms():st.tab==='lists'?vLists():st.tab==='wsset'?vWsSet():vCompany();
  return'<div class="hs-wrap"><h2 class="hs-h2 sx-gap">Settings</h2><div class="hs-tabs sx-tabs" role="tablist">'+TABS.map(function(t){return'<button role="tab" aria-selected="'+(st.tab===t[0])+'" class="hs-tab'+(st.tab===t[0]?' hs-tab-on':'')+'" data-act="tab" data-id="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>'+body+'</div>';
}

/* ---------- shell ---------- */
function viewKey(){return[st.view,st.wsId,st.tab,st.tplId].join('|')}
function render(){
  var root=document.getElementById('sx-root');
  if(!st.open){root.hidden=true;root.innerHTML='';return}
  root.hidden=false;
  var w=st.view==='worksheets'&&st.wsId?ws():null;if(st.wsId&&!w)st.wsId=null;
  var body=st.view==='settings'?vSettings():w?vEdit(w):vList();
  var keep=root.querySelector('.hs-body'),top=keep&&keep.dataset.view===viewKey()?keep.scrollTop:0;
  var ae=document.activeElement,act=ae&&root.contains(ae)?ae.id:'',pos=null;
  try{if(act&&ae.selectionStart!=null)pos=[ae.selectionStart,ae.selectionEnd]}catch(e){}
  root.innerHTML='<div class="hs-shell" role="dialog" aria-modal="true" aria-label="'+(st.view==='settings'?'Settings':'Worksheets')+'"><header class="hs-top">'+
    (w?'<button class="hs-icon" data-act="back" aria-label="Back to all worksheets">‹</button>':'<div class="hs-logo" aria-hidden="true">'+(st.view==='settings'?'ST':'WS')+'</div>')+
    '<div class="hs-grow"><div class="hs-title">'+(st.view==='settings'?'Settings':'Worksheets')+'</div><div class="hs-subtitle">Saved on this device</div></div>'+
    '<button class="hs-btn hs-btn-y" data-act="close">Close</button></header><div class="hs-body" data-view="'+viewKey()+'">'+body+'</div></div>';
  var b=root.querySelector('.hs-body');if(b)b.scrollTop=top;
  if(act){var el=document.getElementById(act);if(el)try{el.focus();if(pos&&el.setSelectionRange)el.setSelectionRange(pos[0],pos[1])}catch(e){}}
}
function updTotals(w){
  var el=document.getElementById('sx_totals');if(el)el.innerHTML=totalsHtml(w);
  (w.materials||[]).forEach(function(m,i){var x=document.querySelector('#sx-root [data-mat="'+i+'"]');if(x)x.textContent=money(matLine(m))});
}

/* ---------- events ---------- */
function lines(v){return String(v).split('\n').map(function(x){return x.trim()}).filter(Boolean)}
function onInput(ev){
  var t=ev.target,b=t.dataset.bind;if(!b)return;
  var p=b.split('.'),w=ws(),v=t.type==='checkbox'?t.checked:t.value;
  if(p[0]==='ws'&&w){
    if(p[1]==='clientId'){var c=(app().clients||[]).filter(function(x){return String(x.id)===String(v)})[0];w.clientId=c?c.id:'';w.clientName=c?c.name:''}
    else w[p[1]]=v;
    saveWs();updTotals(w);
  }else if(p[0]==='wss'&&w){var i=w.statuses.indexOf(t.value);if(t.checked&&i<0)w.statuses.push(t.value);if(!t.checked&&i>=0)w.statuses.splice(i,1);saveWs()}
  else if(p[0]==='wsi'&&w){var it=w.items[+p[1]];if(!it)return;it[p[2]]=v;if(p[2]==='item'){it.subType='';it.subType2='';saveWs();render();return}saveWs()}
  else if(p[0]==='wsm'&&w){
    var m=w.materials[+p[1]];if(!m)return;
    if(p[2]==='pick'){
      delete m.invId;m.subType='';m.subType2='';
      if(v.indexOf('inv:')===0){var r=(app().inventory||[]).filter(function(x){return String(x.id)===v.slice(4)})[0];if(r){m.invId=r.id;m.name=r.name;m.price=String(r.price==null?'':r.price)}}
      else m.name=v.slice(4);
      saveWs();render();return;
    }
    m[p[2]]=v;saveWs();updTotals(w);
  }
  else if(p[0]==='co'){st.co[p[1]]=v;setApp('company','setCompany',Object.assign({},app().company||{},st.co))}
  else if(p[0]==='rate'){settings.laborRate=v;saveSettings()}
  else if(p[0]==='inv'){var inv=(app().inventory||[]).slice(),k=+p[1];if(!inv[k])return;inv[k]=Object.assign({},inv[k],{});inv[k][p[2]]=p[2]==='name'?v:(v===''?'':num(v));setApp('inventory','setInventory',inv)}
  else if(p[0]==='room'){var rooms=(app().rooms||[]).slice(),j=+p[1];if(!rooms[j])return;rooms[j]=Object.assign({},rooms[j],{name:v});setApp('rooms','setRooms',rooms)}
  else if(p[0]==='le'){var key=p.slice(1,-1).join('.'),arr=listRef(key);if(arr){arr[+p[p.length-1]]=v;saveSettings();if(key.indexOf('app:')===0)refreshApp()}}
  else if(p[0]==='ti'){var tt=tpl(st.tplId),o=(tt[p[1]]||[])[+p[2]];if(!o)return;o[p[3]]=p[3].indexOf('Options')>0?lines(v):v;saveSettings()}
  else if(p[0]==='tn'){tpl(st.tplId).name=v;saveSettings()}
}
function onChange(ev){
  var t=ev.target,b=t.dataset.bind;
  if(t.dataset.photo==='add'){
    var w0=ws(),ph=P(),files=Array.prototype.slice.call(t.files||[]);t.value='';
    if(!w0||!ph||!files.length)return;
    st.photoBusy=files.length===1?'Adding photo…':'Adding '+files.length+' photos…';render();
    ph.add(ph.worksheet(w0.id),files).then(function(r){st.photoBusy='';toast(ph.message(r));render()},function(){st.photoBusy='';toast('The photos could not be added');render()});
    return;
  }
  if(b==='tplpick'){st.tplId=t.value;st.confirm=null;render();return}
  if(!b)return;
  var p=b.split('.');
  if(p[0]==='le'){var key=p.slice(1,-1).join('.'),arr=listRef(key);if(arr&&!String(arr[+p[p.length-1]]).trim()){arr.splice(+p[p.length-1],1);saveSettings();if(key.indexOf('app:')===0)refreshApp();render()}}
  if(p[0]==='tn'||(p[0]==='ti'&&p[3]==='name'))render();
}
function move(arr,i,d){var a=arr.slice(),x=a.splice(i,1)[0];a.splice(i+d,0,x);return a}
function onClick(ev){
  var t=ev.target.closest('[data-act]');if(!t)return;
  var a=t.dataset.act,id=t.dataset.id,w=ws();
  if(a==='close'){api.close();return}
  if(a==='photo-view'){var pv=P();if(pv)pv.view(id,!!(w&&w.status==='filed'));return}
  if(a==='back'){st.wsId=null;st.confirm=null}
  else if(a==='pick'){st.picking=!st.picking}
  else if(a==='filter'){st.filter=id}
  else if(a==='new'){var n=newWs(id);worksheets.push(n);saveWs();st.wsId=n.id;st.picking=false}
  else if(a==='open-ws'){st.wsId=id;st.confirm=null}
  else if(a==='add-item'&&w){w.items.push({item:id||'',subType:'',subType2:'',action:tpl(w.templateId).actions[0]||'',qty:'1',location:'',desc:''});saveWs()}
  else if(a==='del-item'&&w){w.items.splice(+id,1);saveWs()}
  else if(a==='add-mat'&&w){var t2=tpl(w.templateId);w.materials.push(id==='box'?{kind:'box',size:t2.boxSizes[0]||'',qty:'1',price:''}:id==='wire'?{kind:'wire',size:t2.wireSizes[0]||'',type:t2.wireTypes[0]||'',feet:'',perFoot:''}:id==='stock'?{kind:'stock',name:'',subType:'',subType2:'',qty:'1',price:'',markup:''}:{kind:'other',name:'',qty:'1',price:''});saveWs()}
  else if(a==='del-mat'&&w){w.materials.splice(+id,1);saveWs()}
  else if(a==='file'&&w){w.status='filed';w.filedAt=new Date().toISOString();var hit=applyInventory(w,-1);saveWs();toast(hit?'Worksheet filed, inventory updated':'Worksheet filed')}
  else if(a==='invoice'&&w){var ap=app();if(typeof ap.invoiceWorksheet==='function'){var draft=invoiceDraft(w);api.close();ap.invoiceWorksheet(draft);return}toast('Invoicing is not available here')}
  else if(a==='open-invoice'&&w){var ap2=app();if(typeof ap2.openInvoice==='function'){var iid=w.invoiceId;api.close();ap2.openInvoice(iid);return}}
  else if(a==='reopen'&&w){w.status='draft';var hit2=applyInventory(w,1);saveWs();toast(hit2?'Worksheet reopened, inventory restored':'Worksheet reopened')}
  else if(a==='ask'){st.confirm=id}
  else if(a==='cancel'){st.confirm=null}
  else if(a==='del-ws'&&w){var pd=P();if(pd)pd.removeFor(pd.worksheet(w.id));worksheets=worksheets.filter(function(x){return x.id!==w.id});saveWs();st.wsId=null;st.confirm=null;toast('Worksheet deleted')}
  else if(a==='tab'){st.tab=id;st.confirm=null;st.co=null}
  else if(a==='inv-add'){var inv=(app().inventory||[]).slice();inv.push({id:Date.now(),name:'',qty:0,price:0});setApp('inventory','setInventory',inv);render();var f=document.getElementById(bid('inv.'+(inv.length-1)+'.name'));if(f)f.focus();return}
  else if(a==='inv-del'){var inv2=(app().inventory||[]).slice();inv2.splice(+id,1);setApp('inventory','setInventory',inv2);st.confirm=null}
  else if(a==='room-up'||a==='room-down'){setApp('rooms','setRooms',move(app().rooms||[],+id,a==='room-up'?-1:1));st.confirm=null}
  else if(a==='room-del'){var rs=(app().rooms||[]).slice();rs.splice(+id,1);setApp('rooms','setRooms',rs);st.confirm=null}
  else if(a==='le-del'){var arr=listRef(t.dataset.key);if(arr){arr.splice(+id,1);saveSettings();if(t.dataset.key.indexOf('app:')===0)refreshApp()}}
  else if(a==='le-reset'){var k=t.dataset.key.slice(4),cur=settings.lists[k],def=listDefaults[k];if(cur&&def){cur.length=0;def.forEach(function(x){cur.push(x)});saveSettings();refreshApp()}}
  else if(a==='ti-del'){var arr2=tpl(st.tplId)[t.dataset.key];if(arr2){arr2.splice(+id,1);delete st.openSet['ti:'+t.dataset.key+':'+id];saveSettings()}}
  else if(a==='tpl-reset'){if(DEFAULTS[st.tplId]){settings.templates[st.tplId]=clone(DEFAULTS[st.tplId]);saveSettings()}st.confirm=null}
  else if(a==='tpl-del'){if(!tpl(st.tplId).builtin){delete settings.templates[st.tplId];saveSettings();st.tplId='electrical'}st.confirm=null}
  else return;
  render();
}
function onSubmit(ev){
  var f=ev.target,k=f.dataset.form;if(!k)return;
  ev.preventDefault();
  var input=f.querySelector('input'),v=(input.value||'').trim();if(!v){input.focus();return}
  var fid=input.id;
  if(k==='le-add'){var arr=listRef(f.dataset.key);if(arr){arr.push(v);saveSettings();if(f.dataset.key.indexOf('app:')===0)refreshApp()}}
  else if(k==='room-add'){var rooms=(app().rooms||[]).slice();rooms.push({id:Date.now().toString(),name:v,fixtures:[],controls:[],isNoteOpen:false,notes:'',deviceCounts:{receptacles:{count:0,color:'White'},switch1p:{count:0,color:'White'},switch3w:{count:0,color:'White'},switch4w:{count:0,color:'White'},smoke:{count:0},co:{count:0}}});setApp('rooms','setRooms',rooms)}
  else if(k==='ti-add'){var t=tpl(st.tplId);(t[f.dataset.key]=t[f.dataset.key]||[]).push({name:v});st.openSet['ti:'+f.dataset.key+':'+(t[f.dataset.key].length-1)]=true;saveSettings()}
  else if(k==='tpl-add'){var id=uid('tpl');settings.templates[id]={id:id,name:v,items:[],actions:L(ACTIONS),statuses:L(STATUSES),workTypes:L('Service|Remodel|Addition|New Construction|Maintenance|Warranty'),quickAdds:[],boxSizes:L(BOXES),wireSizes:L(LVWIRE),wireTypes:L(LVTYPES),stock:[]};st.tplId=id;st.openSet['ti:items']=true;saveSettings()}
  render();
  var again=document.getElementById(fid);if(again&&k!=='tpl-add')again.focus();
}
var lastFocus=null;
var api={
  open:function(view,tab){lastFocus=document.activeElement;st.open=true;st.view=view==='settings'?'settings':'worksheets';if(tab)st.tab=tab;st.wsId=null;st.picking=false;st.confirm=null;st.co=null;render();var b=document.querySelector('#sx-root [data-act="close"]');if(b)b.focus()},
  close:function(){st.open=false;render();if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}},
  refresh:function(){if(st.open)render()},
  /* For the helper: what each worksheet type offers, and drafts made from what the user dictated. */
  templates:function(){return tplList().map(function(t){return{id:t.id,name:t.name,workTypes:(t.workTypes||[]).slice(),actions:(t.actions||[]).slice(),items:(t.items||[]).map(function(i){return i.name})}})},
  createWorksheet:function(d){
    if(!d||!settings.templates[d.templateId])return null;
    var w=newWs(d.templateId);
    w.clientId=d.clientId||'';w.clientName=d.clientName||'';
    if(d.date)w.date=d.date;if(d.workType)w.workType=d.workType;
    w.tech=d.tech||'';w.start=d.start||'';w.finish=d.finish||'';w.notes=d.notes||'';
    w.items=(d.items||[]).map(function(i){return{item:i.item||'',subType:'',subType2:'',action:i.action||'',qty:String(i.qty||'1'),location:i.location||'',desc:i.desc||''}});
    w.materials=(d.materials||[]).map(function(m){return{kind:'other',name:m.name||'',qty:String(m.qty||'1'),price:String(m.price==null?'':m.price)}});
    worksheets.push(w);saveWs();if(st.open)render();return w.id;
  },
  removeWorksheet:function(id){var w=worksheets.filter(function(x){return x.id===id})[0];if(!w||w.status==='filed')return false;var ph=P();if(ph)ph.removeFor(ph.worksheet(id));worksheets=worksheets.filter(function(x){return x.id!==id});saveWs();if(st.wsId===id)st.wsId=null;if(st.open)render();return true},
  openWorksheet:function(id){api.open('worksheets');if(worksheets.some(function(x){return x.id===id})){st.wsId=id;render()}},
  markInvoiced:function(wsId,invoiceId,number){var w=worksheets.filter(function(x){return x.id===wsId})[0];if(!w)return;w.invoiceId=invoiceId;w.invoiceNumber=number||'';saveWs();if(st.open)render()},
  clearInvoice:function(invoiceId){var hit=false;worksheets.forEach(function(w){if(w.invoiceId===invoiceId){delete w.invoiceId;delete w.invoiceNumber;hit=true}});if(hit){saveWs();if(st.open)render()}},
  history:function(c){return worksheets.filter(function(w){return w.status==='filed'&&(String(w.clientId)===String(c.id)||(!w.clientId&&w.clientName===c.name))}).sort(function(a,b){return(b.date||'').localeCompare(a.date||'')}).map(function(w){return{date:w.date,type:tpl(w.templateId).name,workType:w.workType,tech:w.tech,notes:w.notes,items:w.items.map(function(i){return{qty:i.qty,name:itemName(i),action:i.action,location:i.location}})}})}
};
window.__suite=api;
function boot(){
  var root=document.createElement('div');root.id='sx-root';root.className='hs-ov';root.hidden=true;document.body.appendChild(root);
  root.addEventListener('click',onClick);root.addEventListener('input',onInput);root.addEventListener('change',onChange);root.addEventListener('submit',onSubmit);
  root.addEventListener('toggle',function(e){var k=e.target.dataset&&e.target.dataset.det;if(!k)return;var was=!!st.openSet[k];if(e.target.open===was)return;st.openSet[k]=e.target.open;render()},true);
  root.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Escape'){if(st.wsId){st.wsId=null;render()}else api.close()}});
}
if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);
})();
