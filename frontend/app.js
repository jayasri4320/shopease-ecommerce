const API = "https://shopease-ecommerce-wv6p.onrender.com/api";
const getToken = () => localStorage.getItem("token");
let allProducts = [];
let activeCategory = "All";

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("name");
  location.href = "login.html";
}

function updateCartCount() {
  const count = (JSON.parse(localStorage.getItem("cart") || "[]")).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const badge = document.getElementById("cartCount");
  if (badge) badge.textContent = count;
}

function renderCategoryFilters() {
  const box = document.getElementById("categoryFilters");
  if (!box) return;
  const categories = ["All", ...new Set(allProducts.map(p => p.category || "General").filter(Boolean).sort())];
  box.replaceChildren();
  categories.forEach(category => {
    const button = document.createElement("button");
    button.className = `filter-btn${activeCategory === category ? " selected" : ""}`;
    button.textContent = category;
    button.type = "button";
    button.onclick = () => { activeCategory = category; renderCategoryFilters(); displayProducts(); };
    box.append(button);
  });
}

function displayProducts() {
  const box = document.getElementById("productList");
  if (!box) return;
  const search = (document.getElementById("search")?.value || "").trim().toLowerCase();
  const filtered = allProducts.filter(product => {
    const matchesCategory = activeCategory === "All" || (product.category || "General") === activeCategory;
    const matchesSearch = `${product.name} ${product.description || ""} ${product.category || ""}`.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });
  const count = document.getElementById("resultCount");
  if (count) count.textContent = `${filtered.length} PRODUCTS TO LOVE`;
  box.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement("div"); empty.className = "empty-state";
    empty.textContent = "No products found. Try another search or category."; box.append(empty); return;
  }
  filtered.forEach(product => {
    const card = document.createElement("article"); card.className = "product-card";
    const imageWrap = document.createElement("div"); imageWrap.className = "product-image-wrap";
    const img = document.createElement("img"); img.src = product.image || "https://placehold.co/700x600/f0eee9/172033?text=ShopEase";
    img.alt = product.name; img.loading = "lazy";
    img.onerror = () => { img.onerror = null; img.src = "https://placehold.co/700x600/f0eee9/172033?text=Image+unavailable"; };
    const category = document.createElement("span"); category.className = "product-category"; category.textContent = product.category || "General";
    imageWrap.append(img, category);
    const info = document.createElement("div"); info.className = "product-info";
    const titleRow = document.createElement("div"); titleRow.className = "product-title-row";
    const name = document.createElement("h3"); name.textContent = product.name; titleRow.append(name);
    const desc = document.createElement("p"); desc.className = "product-description"; desc.textContent = product.description || "A thoughtful pick for your everyday.";
    const bottom = document.createElement("div"); bottom.className = "product-bottom";
    const priceWrap = document.createElement("div"); const price = document.createElement("p"); price.className = "price"; price.textContent = `₹${Number(product.price).toLocaleString("en-IN")}`;
    const stock = document.createElement("p"); stock.className = "stock-note"; stock.textContent = product.stock > 0 ? (product.stock <= 5 ? `Only ${product.stock} left` : "Ready to ship") : "Currently unavailable";
    priceWrap.append(price, stock);
    const btn = document.createElement("button"); btn.className = "add-btn"; btn.textContent = product.stock > 0 ? "Add to cart +" : "Sold out";
    btn.disabled = product.stock < 1; btn.onclick = () => addToCart(product);
    bottom.append(priceWrap, btn); info.append(titleRow, desc, bottom); card.append(imageWrap, info); box.append(card);
  });
}

async function loadProducts() {
  const box = document.getElementById("productList");
  if (!box) return;
  try {
    const response = await fetch(`${API}/products`);
    const products = await response.json();
    if (!response.ok) throw new Error(products.message || "Could not load products");
    allProducts = products;
    renderCategoryFilters();
    displayProducts();
  } catch (err) {
    box.replaceChildren(); const message = document.createElement("div"); message.className = "empty-state";
    message.textContent = `Could not load products: ${err.message}. Make sure the backend is running.`; box.append(message);
  }
}

function addToCart(product) {
  if (!getToken()) { location.href = "login.html"; return; }
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  const existing = cart.find(x => x.productId === product._id);
  if (existing) {
    if (existing.quantity >= product.stock) return alert("Maximum stock reached.");
    existing.quantity += 1;
  } else {
    cart.push({ productId: product._id, name: product.name, price: product.price, image: product.image, stock: product.stock, quantity: 1 });
  }
  localStorage.setItem("cart", JSON.stringify(cart)); updateCartCount();
  const button = [...document.querySelectorAll(".add-btn")].find(b => b.textContent.startsWith("Add to cart"));
  alert(`${product.name} added to your cart.`);
}

document.addEventListener("DOMContentLoaded", () => {
  loadProducts(); updateCartCount();
  const loggedIn = !!getToken();
  const login = document.getElementById("loginLink");
  const logoutButton = document.getElementById("logoutBtn");
  const admin = document.getElementById("adminLink");
  if (login) login.hidden = loggedIn;
  if (logoutButton) logoutButton.hidden = !loggedIn;
  if (admin) admin.hidden = localStorage.getItem("role") !== "admin";
});
