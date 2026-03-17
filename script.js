// PHASE 1: Product Data (Prices in INR)
const products = [
    { id: 1, name: "Wireless Noise-Canceling Headphones", price: 24999, img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80" },
    { id: 2, name: "Mechanical Gaming Keyboard", price: 10499, img: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80" },
    { id: 3, name: "4K Ultra HD Smart Monitor", price: 28999, img: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80" }
];

// PHASE 2: State Management (LocalStorage)
let cart = JSON.parse(localStorage.getItem('techCart')) || [];

// DOM Elements
const catalogView = document.getElementById('catalogView');
const cartView = document.getElementById('cartView');
const productGrid = document.getElementById('productGrid');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartBadge = document.getElementById('cartBadge');
const viewCartBtn = document.getElementById('viewCartBtn');
const navLogo = document.getElementById('navLogo');

// Helper: Format Currency to Indian Rupees (INR)
const formatPrice = (price) => new Intl.NumberFormat('en-IN', { 
    style: 'currency', 
    currency: 'INR',
    maximumFractionDigits: 0 // Removes the .00 for cleaner display
}).format(price);

// Save to LocalStorage & Update Badge
function saveCart() {
    localStorage.setItem('techCart', JSON.stringify(cart));
    updateBadge();
}

function updateBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.innerText = totalItems;
}

// ==========================================
// RENDER FUNCTIONS
// ==========================================

function renderCatalog() {
    productGrid.innerHTML = '';
    products.forEach(product => {
        productGrid.innerHTML += `
            <div class="col">
                <div class="card h-100 shadow-sm border-0">
                    <img src="${product.img}" class="card-img-top object-fit-cover" style="height: 200px;" alt="${product.name}">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title fw-bold">${product.name}</h5>
                        <p class="text-green fw-bold fs-5">${formatPrice(product.price)}</p>
                        <button class="btn btn-outline-dark mt-auto fw-bold" onclick="addToCart(${product.id})">Add to Cart</button>
                    </div>
                </div>
            </div>
        `;
    });
}

function renderCart() {
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<div class="text-center py-5 text-muted"><h5 class="fw-bold">Your cart is empty.</h5></div>`;
        updateTotals();
        return;
    }

    cart.forEach((item, index) => {
        const product = products.find(p => p.id === item.id);
        const borderClass = index !== cart.length - 1 ? 'border-bottom pb-3 mb-3' : '';

        cartItemsContainer.innerHTML += `
            <div class="d-flex align-items-center ${borderClass}">
                <img src="${product.img}" class="cart-item-img me-3" alt="${product.name}">
                <div class="flex-grow-1">
                    <h5 class="fw-bold mb-1">${product.name}</h5>
                    <p class="text-muted mb-2">${formatPrice(product.price)}</p>
                    <div class="d-flex align-items-center">
                        <button class="btn btn-sm btn-light border" onclick="updateQty(${item.id}, -1)">-</button>
                        <input type="number" class="qty-input mx-2" value="${item.quantity}" readonly>
                        <button class="btn btn-sm btn-light border" onclick="updateQty(${item.id}, 1)">+</button>
                    </div>
                </div>
                <div class="text-end ms-3">
                    <p class="fw-bold text-dark fs-5 mb-1">${formatPrice(product.price * item.quantity)}</p>
                    <button class="btn btn-sm btn-link text-danger text-decoration-none p-0" onclick="removeFromCart(${item.id})">Remove</button>
                </div>
            </div>
        `;
    });

    updateTotals();
}

// ==========================================
// LOGIC FUNCTIONS
// ==========================================

function addToCart(productId) {
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id: productId, quantity: 1 });
    }
    saveCart();
    alert("Item added to cart!");
}

function updateQty(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    saveCart();
    renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
}

// PHASE 4: Math Logic (Updated for Indian GST)
function updateTotals() {
    let subtotal = 0;
    
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        subtotal += (product.price * item.quantity);
    });

    const taxRate = 0.18; // 18% GST
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    document.getElementById('summarySubtotal').innerText = formatPrice(subtotal);
    // Update the label text dynamically to show 18% instead of 8%
    document.querySelector('#summaryTax').previousElementSibling.innerText = "Estimated Tax (18% GST)";
    document.getElementById('summaryTax').innerText = formatPrice(tax);
    document.getElementById('summaryTotal').innerText = formatPrice(total);
}

// Checkout Button
document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    alert("Payment successful! Thank you for your order.");
    cart = []; 
    saveCart();
    renderCart();
});

// ==========================================
// NAVIGATION (SPA Toggle)
// ==========================================

viewCartBtn.addEventListener('click', () => {
    catalogView.classList.add('d-none');
    cartView.classList.remove('d-none');
    renderCart();
});

navLogo.addEventListener('click', () => {
    cartView.classList.add('d-none');
    catalogView.classList.remove('d-none');
});

// Initialize App
updateBadge();
renderCatalog();