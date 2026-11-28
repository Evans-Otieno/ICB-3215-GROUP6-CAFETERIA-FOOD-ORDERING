// =====================================
// ICB FOOD MENU - GROUP 6
// Main Food Ordering System
// =====================================

const foodGrid = document.getElementById("foodGrid");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const categoryContainer = document.getElementById("categories");
const emptyMessage = document.getElementById("empty");

let foods = [];
let selectedCategory = "All";

let cart = JSON.parse(localStorage.getItem("icbFoodCart")) || [];

// Load food data from JSON
async function loadFoods() {
  try {
    const response = await fetch("./foods.json");

    if (!response.ok) {
      throw new Error("Food data could not be loaded.");
    }

    foods = await response.json();

    displayCategories();
    displayFoods(foods);

  } catch (error) {
    foodGrid.innerHTML =
      "<p>Unable to load meals. Please check foods.json.</p>";

    console.error(error);
  }
}

// Display food categories
function displayCategories() {
  const categories = [
    "All",
    ...new Set(foods.map(food => food.category))
  ];

  categoryContainer.innerHTML = "";

  categories.forEach(category => {
    const button = document.createElement("button");

    button.textContent = category;
    button.className = category === selectedCategory
      ? "active"
      : "";

    button.addEventListener("click", () => {
      selectedCategory = category;
      displayCategories();
      filterFoods();
    });

    categoryContainer.appendChild(button);
  });
}

// Display food cards
function displayFoods(foodList) {
  foodGrid.innerHTML = "";

  emptyMessage.style.display =
    foodList.length === 0 ? "block" : "none";

  foodList.forEach(food => {
    const card = document.createElement("div");

    card.className = "food-card";

    card.innerHTML = `
      <img
        src="${food.image}"
        alt="${food.name}"
        loading="lazy"
        onerror="this.src='https://placehold.co/600x400?text=ICB+Food'"
      >

      <div class="food-info">
        <span class="food-category">${food.category}</span>

        <h3>${food.name}</h3>

        <p>${food.description}</p>

        <div class="food-bottom">
          <strong>KSh ${Number(food.price).toLocaleString()}</strong>

          <button class="add-btn">
            + Add to Cart
          </button>
        </div>
      </div>
    `;

    card.querySelector(".add-btn").addEventListener("click", () => {
      addToCart(food.id);
    });

    foodGrid.appendChild(card);
  });
}

// Search, filter and sort
function filterFoods() {
  const searchTerm = searchInput.value.toLowerCase();

  let filtered = foods.filter(food => {
    const matchesSearch =
      food.name.toLowerCase().includes(searchTerm) ||
      food.category.toLowerCase().includes(searchTerm) ||
      food.description.toLowerCase().includes(searchTerm);

    const matchesCategory =
      selectedCategory === "All" ||
      food.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (sortSelect.value === "low") {
    filtered.sort((a, b) => a.price - b.price);
  }

  if (sortSelect.value === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  if (sortSelect.value === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  displayFoods(filtered);
}

// Add meals to cart
function addToCart(foodId) {
  const food = foods.find(item => item.id === foodId);

  if (!food) return;

  const existingItem = cart.find(item => item.id === foodId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: food.id,
      name: food.name,
      price: Number(food.price),
      image: food.image,
      quantity: 1
    });
  }

  localStorage.setItem("icbFoodCart", JSON.stringify(cart));

  alert(food.name + " added to your cart!");
}

// Event listeners
searchInput.addEventListener("input", filterFoods);
sortSelect.addEventListener("change", filterFoods);

// Start application
loadFoods();
