(function(){
var $=function(i){return document.getElementById(i)},S=['Overview','Sort groups','Palletizers','Pallet tracking','Performance'],cur=0,paused=false,t=0,alarm=null,events=0;
var seed=7;function R(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function N(n){return Math.round(n).toLocaleString('en-US')}
var groups=[4,3,2,1,9,8,7,6].map(function(n){return{n:n,pal:n<5?1:2,lane:[0,0,0],rel:false,load:true,store:'Store '+(100+Math.floor(R()*80))}});
groups.forEach(function(g){var k=Math.floor(R()*27);for(var i=0;i<k;i++)add(g)});
var cap=[10,9,9],cranes=[];for(var i=0;i<13;i++)cranes.push(R());
var zones=['Infeed north','Infeed south','Crane loop A','Crane loop B','Merge','Sorter infeed'].map(function(n){return{n:n,o:.3+R()*.4}});
var hours=[640,905,1010,980,1040,860,1025,990,0],tot={in:8120,sort:7980,rej:41,p:[3890,3560],jam:6},pallets=[],sel=0,step=0;
for(i=0;i<9;i++)pallets.push(mk(groups[i*5%8].pal,groups[i*5%8].n));pallets.sort(function(a,b){return a.t<b.t?1:-1});
function add(g){var c=[10,9,9],o=[0,1,2].filter(function(i){return g.lane[i]<c[i]});if(o.length)g.lane[o[Math.floor(R()*o.length)]]++}
function sum(g){return g.lane[0]+g.lane[1]+g.lane[2]}
function mk(p,n){var a=[],m=8*60+Math.floor(R()*500),c=[10,9,9];c.forEach(function(k,l){for(var i=0;i<k;i++)a.push({id:'T'+(40000+Math.floor(R()*59999)),l:['Heavy','Medium','Light'][l]})});return{p:p,g:n,s:'Store '+(100+Math.floor(R()*80)),t:('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2),a:a}}
function tick(){
  if(paused)return;t++;
  if(!alarm){
    for(var k=0;k<3;k++){var o=groups.filter(function(g){return g.load&&!g.rel&&sum(g)<28});if(o.length){add(o[Math.floor(R()*o.length)]);tot.in++;tot.sort++;hours[8]++;if(R()<.006)tot.rej++}}
    [1,2].forEach(function(p){var r=groups.find(function(g){return g.pal===p&&g.rel});
      if(r){for(var k=0;k<2;k++){var l=r.lane.findIndex(function(v){return v>0});if(l>=0){r.lane[l]--;tot.p[p-1]++}}
        if(!sum(r)){r.rel=false;var m=mk(p,r.n);m.s=r.store;m.t='Just now';pallets.unshift(m);pallets.length=Math.min(pallets.length,9);if(sel)sel=Math.min(sel+1,8);r.store='Store '+(100+Math.floor(R()*80))}}
      else{r=groups.find(function(g){return g.pal===p&&sum(g)>=28});if(r)r.rel=true}});
    cranes=cranes.map(function(c){return R()<.5?R():c});zones.forEach(function(z){z.o=Math.max(.1,Math.min(.92,z.o+(R()-.5)*.12))});step++;
  }else alarm.s++;
  draw();
}
function area(n,bad,d,v){return'<button class="area'+(bad?' bad':'')+'" data-v="'+v+'"><h2>'+n+(bad?'<span class="tag">Alarm</span>':'')+'</h2><dl>'+d.map(function(x){return'<div><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>'}).join('')+'</dl></button>'}
function sg(big){function one(g){return'<button data-g="'+g.n+'" class="'+(alarm?'bad':g.rel?'rel':'')+'" aria-label="Sort group '+g.n+', '+sum(g)+' of 28 totes. Open controls."><h4><b>SG&nbsp;'+g.n+'</b><span>'+(alarm?'Stopped':g.rel?'Releasing':!g.load?'Loading off':sum(g)+' of 28')+'</span></h4><div class="ln">'+g.lane.map(function(n){var h='';for(var i=9;i>=0;i--)h+='<i'+(i<n?' class="f"':'')+'></i>';return'<div>'+h+'</div>'}).join('')+'</div></button>'}
  return'<div class="'+(big?'big':'')+'"><div class="sg">'+groups.slice(0,4).map(one).join('')+'</div><div class="belt">Sorter</div><div class="sg">'+groups.slice(4).map(one).join('')+'</div></div>'}
function pz(p){var r=groups.find(function(g){return g.pal===p&&g.rel});return'<div class="pz"><b>Palletizer '+p+'</b><dl><div><dt>Totes today</dt><dd>'+N(tot.p[p-1])+'</dd></div><div><dt>State</dt><dd>'+(alarm?'Held':r?'Building':'Idle')+'</dd></div></dl><p class="mut" style="margin:8px 0 0">'+(r?'Sort group '+r.n+', '+r.store:'Waiting for a full group')+'</p></div>'}
function cell(p){var r=groups.find(function(g){return g.pal===p&&g.rel}),a=r&&!alarm?(step%2?-62:38):0,n=r?28-sum(r):0,b='';
  for(var i=0;i<14;i++)b+='<path d="M'+(20+i*46)+' 62v52" stroke="#3a434c" stroke-width="2"/>';
  var boxes='';for(i=0;i<Math.min(4,Math.ceil(n/7));i++)boxes+='<rect x="'+(282+(i%2)*27)+'" y="'+(65+(i>>1)*24)+'" width="24" height="21" fill="#cfd6db"/>';
  return'<svg viewBox="0 0 660 250" width="100%" role="img" aria-label="Palletizer '+p+' cell, '+(r?n+' of 28 totes placed':'idle')+'"><rect x="10" y="60" width="640" height="56" fill="#2f363e" stroke="#596470" stroke-width="2"/>'+b+'<rect x="276" y="60" width="64" height="56" fill="#20252a" stroke="#8b96a0"/>'+boxes+'<text x="260" y="48">Build pallet</text><text x="30" y="48">Empty pallets</text><circle cx="500" cy="88" r="54" fill="none" stroke="'+(alarm?'#dc4a45':'#8b96a0')+'" stroke-width="9"/><rect class="ringh" x="542" y="70" width="26" height="36" rx="4" fill="#e7b321" style="transform-origin:500px 88px;transform-box:view-box;transform:rotate('+(alarm?0:step*40)+'deg);transition:transform .8s linear"/><text x="463" y="170">Stretch wrapper</text><rect x="30" y="172" width="190" height="42" fill="#2f363e" stroke="#596470" stroke-width="2"/>'+(r?'<rect x="52" y="180" width="38" height="26" fill="#3fae6f"/><rect x="104" y="180" width="38" height="26" fill="#3fae6f"/><rect x="156" y="180" width="38" height="26" fill="#3fae6f"/>':'')+'<text x="30" y="238">Totes from sort lanes</text><g class="arm-r" style="transform-origin:308px 196px;transform:rotate('+a+'deg)"><path d="M308 196V112" stroke="#e7b321" stroke-width="20" stroke-linecap="round"/><rect x="290" y="92" width="36" height="24" rx="3" fill="#b9c2c9"/></g><circle cx="308" cy="196" r="27" fill="#c9971a"/><circle cx="308" cy="196" r="11" fill="#1d2125"/><text x="345" y="222">Robot</text></svg>'}
function view(){var h='';
  if(cur===0)h='<div class="ov"><div><h3>Conveyors</h3>'+zones.map(function(z,i){return'<div class="zone'+(alarm&&i===alarm.z?' bad':'')+'"><span>'+z.n+'</span><u title="'+Math.round(z.o*100)+'% full"><i style="width:'+z.o*100+'%"></i></u></div>'}).join('')+'</div><div><h3>Storage cranes</h3><div class="cr">'+cranes.map(function(c,i){return'<div><i style="top:'+(6+c*128)+'px"></i>'+(i+1)+'</div>'}).join('')+'</div></div><div><h3>Sort groups</h3>'+sg()+'</div><div><h3>Palletizers</h3>'+pz(1)+pz(2)+'</div></div>';
  if(cur===1)h='<p class="mut" style="margin:0 0 12px">Each group builds one store’s pallet: heavy totes in the first lane, then medium, then light. Select a group to open its controls.</p>'+sg(true);
  if(cur===2)h='<div class="two">'+[1,2].map(function(p){return'<div><h3 class="h3">Palletizer '+p+'</h3>'+cell(p)+pz(p)+'</div>'}).join('')+'</div>';
  if(cur===3){var p=pallets[sel];h='<div class="two"><div class="pl"><h3 class="h3">Completed pallets</h3>'+pallets.map(function(p,i){return'<button data-p="'+i+'" aria-pressed="'+(i===sel)+'"><span>'+p.s+', 28 totes</span><small>Palletizer '+p.p+', group '+p.g+', '+p.t+'</small></button>'}).join('')+'</div><div><h3 class="h3">'+p.s+'</h3><p class="mut" style="margin:0">Every tote on this pallet, in the order it was placed.</p><div class="tt">'+p.a.map(function(a,i){return'<div>'+a.id+'<small>'+(i+1)+', '+a.l+'</small></div>'}).join('')+'</div></div></div>'}
  if(cur===4){var mx=1150;h='<div class="kp">'+[['Totes sorted',N(tot.sort)],['Palletized',N(tot.p[0]+tot.p[1])],['Rejects',tot.rej],['Reject rate',(tot.rej/tot.sort*100).toFixed(2)+'%'],['Jams today',tot.jam],['Availability',(98.6-(tot.jam-6)*.2).toFixed(1)+'%']].map(function(k){return'<div><span>'+k[0]+'</span><b>'+k[1]+'</b></div>'}).join('')+'</div><h3 class="h3">Totes per hour</h3><p class="key"><span><i style="background:#5b97d6"></i>Palletizer 1</span><span><i style="background:#79a98a"></i>Palletizer 2</span></p><div class="hr">'+hours.map(function(v){return'<div>'+N(v)+'<i style="height:'+v*.48/mx*88+'%;background:#79a98a"></i><i style="height:'+v*.52/mx*88+'%;background:#5b97d6"></i></div>'}).join('')+'</div><div class="hx">'+hours.map(function(v,i){return'<span>'+(i===8?'Now':(7+i)+':00')+'</span>'}).join('')+'</div>'}
  return h}
function draw(){
  var f=document.activeElement,key=f&&f.dataset?(f.dataset.g?'[data-g="'+f.dataset.g+'"]':f.dataset.p?'[data-p="'+f.dataset.p+'"]':f.closest&&f.closest('.areas')?'.areas [data-v="'+f.dataset.v+'"]':f.id==='rst'?'#rst':''):'';
  $('title').textContent=S[cur];
  $('areas').innerHTML=area('Conveyors',!!alarm,[['Infeed today',N(tot.in)],['Jams today',tot.jam],['Active jams',alarm?1:0]],0)+area('Cranes',false,[['Online','13 of 13'],['Moves per hour',alarm?0:N(980+(t%7)*9)]],0)+area('Sort groups',!!alarm,[['Totes today',N(tot.sort)],['Rejects',tot.rej]],1)+area('Palletizers',false,[['Palletized',N(tot.p[0]+tot.p[1])],['Pallets',N((tot.p[0]+tot.p[1])/28)]],2);
  $('view').innerHTML=view();
  var a=$('alarms');a.className='alarms'+(alarm?' on':'');
  a.innerHTML=alarm?'<b>1 active alarm</b><p>'+zones[alarm.z].n+': tote jam at the photo eye. Active for '+alarm.s+' s. Upstream equipment is held.</p><button class="b" id="rst">Clear jam and reset</button>':'<b>No active alarms</b><p class="mut">Select “Simulate a jam” to see how the system responds.</p>';
  if(key){var n=document.querySelector(key);if(n)n.focus({preventScroll:true})}
}
function tabs(){$('tabs').innerHTML=S.map(function(s,i){return'<button data-v="'+i+'"'+(i===cur?' aria-current="page"':'')+'>'+s+'</button>'}).join('')}
function go(v){cur=+v;tabs();draw()}
function open(n){var g=groups.find(function(x){return x.n==n}),d=$('dlg');
  d.innerHTML='<h2 id="dh">Sort group '+g.n+' controls</h2><p class="mut" style="margin:0 0 14px">'+g.store+', '+sum(g)+' of 28 totes. Select a button twice to confirm. In production, a login is required and every change is logged.</p>'+
  '<div class="row"><p>Loading<small>'+(g.load?'On, taking totes from the sorter':'Off, totes go to other groups')+'</small></p><button class="b" data-a="load">Turn loading '+(g.load?'off':'on')+'</button></div><div class="row"><p>Release<small>Send this group to the palletizer now</small></p><button class="b" data-a="rel">Release group</button></div><div class="row" style="justify-content:flex-end"><button class="b" data-a="x">Close</button></div>';
  if(!d.open)d.showModal();
  d.onclick=function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;if(a==='x')return d.close();if(!b.classList.contains('arm')){b.classList.add('arm');b.textContent='Select again to confirm';return}
    if(a==='load')g.load=!g.load;if(a==='rel'&&sum(g)&&!groups.some(function(x){return x.pal===g.pal&&x.rel}))g.rel=true;d.close();draw()}}
document.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.closest('dialog'))return;
  if(b.dataset.v!==undefined)go(b.dataset.v);else if(b.dataset.g)open(b.dataset.g);else if(b.dataset.p!==undefined){sel=+b.dataset.p;draw()}
  else if(b.id==='jam'&&!alarm){alarm={z:4,s:0};tot.jam++;draw()}else if(b.id==='rst'){alarm=null;draw()}
  else if(b.id==='pause'){paused=!paused;b.textContent=paused?'Resume':'Pause';b.setAttribute('aria-pressed',paused)}});
tabs();draw();setInterval(tick,900);
})();
