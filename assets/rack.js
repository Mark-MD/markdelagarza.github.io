(function(){
  var TOTAL=9800,c=document.getElementById('rack'),x=c.getContext('2d'),out=document.getElementById('count'),say=document.getElementById('say');
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches,shown=6500,raf=0,order,rank,W,H,cw,ch,cols,rowsN;
  var text={200:'usable locations before the project. One cell is one location.',6500:'usable locations today. One cell is one location.',9800:'usable locations once a tested code change adds about 3,300 more.'};
  var seed=404;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  // Fill from the floor up, with an uneven top edge, so the share in use is easy to read.
  function build(){
    seed=404;var h=[],q,wave=0,i;for(q=0;q<cols;q++){if(q%3===0)wave=(rnd()-.5)*rowsN*.2;h.push(wave+(rnd()-.5)*1.5)}
    order=[];for(i=0;i<TOTAL;i++){q=i%cols;order.push([i,((i/cols)|0)+h[q]])}
    order.sort(function(m,n){return m[1]-n[1]});rank=new Uint16Array(TOTAL);order.forEach(function(v,k){rank[v[0]]=k});
  }
  function size(){
    W=c.parentNode.clientWidth;
    // On wide screens, leave room below the rack for the count and buttons. Column counts divide 9,800 evenly, so every row is full.
    var top=c.getBoundingClientRect().top+scrollY,want=W<600?0.98:W<1000?0.5:Math.max(0.12,Math.min(0.3,(innerHeight-top-96)/W)),best=1e9;
    [98,100,140,175,196,200,245,280].forEach(function(n){var r=TOTAL/n/n,d=Math.abs(r-want);if((W<1000||r<=want||n===280)&&d<best){best=d;cols=n}});
    rowsN=TOTAL/cols;cw=W/cols;ch=cw;H=Math.ceil(Math.ceil(TOTAL/cols)*ch)+4;
    var d=Math.min(devicePixelRatio||1,2);c.width=W*d;c.height=H*d;c.style.height=H+'px';x.setTransform(d,0,0,d,0,0);build();draw();
  }
  function draw(){
    x.clearRect(0,0,W,H);var g=Math.max(1,cw*.2),k,r,q,rows=Math.ceil(TOTAL/cols);
    for(k=0;k<TOTAL;k++){r=rows-1-((k/cols)|0);q=k%cols;x.fillStyle=rank[k]<Math.min(shown,6500)?'#e4570f':rank[k]<shown?'#154a94':'#c6d0d5';x.fillRect(q*cw+g/2,r*ch+g/2,cw-g,ch-g)}
    x.fillStyle='#154a94';x.fillRect(0,H-4,W,4);for(k=0;k<=8;k++)x.fillRect(Math.min(W-3,Math.round(k*cols/8)*cw-1.5),0,3,H);
  }
  function go(n,ms){
    cancelAnimationFrame(raf);var from=shown,t0=0;
    if(still||!ms){shown=n;out.textContent=n.toLocaleString('en-US');draw();return}
    raf=requestAnimationFrame(function f(t){t0=t0||t;var p=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-p,3);shown=Math.round(from+(n-from)*e);out.textContent=shown.toLocaleString('en-US');draw();if(p<1)raf=requestAnimationFrame(f)});
  }
  document.querySelectorAll('.seg button').forEach(function(b){b.addEventListener('click',function(){
    document.querySelectorAll('.seg button').forEach(function(o){o.setAttribute('aria-pressed',o===b)});
    var n=+b.dataset.n;say.textContent=text[n];c.setAttribute('aria-label','A storage rack with '+n.toLocaleString('en-US')+' of 9,800 cells filled.');go(n,900)})});
  size();var w=innerWidth;addEventListener('resize',function(){if(innerWidth!==w){w=innerWidth;size()}});
  if(!still){shown=200;draw();out.textContent='200';setTimeout(function(){if(shown===200)go(6500,2200)},500)}
})();
