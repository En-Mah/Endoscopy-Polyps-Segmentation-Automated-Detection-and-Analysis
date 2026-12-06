'use strict';
const REPO='https://github.com/En-Mah/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis';
const RAW='https://raw.githubusercontent.com/En-Mah/Endoscopy-Polyps-Segmentation-Automated-Detection-and-Analysis/main/';
const enc=p=>p.split('/').map(encodeURIComponent).join('/');
const raw=p=>RAW+enc(p), blob=p=>REPO+'/blob/main/'+enc(p);
const $=id=>document.getElementById(id); const el=(name,txt,cls)=>{const a=document.createElement(name);if(txt!==undefined)a.textContent=txt;if(cls)a.className=cls;return a};
function link(txt,url){const a=el('a',txt);a.href=url;a.target='_blank';a.rel='noopener';return a}
function img(path,alt){const a=el('img');a.src=raw(path);a.alt=alt;a.loading='lazy';a.addEventListener('error',()=>{a.alt='Image unavailable: '+path;});return a}
document.querySelectorAll('[data-file]').forEach(a=>a.href=a.hasAttribute('data-raw')?raw(a.dataset.file):blob(a.dataset.file));document.querySelectorAll('[data-repo]').forEach(a=>a.href=REPO);document.querySelectorAll('[data-image]').forEach(a=>a.src=raw(a.dataset.image));
