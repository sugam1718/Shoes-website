// Provided image URLs
const urls = [
  "https://m.media-amazon.com/images/I/513DZ5zwCiL._AC_UY575_.jpg",
  "https://m.media-amazon.com/images/I/61smfbfj6WS._AC_UX575_.jpg",
  "https://m.media-amazon.com/images/I/61KKDNRxkIL._AC_UX575_.jpg",
  "https://m.media-amazon.com/images/I/61Acku41SwL._AC_UX575_.jpg",
  "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/da257c6f-fe36-4465-9792-32f15b1c2887/phantom-gt2-academy-flyease-easy-on-off-multi-ground-soccer-cleats-8vkqJ4.png",
  "https://m.media-amazon.com/images/I/814xp34gtcL._AC_UX575_.jpg"
];

// Catalog
const products = [
  { id: 1, name: "Adidas Lite Racer",           brand: "Adidas",        price: 54.99, rating: 4.2, img: urls[0] },
  { id: 2, name: "Crocs Classic Clog",          brand: "Crocs",         price: 39.95, rating: 4.6, img: urls[1] },
  { id: 3, name: "Puma SoftFoam Sneaker",       brand: "Puma",          price: 48.00, rating: 4.0, img: urls[2] },
  { id: 4, name: "Under Armour Charged Assert", brand: "Under Armour",  price: 69.99, rating: 3.9, img: urls[3] },
  { id: 5, name: "Nike Phantom GT2 (MG)",       brand: "Nike",          price: 89.00, rating: 4.4, img: urls[4] },
  { id: 6, name: "Adidas Grand Court",          brand: "Adidas",        price: 24.99, rating: 3.5, img: urls[5] }
];

// Elements
const ratingSel = document.getElementById('rating');
const priceSel  = document.getElementById('price');
const sortSel   = document.getElementById('sort');
const qInput    = document.getElementById('q');
const main      = document.getElementById('main');
const chips     = document.getElementById('chips');

const openCartBtn = document.getElementById('openCart');
const closeCartBtn = document.getElementById('closeCart');
const clearCartBtn = document.getElementById('clearCart');
const drawer = document.getElementById('cartDrawer');
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartItemsCountEl = document.getElementById('cartItemsCount');
const cartSubtotalEl = document.getElementById('cartSubtotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const toastEl = document.getElementById('toast');

// Helpers
const fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' });
const sorters = {
  'price-asc':  (a,b)=>a.price-b.price || b.rating-a.rating,
  'price-desc': (a,b)=>b.price-a.price || b.rating-a.rating,
  'rating-desc':(a,b)=>b.rating-a.rating || a.price-b.price,
  'name-asc':   (a,b)=>a.name.localeCompare(b.name)
};
const sortLabels = {
  'price-asc':'Price: Low → High','price-desc':'Price: High → Low','rating-desc':'Rating: High → Low','name-asc':'Name: A → Z'
};

function stars(r){
  const full=Math.floor(r),half=r-full>=0.5?1:0,empty=5-full-half;
  return '★'.repeat(full)+(half?'☆':'')+'☆'.repeat(empty);
}
function placeholderSVG(text){
  const safe=text.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  return `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'>
    <rect width='100%' height='100%' fill='#0f1115'/>
    <rect x='20' y='20' width='560' height='560' rx='24' fill='#151922' stroke='#2a3140'/>
    <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
      font-size='28' fill='#9aa4b2' font-family='system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial'>${safe}</text>
  </svg>`;
}
function showToast(msg){
  toastEl.textContent=msg;
  toastEl.classList.add('show');
  setTimeout(()=>toastEl.classList.remove('show'),1400);
}

// Filters & render
function getSelectedBrands(){
  const ids=[['adidas','Adidas'],['crocs','Crocs'],['nike','Nike'],['puma','Puma'],['under','Under Armour']];
  return ids.filter(([id])=>document.getElementById(id)?.checked).map(([,label])=>label);
}
function render(list){
  const brandList=getSelectedBrands();
  const minRating=Number(ratingSel.value);
  const maxPrice=Number(priceSel.value);
  const query=qInput.value.trim();

  chips.innerHTML=`
    <span class="chip">Min rating: <strong>${minRating}+</strong></span>
    <span class="chip">Max price: <strong>${maxPrice>=10000?'All':fmt.format(maxPrice)}</strong></span>
    <span class="chip">Brands: <strong>${brandList.length?brandList.join(', '):'None'}</strong></span>
    <span class="chip">Search: <strong>${query?query:'—'}</strong></span>
    <span class="chip">Sort: <strong>${sortLabels[sortSel.value]}</strong></span>
    <span class="chip">Showing: <strong>${list.length}</strong> of ${products.length}</span>
  `;

  if(!list.length){ 
    main.innerHTML=`<div class="empty">No products match your filters. Try broadening your search.</div>`;
    return; 
  }

  main.innerHTML = list.map(p=>`
    <article class="card" tabindex="0" aria-label="${p.name}">
      <div class="thumb">
        <img src="${p.img}" alt="${p.brand} - ${p.name}"
          onerror="this.onerror=null;this.src='data:image/svg+xml;utf8,${encodeURIComponent(placeholderSVG(p.name))}'">
      </div>
      <div class="body">
        <div class="title">${p.name}</div>
        <div class="meta">
          <span class="brand">${p.brand}</span>
          <span class="price">${fmt.format(p.price)}</span>
        </div>
        <div class="stars" title="${p.rating.toFixed(1)}">${stars(p.rating)}</div>
        <div class="muted">Rating: ${p.rating.toFixed(1)}</div>

        <div class="qty-row">
          <label class="muted" for="qty-${p.id}">Qty</label>
          <input class="qty" id="qty-${p.id}" type="number" min="1" max="99" step="1" value="1" inputmode="numeric">
          <button class="btn primary" data-add="${p.id}">Add to Cart</button>
        </div>
      </div>
    </article>
  `).join('');
}
function applyFilters(){
  const minRating=Number(ratingSel.value);
  const maxPrice=Number(priceSel.value);
  const brands=new Set(getSelectedBrands());
  const q=qInput.value.trim().toLowerCase();

  let filtered=products
    .filter(p=>p.rating>=minRating)
    .filter(p=>p.price<=maxPrice)
    .filter(p=>brands.size?brands.has(p.brand):false)
    .filter(p=>q?p.name.toLowerCase().includes(q):true);

  filtered = filtered.sort(sorters[sortSel.value]);
  render(filtered);
}
// keep compatibility with inline onchange handlers in HTML
function check(){ applyFilters(); }
window.check = check;

// CART
const CART_KEY = 'demo.cart.v1';
let cart = loadCart();

function loadCart(){
  try{ return JSON.parse(localStorage.getItem(CART_KEY)) ?? []; }catch{ return []; }
}
function saveCart(){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartUI();
}
function findProduct(id){ return products.find(p=>p.id===id); }
function addToCart(id, qty){
  qty = Math.max(1, Math.min(99, Number(qty)||1));
  const idx = cart.findIndex(x=>x.id===id);
  if(idx>=0){ cart[idx].qty = Math.min(99, cart[idx].qty + qty); }
  else { cart.push({id, qty}); }
  saveCart();
  showToast('Added to cart');
  openDrawer();
}
function setQty(id, qty){
  qty = Math.max(1, Math.min(99, Number(qty)||1));
  const item=cart.find(x=>x.id===id);
  if(item){ item.qty=qty; saveCart(); }
}
function removeFromCart(id){
  cart = cart.filter(x=>x.id!==id); saveCart();
}
function clearCart(){ cart = []; saveCart(); }
function cartTotals(){
  let items=0, subtotal=0;
  for(const {id,qty} of cart){
    const p=findProduct(id); if(!p) continue;
    items += qty;
    subtotal += p.price*qty;
  }
  return {items, subtotal};
}
function updateCartUI(){
  const {items, subtotal} = cartTotals();
  cartCountEl.textContent = items;
  cartItemsCountEl.textContent = items;
  cartSubtotalEl.textContent = fmt.format(subtotal);

  if(!cart.length){
    cartItemsEl.innerHTML = `<div class="empty" style="margin-top:12px">Your cart is empty.</div>`;
    return;
  }
  cartItemsEl.innerHTML = cart.map(({id,qty})=>{
    const p=findProduct(id); if(!p) return '';
    return `
      <div class="cart-item" data-id="${id}">
        <img src="${p.img}" alt="${p.brand} - ${p.name}">
        <div>
          <div class="ci-name">${p.name}</div>
          <div class="ci-brand">${p.brand}</div>
          <div class="ci-actions">
            <button class="btn" data-dec="${id}" aria-label="Decrease quantity">−</button>
            <input class="qty-mini" type="number" min="1" max="99" step="1" value="${qty}" data-qty="${id}">
            <button class="btn" data-inc="${id}" aria-label="Increase quantity">+</button>
            <button class="btn" data-remove="${id}" aria-label="Remove item">Remove</button>
          </div>
        </div>
        <div class="ci-price">${fmt.format(p.price*qty)}</div>
      </div>
    `;
  }).join('');
}

// Drawer controls
function openDrawer(){
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden','false');
  setTimeout(()=>closeCartBtn.focus(),0);
}
function closeDrawer(){
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden','true');
  openCartBtn.focus();
}

// Event Listeners
document.addEventListener('DOMContentLoaded', ()=>{
  // Filters
  ratingSel.addEventListener('change', applyFilters);
  priceSel.addEventListener('change', applyFilters);
  sortSel.addEventListener('change', applyFilters);
  qInput.addEventListener('input', debounce(applyFilters,150));

  // First paint
  applyFilters();
  updateCartUI();
});

// Add to cart (event delegation)
main.addEventListener('click', (e)=>{
  const btn = e.target.closest('[data-add]');
  if(!btn) return;
  const id = Number(btn.getAttribute('data-add'));
  const qtyInput = document.getElementById(`qty-${id}`);
  const qty = qtyInput ? qtyInput.value : 1;
  addToCart(id, qty);
});

// Cart drawer buttons
openCartBtn.addEventListener('click', openDrawer);
closeCartBtn.addEventListener('click', closeDrawer);
clearCartBtn.addEventListener('click', ()=>{ clearCart(); showToast('Cart cleared'); });

// Cart item interactions
cartItemsEl.addEventListener('click', (e)=>{
  const rm = e.target.closest('[data-remove]');
  if(rm){ removeFromCart(Number(rm.getAttribute('data-remove'))); return; }
  const inc= e.target.closest('[data-inc]');
  if(inc){
    const id=Number(inc.getAttribute('data-inc'));
    const item=cart.find(x=>x.id===id); if(item){ item.qty=Math.min(99,item.qty+1); saveCart(); }
    return;
  }
  const dec= e.target.closest('[data-dec]');
  if(dec){
    const id=Number(dec.getAttribute('data-dec'));
    const item=cart.find(x=>x.id===id); if(item){ item.qty=Math.max(1,item.qty-1); saveCart(); }
    return;
  }
});
cartItemsEl.addEventListener('input', (e)=>{
  const input = e.target.closest('input[data-qty]');
  if(!input) return;
  const id = Number(input.getAttribute('data-qty'));
  setQty(id, input.value);
});

// Fake checkout
checkoutBtn.addEventListener('click', ()=>{
  if(!cart.length){ showToast('Your cart is empty'); return; }
  showToast('Checkout is a demo in this build');
});

// ESC to close drawer
document.addEventListener('keydown', (e)=>{
  if(e.key==='Escape' && drawer.classList.contains('open')) closeDrawer();
});

// Debounce util
function debounce(fn, ms=200){ let t; return (...args)=>{ clearTimeout(t); t=setTimeout(()=>fn(...args),ms); }; }
