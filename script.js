/* ==========================================
   ICB 3215 - CAFETERIA FOOD ORDERING SYSTEM
   Main JavaScript Application
========================================== */

"use strict";

// APPLICATION DATA
let foods = [];
let activeCategory = "All";
let cart = JSON.parse(localStorage.getItem("icbFoodCart")) || [];

// DOM ELEMENTS
const foodGrid = document.getElementById("foodGrid");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const categoryContainer = document.getElementById("categories");

// SAVE CART TO LOCAL STORAGE
function saveCart() {
    localStorage.setItem("icbFoodCart", JSON.stringify(cart));
    updateCartCount();
}

// SAFE HTML TEXT
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// LOAD FOOD DATA FROM JSON
async function loadFoods() {
    try {
        const response = await fetch("./foods.json");

        if (!response.ok) {
            throw new Error("Unable to load food data");
        }

        foods = await response.json();

        createCategories();
        renderFoods();
        createCartInterface();
        updateCartCount();

    } catch (error) {
        console.error(error);

        if (foodGrid) {
            foodGrid.innerHTML =
                "<p>Food data could not be loaded. Check foods.json.</p>";
        }
    }
}

// CREATE FOOD CATEGORIES
function createCategories() {
    const categories = [
        "All",
        ...new Set(foods.map(food => food.category))
    ];

    categoryContainer.innerHTML = categories.map(category => `
        <button
            class="category-btn ${category === activeCategory ? "active" : ""}"
            data-category="${escapeHTML(category)}">
            ${escapeHTML(category)}
        </button>
    `).join("");
}

// SELECT CATEGORY
function setCategory(category) {
    activeCategory = category;
    createCategories();
    renderFoods();
}

// DISPLAY FOODS USING THE DOM
function renderFoods() {
    if (!foodGrid) return;

    const searchTerm = searchInput.value.toLowerCase();

    let filteredFoods = foods.filter(food => {
        const matchesCategory =
            activeCategory === "All" ||
            food.category === activeCategory;

        const matchesSearch =
            food.name.toLowerCase().includes(searchTerm) ||
            food.category.toLowerCase().includes(searchTerm) ||
            food.description.toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    const sorting = sortSelect.value;

    if (sorting === "low") {
        filteredFoods.sort((a, b) => a.price - b.price);
    }

    if (sorting === "high") {
        filteredFoods.sort((a, b) => b.price - a.price);
    }

    if (sorting === "name") {
        filteredFoods.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }

    document.getElementById("empty").style.display =
        filteredFoods.length ? "none" : "block";

    foodGrid.innerHTML = filteredFoods.map(food => `
        <article class="food-card">

            <img
                src="${escapeHTML(food.image)}"
                alt="${escapeHTML(food.name)}"
                loading="lazy"
                onerror="this.src='https://placehold.co/600x400?text=Food+Image'">

            <div class="food-info">

                <span class="tag">
                    ${escapeHTML(food.category)}
                </span>

                <h3>${escapeHTML(food.name)}</h3>

                <p>${escapeHTML(food.description)}</p>

                <div class="food-bottom">

                    <span class="price">
                        KSh ${Number(food.price).toLocaleString()}
                    </span>

                    <button
                        class="order-btn"
                        data-add="${Number(food.id)}">
                        Add to Cart +
                    </button>

                </div>
            </div>
        </article>
    `).join("");
}

// CREATE SHOPPING CART INTERFACE
function createCartInterface() {

    const cartButton = document.createElement("button");

    cartButton.id = "cartToggle";
    cartButton.className = "primary-btn";
    cartButton.innerHTML = "🛒 Cart (<span id='cartCount'>0</span>)";

    document.querySelector("header").appendChild(cartButton);

    const cartPanel = document.createElement("section");

    cartPanel.id = "cartPanel";
    cartPanel.style.cssText = `
        display:none;
        position:relative;
        background:white;
        padding:25px 7%;
        box-shadow:0 5px 20px #0002;
    `;

    cartPanel.innerHTML = `
        <h2>🛒 Your Shopping Cart</h2>
        <div id="cartItems"></div>

        <h3 id="cartTotal">Total: KSh 0</h3>

        <button id="checkoutButton" class="primary-btn">
            Proceed to Checkout
        </button>

        <button id="closeCart" class="category-btn">
            Continue Shopping
        </button>
    `;

    document.querySelector("header").after(cartPanel);

    document.getElementById("cartToggle").addEventListener("click", () => {
        cartPanel.style.display =
            cartPanel.style.display === "none" ? "block" : "none";

        displayCart();
    });

    document.getElementById("closeCart").addEventListener("click", () => {
        cartPanel.style.display = "none";
    });

    document.getElementById("checkoutButton")
        .addEventListener("click", showCheckout);
}

// UPDATE CART COUNT
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);

    const countElement = document.getElementById("cartCount");

    if (countElement) {
        countElement.textContent = count;
    }
}

// ADD FOOD TO CART
function addToCart(foodId) {

    const food = foods.find(item => item.id === foodId);

    if (!food) return;

    const existingItem = cart.find(item => item.id === foodId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: food.id,
            name: food.name,
            price: food.price,
            quantity: 1
        });
    }

    saveCart();
    displayCart();

    alert(food.name + " added to your cart!");
}

// DISPLAY CART ITEMS
function displayCart() {

    const cartItems = document.getElementById("cartItems");

    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty.</p>";
    } else {

        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">

                <div>
                    <strong>${escapeHTML(item.name)}</strong>
                    <p>KSh ${item.price} × ${item.quantity}</p>
                </div>

                <div>
                    <button data-minus="${item.id}">−</button>
                    <button data-plus="${item.id}">+</button>
                    <button data-remove="${item.id}">Remove</button>
                </div>

            </div>
        `).join("");
    }

    const total = calculateTotal();

    document.getElementById("cartTotal").textContent =
        "Total: KSh " + total.toLocaleString();
}

// CALCULATE TOTAL PRICE
function calculateTotal() {
    return cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );
}

// CHANGE ITEM QUANTITY
function changeQuantity(id, amount) {

    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(product => product.id !== id);
    }

    saveCart();
    displayCart();
}

// REMOVE ITEM FROM CART
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);

    saveCart();
    displayCart();
}

// CHECKOUT FORM
function showCheckout() {

    if (cart.length === 0) {
        alert("Please add food to your cart first.");
        return;
    }

    const oldForm = document.getElementById("checkoutForm");

    if (oldForm) oldForm.remove();

    const form = document.createElement("div");

    form.id = "checkoutForm";

    form.className = "form-container";

    form.style.margin = "25px auto";

    form.innerHTML = `
        <h2>📝 Complete Your Order</h2>

        <form id="customerForm">

            <div class="form-group">
                <label for="customerName">Full Name</label>
                <input
                    type="text"
                    id="customerName"
                    placeholder="Enter your full name"
                    required>
                <small class="error-message" id="nameError"></small>
            </div>

            <div class="form-group">
                <label for="customerPhone">Phone Number</label>
                <input
                    type="tel"
                    id="customerPhone"
                    placeholder="07XXXXXXXX"
                    required>
                <small class="error-message" id="phoneError"></small>
            </div>

            <div class="form-group">
                <label for="orderNotes">Additional Instructions</label>
                <textarea
                    id="orderNotes"
                    placeholder="Any special instructions?"></textarea>
            </div>

            <h3>
                Order Total: KSh
                ${calculateTotal().toLocaleString()}
            </h3>

            <button type="submit" class="primary-btn">
                Place My Order
            </button>

            <button type="button" id="cancelCheckout"
                class="category-btn">
                Cancel
            </button>

        </form>

        <div id="orderResult"></div>
    `;

    document.getElementById("cartPanel").after(form);

    form.scrollIntoView({ behavior: "smooth" });

    document.getElementById("cancelCheckout")
        .addEventListener("click", () => form.remove());

    document.getElementById("customerForm")
        .addEventListener("submit", validateOrder);
}

// VALIDATE CUSTOMER DETAILS
function validateOrder(event) {

    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();

    const phone = document.getElementById("customerPhone").value.trim();

    const phonePattern = /^(?:0[17]\d{8}|\+254[17]\d{8}|254[17]\d{8})$/;

    let valid = true;

    document.getElementById("nameError").textContent = "";
    document.getElementById("phoneError").textContent = "";

    if (name.length < 3) {
        document.getElementById("nameError").textContent =
            "Please enter a valid name.";

        valid = false;
    }

    if (!phonePattern.test(phone)) {
        document.getElementById("phoneError").textContent =
            "Enter a valid Kenyan phone number.";

        valid = false;
    }

    if (!valid) return;

    placeOrder(name, phone);
}

// PLACE CUSTOMER ORDER
function placeOrder(name, phone) {

    const reference = "ICB" + Date.now().toString().slice(-8);

    const order = {
        reference: reference,
        customer: name,
        phone: phone,
        notes: document.getElementById("orderNotes").value.trim(),
        items: [...cart],
        total: calculateTotal(),
        date: new Date().toISOString()
    };

    const orders =
        JSON.parse(localStorage.getItem("icbFoodOrders")) || [];

    orders.push(order);

    localStorage.setItem("icbFoodOrders", JSON.stringify(orders));

    document.getElementById("orderResult").innerHTML = `
        <div style="background:#e5f8ec;padding:20px;margin-top:20px;border-radius:12px">
            <h3 style="color:green">Order Recorded Successfully!</h3>
            <p>Thank you, ${escapeHTML(name)}.</p>
            <p>Order Reference: <strong>${reference}</strong></p>
            <p>Total: KSh ${order.total.toLocaleString()}</p>
            <p>Phone: ${escapeHTML(phone)}</p>
            <p><strong>Note:</strong> This is a local demonstration order, not an online payment or restaurant notification.</p>
        </div>
    `;

    cart = [];

    saveCart();
    displayCart();

    document.getElementById("customerForm").reset();

    document.getElementById("checkoutButton").disabled = true;
}

// EVENT LISTENERS
searchInput.addEventListener("input", renderFoods);

sortSelect.addEventListener("change", renderFoods);

categoryContainer.addEventListener("click", event => {

    const button = event.target.closest("[data-category]");

    if (button) {
        setCategory(button.dataset.category);
    }
});

foodGrid.addEventListener("click", event => {

    const button = event.target.closest("[data-add]");

    if (button) {
        addToCart(Number(button.dataset.add));
    }
});

document.addEventListener("click", event => {

    const plus = event.target.closest("[data-plus]");
    const minus = event.target.closest("[data-minus]");
    const remove = event.target.closest("[data-remove]");

    if (plus) {
        changeQuantity(Number(plus.dataset.plus), 1);
    }

    if (minus) {
        changeQuantity(Number(minus.dataset.minus), -1);
    }

    if (remove) {
        removeFromCart(Number(remove.dataset.remove));
    }
});

// START APPLICATION
loadFoods();
