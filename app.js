// Store URL. Update this once if the shop address changes.
const STORE_URL = 'https://thefivelists.com';

// SHOP BANNER PRODUCTS — edit these six entries to update the ad tiles.
// Use portrait images sized 500 × 750 px. Set each url to its exact product page.
// Example: url: 'https://thefivelists.com/products/your-product-slug'
const leftProducts = [
  { name: 'Black soft T-shirt', image: '/Black_soft_t-shirt.png', url: STORE_URL },
  { name: 'Design 2', image: '/Black_soft_t-shirt.png', url: STORE_URL },
  { name: 'Design 3', image: '/Black_soft_t-shirt.png', url: STORE_URL }
];
const rightProducts = [
  { name: 'Design 4', image: '/Black_soft_t-shirt.png', url: STORE_URL },
  { name: 'Design 5', image: '/Black_soft_t-shirt.png', url: STORE_URL },
  { name: 'Design 6', image: '/Black_soft_t-shirt.png', url: STORE_URL }
];
const bannerCopy = {
  left: { eyebrow: 'Selling soon', title: 'Find your new favorite', offer: 'New designs are on the way.' },
  right: { eyebrow: 'Trending now', title: 'A little something for you', offer: 'Discover the latest from The Five Lists.' }
};

document.querySelectorAll('.promo-rail[data-promo-side]').forEach(rail => {
  const side = rail.dataset.promoSide;
  const copy = bannerCopy[side];
  const products = side === 'left' ? leftProducts : rightProducts;
  rail.innerHTML = `<section class="promo-banner" aria-label="${copy.eyebrow} shop banner"><header class="promo-banner-head"><p class="promo-kicker">${copy.eyebrow}</p><h2>${copy.title}</h2><p class="promo-offer">${copy.offer}</p><a class="promo-shop-button" href="${STORE_URL}">Shop now <span aria-hidden="true">↗</span></a></header><div class="promo-products">${products.map(product => `<a class="promo-product" href="${product.url}" aria-label="Shop ${product.name}"><img src="${product.image}" alt="${product.name}"><span class="promo-product-name">${product.name}</span><span class="promo-pin" aria-hidden="true">↗</span></a>`).join('')}</div></section>`;
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const pages = [...document.querySelectorAll('.article-page')];
if (pages.length) {
  let current = 0;
  const indicator = document.querySelector('#page-indicator');
  const prev = document.querySelector('#prev-page');
  const next = document.querySelector('#next-page');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const updateControls = index => {
    current = Math.max(0, Math.min(pages.length - 1, index));
    if (indicator) indicator.textContent = `Page ${current + 1} of ${pages.length}`;
    if (prev) prev.disabled = current === 0;
    if (next) next.disabled = current === pages.length - 1;
  };
  const showPage = index => {
    updateControls(index);
    pages[current].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };
  prev?.addEventListener('click', () => showPage(current - 1));
  next?.addEventListener('click', () => showPage(current + 1));
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) updateControls(pages.indexOf(visible.target));
  }, { threshold: [0.25, 0.5, 0.75] });
  pages.forEach(page => observer.observe(page));
}
