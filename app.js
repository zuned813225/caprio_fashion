// minimal frontend helper for Caprio Fashion
const API_BASE = (window.location.hostname === 'localhost') ? 'http://localhost:4000' : 'https://your-api-host';
const tokenKey = 'caprio_token';

async function api(path, opts = {}) {
    const headers = opts.headers || {};
    const token = localStorage.getItem(tokenKey);
    if (token) headers['Authorization'] = 'Bearer ' + token;
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    const res = await fetch(API_BASE + path, { ...opts, headers });
    if (res.status === 401) {
        // not authorized: clear token
        localStorage.removeItem(tokenKey);
    }
    return res;
}

/* AUTH helpers */
async function login(email, password) {
    const res = await api('/api/login', { method: 'POST', body: JSON.stringify({ email, password }), headers: {} });
    if (!res.ok) throw await res.json();
    const data = await res.json();
    localStorage.setItem(tokenKey, data.token);
    return data;
}

async function register(name, email, password) {
    const res = await api('/api/register', { method: 'POST', body: JSON.stringify({ name, email, password }), headers: {} });
    if (!res.ok) throw await res.json();
    const data = await res.json();
    localStorage.setItem(tokenKey, data.token);
    return data;
}

function logout() { localStorage.removeItem(tokenKey); window.location.href = '/login.html'; }

/* PRODUCTS */
async function fetchProducts(query = {}) {
    const qs = new URLSearchParams(query).toString();
    const res = await api('/api/products' + (qs ? ('?' + qs) : ''));
    const data = await res.json();
    return data;
}

async function fetchProduct(id) {
    const res = await api('/api/products/' + encodeURIComponent(id));
    if (res.status === 404) return null;
    return res.json();
}

/* WISHLIST */
async function wishlistAdd(product_id) {
    const res = await api('/api/wishlist', { method: 'POST', body: JSON.stringify({ product_id }), headers: {} });
    return res.ok;
}
async function wishlistGet() {
    const res = await api('/api/wishlist');
    if (!res.ok) return [];
    return res.json();
}
async function wishlistRemove(product_id) {
    const res = await api('/api/wishlist/' + product_id, { method: 'DELETE' });
    return res.ok;
}

/* Simple DOM helpers used by the pages */
function createProductCard(p) {
    const div = document.createElement('div');
    div.className = 'card product-card';
    const img = document.createElement('img');
    img.src = (p.images && p.images[0]) || 'https://via.placeholder.com/400x300?text=Product';
    img.alt = p.name;
    const title = document.createElement('h4'); title.textContent = p.name;
    const price = document.createElement('div'); price.textContent = '₹' + (p.price ? p.price.toFixed(2) : '-');
    const btns = document.createElement('div'); btns.style.marginTop = '8px';
    const view = document.createElement('a'); view.href = '/product.html?id=' + (p.id || p.slug); view.className = 'btn small'; view.textContent = 'View';
    const quick = document.createElement('button'); quick.className = 'btn secondary small'; quick.textContent = 'Quick Add';
    quick.onclick = () => {
        addToCart({ id: p.id, name: p.name, price: p.price, image: (p.images && p.images[0]) });
        quick.textContent = 'Added ✓';
        setTimeout(() => quick.textContent = 'Quick Add', 1200);
    };
    btns.appendChild(view); btns.appendChild(quick);
    div.appendChild(img); div.appendChild(title); div.appendChild(price); div.appendChild(btns);
    return div;
}

/* CART (localStorage) */
function getCart() { return JSON.parse(localStorage.getItem('caprio_cart') || '[]'); }
function saveCart(items) { localStorage.setItem('caprio_cart', JSON.stringify(items)); }
function addToCart(item) {
    const items = getCart();
    const found = items.find(i => i.id === item.id);
    if (found) found.qty++;
    else items.push({ ...item, qty: 1 });
    saveCart(items);
    alert('Added to cart');
}
