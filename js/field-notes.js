(()=>{const $=(t,a={},p)=>{const e=document.createElement(t);for(const k in a){if(k==='text')e.textContent=a[k];else if(k==='style')e.style.cssText=a[k];else e.setAttribute(k,a[k])}if(p)p.appendChild(e);return e};
const S=(t,a={},p)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a){if(k==='text')e.textContent=a[k];else e.setAttribute(k,a[k])}if(p)p.appendChild(e);return e};
const MONO='var(--mark)',COL=['var(--s1)','var(--s2)','var(--s3)','var(--s4)','var(--s5)','var(--s6)'];
const F={int:v=>Math.round(v).toLocaleString('en-US'),pct:v=>v.toFixed(1)+'%',pct0:v=>Math.round(v)+'%',num2:v=>v.toFixed(2),raw:v=>String(v)};
// tooltip: lines = [[value,label,color?],...], head
const tip=$('div',{id:'tip'},document.body);
function show(ev,head,lines){tip.replaceChildren();if(head){$('div',{text:head,style:'opacity:.75;margin-bottom:2px'},tip)}for(const [v,l,c] of lines||[]){const r=$('div',{},tip);if(c)$('span',{class:'k',style:'background:'+c},r);$('b',{text:v},r);if(l)r.appendChild(document.createTextNode(' '+l))}
tip.style.display='block';const x=ev.clientX,y=ev.clientY;tip.style.left=Math.max(6,Math.min(x+14,innerWidth-tip.offsetWidth-8))+'px';tip.style.top=(y+18+tip.offsetHeight>innerHeight?y-tip.offsetHeight-10:y+18)+'px'}
const hide=()=>tip.style.display='none';
const cw=el=>{const s=getComputedStyle(el);return Math.max(280,Math.min(560,Math.round(el.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight))||560))};
document.querySelectorAll('.row[data-tip]').forEach(r=>{r.tabIndex=0;const f=e=>show(e.clientX?e:{clientX:r.getBoundingClientRect().left+40,clientY:r.getBoundingClientRect().bottom},null,[[r.dataset.tip,'']]);r.addEventListener('pointermove',f);r.addEventListener('focus',f);r.addEventListener('pointerleave',hide);r.addEventListener('blur',hide)});
function tableView(fig,head,rows){const d=$('details',{},fig);$('summary',{text:'Table view'},d);const w=$('div',{style:'max-height:320px;overflow:auto'},d),t=$('table',{},w),tr=$('tr',{},t);head.forEach((h,i)=>$('th',{text:h,class:i?'n':''},tr));rows.forEach(r=>{const x=$('tr',{},t);r.forEach((c,i)=>$('td',{text:c,class:i?'n':''},x))})}
function ticks(max,n=4){const raw=max/n,p=Math.pow(10,Math.floor(Math.log10(raw))),m=[1,2,2.5,5,10].find(k=>k*p>=raw)*p;const o=[];for(let v=0;v<=max+1e-9;v+=m)o.push(+v.toFixed(6));if(o[o.length-1]<max)o.push(o[o.length-1]+m);return o}
const R={
line(fig,plot,sp){const COL=sp.series.length===1?[MONO]:[ 'var(--s1)','var(--s2)','var(--s3)','var(--s4)'];const W=cw(plot),narrow=W<440;if(narrow)sp.endLabels=false;const H=narrow?250:300,m={l:46,r:sp.endLabels===false?12:104,t:10,b:40},fy=F[sp.yfmt||'int'],fx=F[sp.xfmt||'int'];
 const xs=sp.series.flatMap(s=>s.pts.map(p=>p[0])),ys=sp.series.flatMap(s=>s.pts.map(p=>p[1]));const x0=sp.xmin??Math.min(...xs),x1=Math.max(...xs),yt=ticks(sp.ymax||Math.max(...ys)),y1=yt[yt.length-1];
 const X=v=>m.l+(W-m.l-m.r)*(v-x0)/(x1-x0||1),Y=v=>H-m.b-(H-m.t-m.b)*v/y1;
 const lg=$('div',{class:'legend'},plot);if(sp.series.length>1)sp.series.forEach((s,i)=>{const sp_=$('span',{},lg);$('i',{class:'ln',style:'background:'+COL[i]},sp_);sp_.appendChild(document.createTextNode(s.name))});
 const svg=S('svg',{class:'plot',viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':fig.querySelector('.ft').textContent},plot);
 yt.forEach(v=>{S('line',{class:'g',x1:m.l,x2:W-m.r,y1:Y(v),y2:Y(v)},svg);S('text',{x:m.l-8,y:Y(v)+4,'text-anchor':'end',text:fy(v)},svg)});
 let xt=sp.xticks||ticks(x1-x0,5).map(v=>v+x0).filter(v=>v<=x1);if(narrow&&xt.length>7)xt=xt.filter((_,i)=>i%2===0);xt.forEach(v=>S('text',{x:X(v),y:H-m.b+18,'text-anchor':'middle',text:sp.xcat?sp.xcat[v]:fx(v)},svg));
 S('line',{class:'ax',x1:m.l,x2:W-m.r,y1:Y(0),y2:Y(0)},svg);if(sp.xlab)S('text',{x:(m.l+W-m.r)/2,y:H-4,'text-anchor':'middle',text:sp.xlab},svg);
 if(sp.diag)S('line',{class:'cross',x1:X(x0),y1:Y(0),x2:X(x1),y2:Y(y1)},svg);
 sp.series.forEach((s,i)=>{S('path',{class:'ln',stroke:COL[i],d:s.pts.map((p,j)=>(j?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')},svg);const e=s.pts[s.pts.length-1];if(sp.endLabels!==false)S('text',{class:'end',x:X(e[0])+7,y:Y(e[1])+4+(s.dy||0),text:s.short||s.name},svg)});
 const cr=S('line',{class:'cross',y1:m.t,y2:H-m.b,visibility:'hidden'},svg),dots=sp.series.map((s,i)=>S('circle',{r:4.5,fill:COL[i],stroke:'var(--bg)','stroke-width':2,visibility:'hidden'},svg));
 const hit=S('rect',{x:m.l,y:m.t,width:W-m.l-m.r,height:H-m.t-m.b,fill:'transparent'},svg);
 hit.addEventListener('pointermove',ev=>{const b=svg.getBoundingClientRect(),vx=x0+(x1-x0)*((ev.clientX-b.left)*W/b.width-m.l)/(W-m.l-m.r);const near=sp.series.map(s=>s.pts.reduce((a,p)=>Math.abs(p[0]-vx)<Math.abs(a[0]-vx)?p:a));const sx=near[0][0];cr.setAttribute('x1',X(sx));cr.setAttribute('x2',X(sx));cr.setAttribute('visibility','visible');
  near.forEach((p,i)=>{dots[i].setAttribute('cx',X(p[0]));dots[i].setAttribute('cy',Y(p[1]));dots[i].setAttribute('visibility','visible')});
  show(ev,(sp.xlab?sp.xlab+': ':'')+(sp.xcat?sp.xcat[sx]:fx(sx)),near.map((p,i)=>[fy(p[1]),sp.series[i].name+(sp.series[i].tips?' · '+sp.series[i].tips[sp.series[i].pts.indexOf(p)]:''),COL[i]]))});
 hit.addEventListener('pointerleave',()=>{hide();cr.setAttribute('visibility','hidden');dots.forEach(d=>d.setAttribute('visibility','hidden'))});
 const allx=[...new Set(xs)].sort((a,b)=>a-b);const step=Math.max(1,Math.ceil(allx.length/40));tableView(fig,[sp.xlab||'x',...sp.series.map(s=>s.name)],allx.filter((_,i)=>i%step===0||i===allx.length-1).map(x=>[sp.xcat?sp.xcat[x]:fx(x),...sp.series.map(s=>{const p=s.pts.find(p=>p[0]===x);return p?fy(p[1]):'–'})]))},
heat(fig,plot,sp){const small=cw(plot)<440,f=F[sp.fmt||'pct0'],mx=sp.max||Math.max(...sp.vals.flat().filter(v=>v!=null)),lw=small?'104px':(sp.labw||'190px');if(small&&sp.cols.length>4)sp.showVals=false;
 const g=$('div',{class:'heat',style:`grid-template-columns:${lw} repeat(${sp.cols.length},minmax(0,1fr))`},plot);$('div',{},g);sp.cols.forEach(c=>$('div',{class:'hh',text:c,title:c},g));
 sp.rows.forEach((r,i)=>{$('div',{class:'hl',text:r,title:r},g);sp.cols.forEach((c,j)=>{const v=sp.vals[i][j],t=v==null?0:Math.max(0,Math.min(1,v/mx));const cell=$('div',{class:'hc',tabindex:0,style:v==null?'background:transparent;border:1px dashed var(--border-strong)':`background:color-mix(in oklab,var(--heat-hi) ${Math.round(t*100)}%,var(--heat-lo));color:${t>.5?'var(--bg)':'var(--text)'}`},g);
  if(sp.showVals!==false&&v!=null)cell.textContent=f(v);const tt=e=>show(e.clientX?e:{clientX:cell.getBoundingClientRect().left,clientY:cell.getBoundingClientRect().bottom},r+' × '+c,[[v==null?'no data':f(v),sp.tips?sp.tips[i][j]:(sp.unit||'')]]);cell.addEventListener('pointermove',tt);cell.addEventListener('focus',tt);cell.addEventListener('pointerleave',hide);cell.addEventListener('blur',hide)})});
 const sc=$('div',{class:'scale'},plot);$('span',{text:f(0)},sc);$('span',{class:'b'},sc);$('span',{text:f(mx)+(sp.unit?' '+sp.unit:'')},sc);
 tableView(fig,[sp.rowlab||'',...sp.cols],sp.rows.map((r,i)=>[r,...sp.vals[i].map(v=>v==null?'–':f(v))]))},
scatter(fig,plot,sp){const W=cw(plot),H=W<440?300:340,m={l:62,r:12,t:12,b:44},fx=F[sp.xfmt||'int'],fy=F[sp.yfmt||'int'];const on=new Set(sp.groups);
 const chips=$('div',{class:'chips'},plot);const xmax=Math.max(...sp.pts.map(p=>p.x)),yt=ticks(sp.ymax||Math.max(...sp.pts.map(p=>p.y))),y1=yt[yt.length-1],xt=ticks(xmax,5),x1=xt[xt.length-1];
 const X=v=>m.l+(W-m.l-m.r)*v/x1,Y=v=>H-m.b-(H-m.t-m.b)*v/y1;const svg=S('svg',{class:'plot',viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':fig.querySelector('.ft').textContent},plot);
 yt.forEach(v=>{S('line',{class:'g',x1:m.l,x2:W-m.r,y1:Y(v),y2:Y(v)},svg);S('text',{x:m.l-8,y:Y(v)+4,'text-anchor':'end',text:fy(v)},svg)});xt.forEach(v=>S('text',{x:X(v),y:H-m.b+18,'text-anchor':'middle',text:fx(v)},svg));
 S('line',{class:'ax',x1:m.l,x2:W-m.r,y1:Y(0),y2:Y(0)},svg);S('text',{x:(m.l+W-m.r)/2,y:H-4,'text-anchor':'middle',text:sp.xlab},svg);S('text',{x:11,y:(H-m.b+m.t)/2,'text-anchor':'middle',transform:`rotate(-90 11 ${(H-m.b+m.t)/2})`,text:sp.ylab},svg);
 const cs=sp.pts.map(p=>S('circle',{cx:X(p.x),cy:Y(p.y),r:5.5,fill:COL[sp.groups.indexOf(p.g)],stroke:'var(--bg)','stroke-width':2},svg));const ring=S('circle',{r:9,fill:'none',stroke:'var(--text)','stroke-width':2,visibility:'hidden'},svg);
 sp.groups.forEach((g,i)=>{const c=$('button',{class:'chip','aria-pressed':'true'},chips);$('i',{style:'background:'+COL[i]},c);c.appendChild(document.createTextNode(g));c.onclick=()=>{on.has(g)?on.delete(g):on.add(g);c.setAttribute('aria-pressed',on.has(g));cs.forEach((el,k)=>el.setAttribute('visibility',on.has(sp.pts[k].g)?'visible':'hidden'))}});
 const hit=S('rect',{x:0,y:0,width:W,height:H,fill:'transparent'},svg);hit.addEventListener('pointermove',ev=>{const b=svg.getBoundingClientRect(),px=(ev.clientX-b.left)*W/b.width,py=(ev.clientY-b.top)*H/b.height;let best=null,bd=1e9;sp.pts.forEach(p=>{if(!on.has(p.g))return;const d=(X(p.x)-px)**2+(Y(p.y)-py)**2;if(d<bd){bd=d;best=p}});
  if(!best||bd>1600){hide();ring.setAttribute('visibility','hidden');return}ring.setAttribute('cx',X(best.x));ring.setAttribute('cy',Y(best.y));ring.setAttribute('visibility','visible');show(ev,best.label+' · '+best.g,[[fx(best.x),sp.xlab],[fy(best.y),sp.ylab],...(best.extra?[[best.extra,'']]:[])])});
 hit.addEventListener('pointerleave',()=>{hide();ring.setAttribute('visibility','hidden')});
 tableView(fig,['Item','Group',sp.xlab,sp.ylab],sp.pts.map(p=>[p.label,p.g,fx(p.x),fy(p.y)]))}};
document.querySelectorAll('figure.viz').forEach(fig=>{try{const sp=JSON.parse(fig.querySelector('script[type="application/json"]').textContent);R[fig.dataset.type](fig,fig.querySelector('.plot'),sp)}catch(e){console.error(e)}});
// sortable tables
document.querySelectorAll('th[data-s]').forEach(th=>th.addEventListener('click',()=>{const t=th.closest('table'),i=[...th.parentNode.children].indexOf(th),dir=th.dataset.d==='a'?-1:1;th.dataset.d=dir===1?'a':'d';const rows=[...t.querySelectorAll('tr')].slice(1);const val=r=>{const c=r.children[i],v=c.dataset.v??c.textContent;const n=parseFloat(String(v).replace(/[,%]/g,''));return th.dataset.s==='n'?(isNaN(n)?-1:n):String(v)};rows.sort((a,b)=>{const x=val(a),y=val(b);return (x>y?1:x<y?-1:0)*dir});rows.forEach(r=>t.tBodies[0].appendChild(r))}));
})();
