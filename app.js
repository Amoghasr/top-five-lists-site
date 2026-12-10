// Store URL is kept here for easy updates.
export const STORE_URL = 'https://thefivelists.com';

// Shared lightweight page helpers.
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const pages = [...document.querySelectorAll('.article-page')];
if (pages.length) {
  let current = 0;
  const indicator = document.querySelector('#page-indicator');
  const prev = document.querySelector('#prev-page');
  const next = document.querySelector('#next-page');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = index => { current = Math.max(0, Math.min(pages.length - 1, index)); if (indicator) indicator.textContent = `Page ${current + 1} of ${pages.length}`; if (prev) prev.disabled = current === 0; if (next) next.disabled = current === pages.length - 1; pages[current].scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'start'}); };
  prev?.addEventListener('click', () => show(current - 1)); next?.addEventListener('click', () => show(current + 1));
  const observer = new IntersectionObserver(entries => { const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0]; if(visible){current=pages.indexOf(visible.target); if(indicator)indicator.textContent=`Page ${current+1} of ${pages.length}`;if(prev)prev.disabled=current===0;if(next)next.disabled=current===pages.length-1;} },{threshold:[.25,.5,.75]}); pages.forEach(p=>observer.observe(p));
}
