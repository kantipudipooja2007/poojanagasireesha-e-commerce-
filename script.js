
"use strict";

// 1. PRODUCT DATA
// Prices are numbers. They are formatted as rupees only when displayed.

const products = [
  {
    id: 101,
    name: "Classic Water Bottle",
    price: 299,
    category: "Home",
    description: "A reusable bottle for everyday hydration.",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=700&q=80",
    tag: "Everyday pick"
  },
  {
    id: 102,
    name: "Creative Notebook",
    price: 149,
    category: "Work",
    description: "A simple notebook for plans and ideas.",
    image: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=700&q=80",
    tag: "Study essential"
  },
  {
    id: 103,
    name: "Wireless Headphones",
    price: 899,
    category: "Technology",
    description: "Enjoy music and focus time wherever you go.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80",
    tag: "Popular"
  },
  {
    id: 104,
    name: "Everyday Backpack",
    price: 749,
    category: "Accessories",
    description: "A practical bag for college and daily travel.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80",
    tag: "Daily favourite"
  },
  {
    id: 105,
    name: "Ceramic Coffee Mug",
    price: 199,
    category: "Kitchen",
    description: "A lovely mug for your favourite hot drink.",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=80",
    tag: "Cozy choice"
  },
  {
    id: 106,
    name: "Modern Desk Lamp",
    price: 649,
    category: "Home",
    description: "A neat lighting choice for your study desk.",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=80",
    tag: "Work favourite"
  },
  {
    id: 107,
    name: "Everyday Tote Bag",
    price: 349,
    category: "Accessories",
    description: "A handy carry bag for shopping and outings.",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80",
    tag: "Easy carry"
  },
  {
    id: 108,
    name: "Lunch Box",
    price: 279,
    category: "Kitchen",
    description: "A useful lunch companion for busy days.",
    image: "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=700&q=80",
    tag: "Daily essential"
  }
];

// 2. ELEMENTS

const productGrid = document.getElementById("productGrid");
const productCount = document.getElementById("productCount");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const noResults = document.getElementById("noResults");

const cartCount = document.getElementById("cartCount");
const cartSectionCount = document.getElementById("cartSectionCount");
const cartItems = document.getElementById("cartItems");

const subtotalElement = document.getElementById("subtotal");
const deliveryElement = document.getElementById("delivery");
const grandTotalElement = document.getElementById("grandTotal");
const deliveryNote = document.getElementById("deliveryNote");

const checkoutButton = document.getElementById("checkoutButton");
const checkoutDialog = document.getElementById("checkoutDialog");
const dialogItems = document.getElementById("dialogItems");

// 3. SHOPPING CART STATE

const STORAGE_KEY = "everydayCartItems";

function loadSavedCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      return {};
    }

    const cleanCart = {};

    for (const [id, quantity] of Object.entries(saved)) {
      const productExists = products.some(
        product => product.id === Number(id)
      );

      if (
        productExists &&
        Number.isInteger(quantity) &&
        quantity > 0
      ) {
        cleanCart[id] = quantity;
      }
    }

    return cleanCart;
  } catch (error) {
    console.warn("Could not load the saved cart.", error);
    return {};
  }
}

let cart = loadSavedCart();

// 4. MONEY FORMAT

function formatMoney(amount) {
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });
}

// 5. SAVE CART

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  renderCart();
}

// 6. RENDER PRODUCTS FROM THE ARRAY

function renderProducts() {
  const searchText = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;

  const filteredProducts = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchText) ||
      product.category.toLowerCase().includes(searchText) ||
      product.description.toLowerCase().includes(searchText);

    const matchesCategory =
      selectedCategory === "all" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  productCount.textContent =
    `${filteredProducts.length} product${filteredProducts.length === 1 ? "" : "s"}`;

  noResults.hidden = filteredProducts.length !== 0;

  productGrid.innerHTML = filteredProducts.map(product => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img
          class="product-image"
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
        >
        <span class="product-tag">${product.tag}</span>
      </div>

      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <p class="product-description">${product.description}</p>

        <div class="product-bottom">
          <span class="product-price">${formatMoney(product.price)}</span>
          <button
            class="add-button"
            type="button"
            data-add="${product.id}"
          >
            + Add to cart
          </button>
        </div>
      </div>
    </article>
  `).join("");

  // Give a neat fallback if an external photograph fails to load.
  productGrid.querySelectorAll(".product-image").forEach(image => {
    image.addEventListener("error", () => {
      image.style.display = "none";
      image.parentElement.classList.add("image-unavailable");
    }, { once: true });
  });
}

// 7. CREATE CATEGORY OPTIONS FROM PRODUCT DATA

function loadCategories() {
  const categories = [...new Set(
    products.map(product => product.category)
  )];

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });
}

// 8. ADD PRODUCT TO CART

function addToCart(id) {
  const product = products.find(item => item.id === id);

  if (!product) return;

  cart[id] = (cart[id] || 0) + 1;
  saveCart();
}

// 9. CHANGE QUANTITY OR REMOVE PRODUCT

function changeQuantity(id, difference) {
  const product = products.find(item => item.id === id);

  if (!product || !cart[id]) return;

  cart[id] += difference;

  if (cart[id] <= 0) {
    delete cart[id];
  }

  saveCart();
}

function removeItem(id) {
  if (!cart[id]) return;

  delete cart[id];
  saveCart();
}

// 10. CALCULATE ALL TOTALS USING REDUCE

function calculateTotals() {
  const subtotal = Object.entries(cart).reduce(
    (total, [id, quantity]) => {
      const product = products.find(
        item => item.id === Number(id)
      );

      if (!product) return total;

      return total + product.price * quantity;
    },
    0
  );

  // Delivery is ₹40 below ₹500.
  // Delivery is free for orders of ₹500 or more.

  const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

  return {
    subtotal,
    delivery,
    total: subtotal + delivery
  };
}

// 11. DISPLAY CART PRODUCTS

function renderCart() {
  const entries = Object.entries(cart);

  const totalItems = entries.reduce(
    (sum, [, quantity]) => sum + quantity,
    0
  );

  cartCount.textContent = totalItems;
  cartSectionCount.textContent =
    `${totalItems} item${totalItems === 1 ? "" : "s"}`;

  if (entries.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <span>🛒</span>
        <h3>Your cart is waiting!</h3>
        <p>Add a few lovely finds to see them here.</p>
        <a href="#shop" class="text-link">Explore products →</a>
      </div>
    `;
  } else {
    cartItems.innerHTML = entries.map(([id, quantity]) => {
      const product = products.find(
        item => item.id === Number(id)
      );

      if (!product) return "";

      return `
        <article class="cart-row">
          <img src="${product.image}" alt="${product.name}" loading="lazy">

          <div>
            <h4 class="cart-product-name">${product.name}</h4>
            <span class="cart-product-price">
              ${formatMoney(product.price)} each
            </span>

            <div class="quantity-controls">
              <button
                type="button"
                data-action="decrease"
                data-id="${product.id}"
                aria-label="Decrease ${product.name} quantity"
              >−</button>

              <span class="quantity-number">${quantity}</span>

              <button
                type="button"
                data-action="increase"
                data-id="${product.id}"
                aria-label="Increase ${product.name} quantity"
              >+</button>

              <button
                class="remove-button"
                type="button"
                data-action="remove"
                data-id="${product.id}"
              >Remove</button>
            </div>
          </div>

          <strong class="cart-line-total">
            ${formatMoney(product.price * quantity)}
          </strong>
        </article>
      `;
    }).join("");

    cartItems.querySelectorAll("img").forEach(image => {
      image.addEventListener("error", () => {
        image.style.display = "none";
      }, { once: true });
    });
  }

  renderSummary();
}

// 12. UPDATE ORDER SUMMARY

function renderSummary() {
  const totals = calculateTotals();

  subtotalElement.textContent = formatMoney(totals.subtotal);
  deliveryElement.textContent = formatMoney(totals.delivery);
  grandTotalElement.textContent = formatMoney(totals.total);

  checkoutButton.disabled = totals.subtotal === 0;

  if (totals.subtotal === 0) {
    deliveryNote.textContent = "Add products to calculate delivery.";
  } else if (totals.delivery === 0) {
    deliveryNote.textContent = "Great! Your order qualifies for free delivery.";
  } else {
    deliveryNote.textContent =
      `Add ${formatMoney(500 - totals.subtotal)} more for free delivery.`;
  }
}

// 13. CHECKOUT PREVIEW

function openCheckoutPreview() {
  if (Object.keys(cart).length === 0) return;

  const totals = calculateTotals();

  dialogItems.innerHTML = Object.entries(cart).map(([id, quantity]) => {
    const product = products.find(
      item => item.id === Number(id)
    );

    if (!product) return "";

    return `
      <div class="dialog-item">
        <span>${product.name} × ${quantity}</span>
        <strong>${formatMoney(product.price * quantity)}</strong>
      </div>
    `;
  }).join("");

  document.getElementById("dialogSubtotal").textContent =
    formatMoney(totals.subtotal);

  document.getElementById("dialogDelivery").textContent =
    formatMoney(totals.delivery);

  document.getElementById("dialogTotal").textContent =
    formatMoney(totals.total);

  checkoutDialog.showModal();
}

// 14. EVENT LISTENERS

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");

  if (!button) return;

  addToCart(Number(button.dataset.add));
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");

  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "increase") {
    changeQuantity(id, 1);
  } else if (action === "decrease") {
    changeQuantity(id, -1);
  } else if (action === "remove") {
    removeItem(id);
  }
});

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);

checkoutButton.addEventListener("click", openCheckoutPreview);

document.getElementById("closeDialog").addEventListener("click", () => {
  checkoutDialog.close();
});

document.getElementById("doneButton").addEventListener("click", () => {
  checkoutDialog.close();
  document.getElementById("shop").scrollIntoView({
    behavior: "smooth"
  });
});

// 15. START THE APPLICATION

loadCategories();
renderProducts();
renderCart();

console.log("Everyday Cart is ready!");
