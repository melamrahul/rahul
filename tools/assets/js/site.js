(()=>{'use strict';
const refreshCss=document.createElement('link');refreshCss.rel='stylesheet';refreshCss.href='/tools/assets/css/ruvs-refresh.css';document.head.appendChild(refreshCss);
const root=document.documentElement,themeButton=document.querySelector('#theme-toggle');
let theme='light';try{theme=localStorage.getItem('ruvs-theme')||'light'}catch{}
root.dataset.theme=theme;
if(themeButton){const paint=()=>{themeButton.textContent=root.dataset.theme==='dark'?'☀':'☾';themeButton.setAttribute('aria-label',root.dataset.theme==='dark'?'Switch to light theme':'Switch to dark theme')};paint();themeButton.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('ruvs-theme',root.dataset.theme)}catch{}paint()})}
const toggle=document.querySelector('.nav-toggle'),nav=document.querySelector('.site-nav');
if(toggle&&nav){toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation')});nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}})}
document.querySelectorAll('[data-year]').forEach(x=>x.textContent=new Date().getFullYear());
})();