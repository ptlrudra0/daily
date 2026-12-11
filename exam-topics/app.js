
(function(){
  var page=document.body.getAttribute('data-page')||'home';
  document.querySelectorAll('nav.navlinks a').forEach(function(a){
    var h=a.getAttribute('href');
    if((page==='home'&&h==='index.html')||(page!=='home'&&h===page+'.html')) a.classList.add('on');
  });
  var toTop=document.getElementById('toTop');
  if(toTop){
    toTop.addEventListener('click',function(){ window.scrollTo({top:0,behavior:'smooth'}); });
    window.addEventListener('scroll',function(){ toTop.classList.toggle('show',window.scrollY>700); },{passive:true});
  }
  var jump=[].slice.call(document.querySelectorAll('nav.jump a'));
  if(jump.length){
    var secs=jump.map(function(a){return document.getElementById(a.getAttribute('data-u'));});
    var pick=function(){
      var mark=window.scrollY+140, id=secs[0]?secs[0].id:'';
      secs.forEach(function(s){ if(s&&s.getBoundingClientRect().top+window.scrollY<=mark) id=s.id; });
      jump.forEach(function(a){ a.classList.toggle('on',a.getAttribute('data-u')===id); });
    };
    window.addEventListener('scroll',pick,{passive:true}); pick();
  }
  var form=document.getElementById('searchform'), q=document.getElementById('q'),
      clr=document.getElementById('qclear'), note=document.getElementById('qnote'),
      res=document.getElementById('results'), IDX=window.SEARCH_INDEX||[];
  if(!q) return;
  if(form) form.addEventListener('submit',function(e){e.preventDefault();});
  var units=[].slice.call(document.querySelectorAll('section.unit'));
  function clearAll(){
    units.forEach(function(u){ u.style.display=''; });
    [].slice.call(document.querySelectorAll('section.unit li')).forEach(function(li){ li.style.display=''; });
    var nm=document.querySelector('.subj-nomatch'); if(nm) nm.style.display='none';
    if(res){ res.innerHTML=''; res.classList.remove('show'); }
    if(note){ note.textContent=''; note.classList.remove('show'); }
  }
  function run(){
    var v=(q.value||'').trim().toLowerCase();
    if(clr) clr.classList.toggle('show', v.length>0);
    if(!v){ clearAll(); return; }
    var pageHits=0;
    units.forEach(function(u){
      var hit=0;
      [].slice.call(u.querySelectorAll('li')).forEach(function(li){
        var t=li.querySelector('.t');
        var m=t && t.textContent.toLowerCase().indexOf(v)>-1;
        li.style.display=m?'':'none';
        if(m) hit++;
      });
      u.style.display=hit?'':'none'; pageHits+=hit;
    });
    var nm=document.querySelector('.subj-nomatch');
    if(nm) nm.style.display=(units.length&&pageHits===0)?'block':'none';
    var hits=IDX.filter(function(x){ return x.t.toLowerCase().indexOf(v)>-1; });
    if(res){
      res.innerHTML=hits.slice(0,8).map(function(x){
        return '<a class="res" href="'+x.p+'#'+x.a+'"><span>'+x.t+'</span><em>'+x.s+'</em></a>';
      }).join('');
      res.classList.toggle('show', hits.length>0);
    }
    if(note){
      if(hits.length===0 && pageHits===0){ note.textContent='No topic matches \u201c'+q.value.trim()+'\u201d.'; note.classList.add('show'); }
      else { note.textContent=''; note.classList.remove('show'); }
    }
  }
  q.addEventListener('input',run);
  q.addEventListener('search',run);
  q.addEventListener('keydown',function(e){ if(e.key==='Escape'){ q.value=''; run(); } });
  if(clr) clr.addEventListener('click',function(){ q.value=''; run(); q.focus(); });
})();

(function(){
  var mb=document.getElementById('menubtn'), menu=document.getElementById('menu');
  if(mb&&menu){ mb.addEventListener('click',function(){
    var open=menu.classList.toggle('open'); mb.setAttribute('aria-expanded',open?'true':'false');
  }); }
  [].slice.call(document.querySelectorAll('.accrow')).forEach(function(row){
    var btn=row.querySelector('.acchead'), body=row.querySelector('.accbody');
    if(!btn||!body) return;
    btn.addEventListener('click',function(){
      var open=row.classList.toggle('open');
      btn.setAttribute('aria-expanded',open?'true':'false');
      body.hidden=!open;
    });
  });
})();


/* Lightweight revision checklist. Existing study text and source links stay untouched. */
(function(){
  var links=[].slice.call(document.querySelectorAll('section.unit li a'));
  if(!links.length)return;
  var page=document.body.getAttribute('data-page')||'subject';
  var key='exam-topics-progress-v1:'+page,done={};
  try{done=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch(e){done={};}
  var main=document.querySelector('main'),bar=document.createElement('div');
  bar.className='topic-progress';
  bar.innerHTML='<span class="tp-label">Revision progress</span><span class="tp-track"><span class="tp-fill"></span></span><span class="tp-count" aria-live="polite"></span>';
  if(main)main.insertBefore(bar,main.firstChild);
  var fill=bar.querySelector('.tp-fill'),count=bar.querySelector('.tp-count');
  links.forEach(function(a,i){
    var label=a.querySelector('.t'),id=a.getAttribute('href')+'|'+(label?label.textContent.trim():i);
    var b=document.createElement('button');b.type='button';b.className='topic-done';
    b.setAttribute('aria-label','Mark topic as completed');b.setAttribute('aria-pressed',done[id]?'true':'false');
    a.parentNode.insertBefore(b,a);
    b.addEventListener('click',function(ev){
      ev.preventDefault();ev.stopPropagation();
      var yes=b.getAttribute('aria-pressed')!=='true';
      b.setAttribute('aria-pressed',yes?'true':'false');
      b.setAttribute('aria-label',yes?'Mark topic as not completed':'Mark topic as completed');
      if(yes)done[id]=1;else delete done[id];
      try{localStorage.setItem(key,JSON.stringify(done));}catch(e){}
      update();
    });
  });
  function update(){
    var n=links.filter(function(a){return a.parentNode.querySelector('.topic-done').getAttribute('aria-pressed')==='true';}).length;
    var pct=Math.round(n/links.length*100);fill.style.width=pct+'%';count.textContent=n+' / '+links.length+' done · '+pct+'%';
  }
  update();
})();
