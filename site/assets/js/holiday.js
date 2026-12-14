/* Holiday season add-on (Dec 1 to Jan 2, Nashville time). Force it on any day with ?holiday=1, off with ?holiday=0.
   All copy and dates live in CFG so the same file can be copied to the other sites. */
(function(){
var CFG={
  "start": "12-01",
  "end": "01-02",
  "tz": "America/Chicago",
  "bar": "Save 15% on a Jan 1 Hangover Reset<span class=\"hol-x\"> when you pre-book by Dec 31</span>.",
  "barLink": "Book now",
  "book": "/book?utm_source=site&utm_medium=holiday&utm_campaign=nye-reset",
  "cardTag": "Pre-book by Dec 31",
  "cardTitle": "New Year's Day Reset: 15% off",
  "cardText": "Hangover Reset at your door on Jan 1: <b>15% off</b> when you pre-book by Dec 31.",
  "cardBtn": "Pre-book Jan 1",
  "lpBar": "Happy holidays from The Drip Lab<span class=\"hol-x\">: 20% off every IV through December 31</span>.",
  "lpLink": "Book now"
};
var q=(location.search.match(/[?&]holiday=([01])/)||[])[1];
var md=new Intl.DateTimeFormat('en-US',{timeZone:CFG.tz,month:'2-digit',day:'2-digit'}).formatToParts(new Date());
var m=md.find(function(p){return p.type==='month'}).value, d=md.find(function(p){return p.type==='day'}).value, today=m+'-'+d;
var on=q?q==='1':(today>=CFG.start||today<=CFG.end);
if(!on)return;
document.documentElement.classList.add('holiday');
function lights(){
  var cols=['#e0413b','#f6d58a','#4f9a74','#f6d58a','#e0413b','#8fc1e8'],W=1440,n=22,s='<svg viewBox="0 0 '+W+' 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q'+W/4+' 34 '+W/2+' 8 T'+W+' 4" fill="none" stroke="#1d3347" stroke-width="2"/>';
  for(var i=0;i<n;i++){var x=(i+.5)*W/n,t=x/W,y=4+24*Math.sin(Math.PI*((t*2)%1)),c=cols[i%cols.length];
    s+='<circle class="g" cx="'+x+'" cy="'+(y+9)+'" r="10" fill="'+c+'" opacity=".3"/><rect x="'+(x-2.5)+'" y="'+(y-1)+'" width="5" height="4" fill="#3b4b5a"/><ellipse cx="'+x+'" cy="'+(y+8)+'" rx="4" ry="6" fill="'+c+'"/>';}
  return s+'</svg>';
}
function go(){
  var hdr=document.querySelector('header.nav-wrap, header.lp-nav'),lp=!!(hdr&&hdr.classList.contains('lp-nav'));
  if(hdr&&!hdr.querySelector('.hol-bar')){
    var bar=document.createElement('div');bar.className='hol-bar';
    bar.innerHTML=lp&&CFG.lpBar?'<span>'+CFG.lpBar+'</span><a href="#book-now" data-book="holiday-bar">'+CFG.lpLink+'</a>':'<span>'+CFG.bar+'</span><a href="'+CFG.book+'">'+CFG.barLink+'</a>';
    hdr.insertBefore(bar,hdr.firstChild);
    var fitb=null;var sp=document.querySelector('.nav-spacer, .lp-spacer'),mn=document.querySelector('main'),host=mn&&(mn.classList.contains('ty-page')?mn:mn.firstElementChild);while(host&&(host.classList.contains('skip-link')||host.tagName==='SCRIPT'))host=host.nextElementSibling;if(host&&!host.querySelector('.hol-lights')){var lt=document.createElement('div');lt.className='hol-lights';lt.setAttribute('aria-hidden','true');lt.innerHTML=lights();host.classList.add('hol-host');host.insertBefore(lt,host.firstChild);var place=function(){var hidden=!sp||sp.offsetHeight===0;lt.style.top=hidden?Math.round(hdr.getBoundingClientRect().bottom+window.scrollY-host.getBoundingClientRect().top-window.scrollY)+'px':'0px'};place();window.addEventListener('resize',place);}var fit=function(){document.documentElement.style.setProperty('--hol-h',bar.offsetHeight+'px')};fit();window.addEventListener('resize',fit);
  }
  var hero=document.querySelector('.hero .hero-content');
  if(hero&&/(^|\/)(index\.html)?$/.test(location.pathname)){
    var acts=hero.querySelector('.hero-actions');
    if(CFG.cardTitle&&acts&&!hero.querySelector('.hol-card')){
      var c=document.createElement('div');c.className='hol-card';
      c.innerHTML='<div class="hol-txt"><span class="hol-tag">'+CFG.cardTag+'</span><strong>'+CFG.cardTitle+'</strong><p>'+CFG.cardText+'</p></div>'+(CFG.cardBtns||'<a href="'+CFG.book+'">'+CFG.cardBtn+'</a>');
      acts.parentNode.insertBefore(c,acts);
    }
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
