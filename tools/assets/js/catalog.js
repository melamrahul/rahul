(function(){'use strict';
const data=window.RUVS_DATA||{categories:[],guides:[]},$=s=>document.querySelector(s),guides=document.body.dataset.catalog==='guides';
const groups=guides?[{key:'guides',name:'All Guides',description:'Practical explanations and useful references.',tools:data.guides||[]}]:data.categories||[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let theme='light';try{theme=localStorage.getItem('ruvs-theme')||'light'}catch{}document.documentElement.dataset.theme=theme;
const tb=$('#theme-toggle');if(tb){tb.textContent=theme==='dark'?'☀':'☾';tb.onclick=()=>{theme=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;tb.textContent=theme==='dark'?'☀':'☾';try{localStorage.setItem('ruvs-theme',theme)}catch{}}}
const all=groups.flatMap(g=>(g.tools||[]).map(t=>({...t,group:g.name}))),total=all.length;
$('#hero-title').textContent=guides?'Guides for everyday tasks.':'Find the right tool.';
$('#hero-copy').textContent=guides?'Clear explanations, practical steps and useful technical references.':'Useful utilities for images, PDFs, development, text, calculations, audio, video and everyday tasks.';
$('#search').placeholder='Search '+total+' '+(guides?'guides':'tools')+'…';
$('#count').textContent=total.toLocaleString()+' '+(guides?'guides':'tools')+(guides?'':' across '+groups.length+' categories');
const nav=$('#category-nav'),content=$('#catalog-content');
nav.innerHTML=groups.map((g,i)=>'<a class="nav-item" href="#group-'+i+'"><span>'+esc(g.name)+'</span><b>'+g.tools.length+'</b></a>').join('');
content.innerHTML=groups.map((g,i)=>'<section class="catalog-section" id="group-'+i+'"><div class="section-heading"><div><h2>'+esc(g.name)+'</h2><p>'+esc(g.description||'Browse '+g.name.toLowerCase()+'.')+'</p></div><span class="section-count">'+g.tools.length+'</span></div><div class="tool-grid">'+g.tools.map(t=>'<a class="tool-card" href="'+esc(t.url)+'" data-search="'+esc((t.name+' '+t.description+' '+g.name).toLowerCase())+'"><span class="card-icon">'+esc(t.icon||t.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase())+'</span><span class="card-copy"><strong>'+esc(t.name)+'</strong><small>'+esc(t.description||'Useful reference and practical guidance.')+'</small></span><span class="card-arrow">↗</span></a>').join('')+'</div></section>').join('');
const cards=[...document.querySelectorAll('.tool-card')],sections=[...document.querySelectorAll('.catalog-section')],empty=$('#empty');
$('#search').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();let n=0;cards.forEach(c=>{const ok=!q||c.dataset.search.includes(q);c.hidden=!ok;if(ok)n++});sections.forEach(s=>s.hidden=!s.querySelector('.tool-card:not([hidden])'));$('#count').textContent=q?n+' matching '+(guides?'guides':'tools'):total.toLocaleString()+' '+(guides?'guides':'tools')+(guides?'':' across '+groups.length+' categories');empty.hidden=n>0});
$('#year').textContent=new Date().getFullYear();
})();