const MENU = [
  { id: "regular-burger", name: "Regular Burger", description: "Patty only · Buy 1 take 1", price: 55, category: "Burgers", image: "assets/regular-burger.png", tag: "Buy 1 take 1" },
  { id: "cheese-burger", name: "Cheese Burger", description: "Patty with cheese · Buy 1 take 1", price: 65, category: "Burgers", image: "assets/cheese-burger.png", tag: "Buy 1 take 1" },
  { id: "overload-burger", name: "Overload Burger", description: "Lettuce, tomato, onion & cucumber", price: 65, category: "Burgers", image: "assets/overload-burger.png", tag: "Loaded" },
  { id: "egg-burger", name: "Egg Burger", description: "Egg with buns · Buy 1 take 1", price: 50, category: "Burgers", image: "assets/egg-burger.png", tag: "Buy 1 take 1" },
  { id: "regular-fries", name: "Regular Fries", description: "Choose cheese or barbecue flavor", price: 25, category: "Sides", image: "assets/regular-fries.png" },
  { id: "overload-fries", name: "Overload Cheesy Fries", description: "With cheese & burger sauce", price: 55, category: "Sides", image: "assets/overload-fries.png", tag: "Loaded" },
  { id: "siomai", name: "Siomai", description: "Homemade siomai", price: 10, category: "Favorites", image: "assets/siomai.png" },
  { id: "pancit", name: "Pancit Canton & Noodles", description: "Pick your favorite noodles", price: 25, category: "Favorites", image: "assets/pancit.png" },
  { id: "drinks", name: "Drinks", description: "Water, soft drinks or C2", price: 20, category: "Drinks", image: "assets/softdrinks.png" },
  { id: "redhorse", name: "Redhorse", description: "Cold and refreshing", price: 150, category: "Drinks", image: "assets/redhorse.png" }
];

const CATEGORIES = ["All", "Burgers", "Sides", "Favorites", "Drinks"];
const MAX_QUANTITY = 99;
const ORDERS_STORAGE_KEY = "jaysBankOrders";
const cart = new Map();
let activeCategory = "All";
let toastTimeout;

const menuGrid = document.getElementById("menuGrid");
const categoryTabs = document.getElementById("categoryTabs");
const menuSearch = document.getElementById("menuSearch");
const cartDialog = document.getElementById("cartDialog");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const openCartButton = document.getElementById("openCart");
const toast = document.getElementById("toast");
const menuToggle = document.getElementById("menuToggle");
const primaryNav = document.getElementById("primaryNav");
const checkoutForm = document.getElementById("checkoutForm");
const placeOrderButton = document.getElementById("placeOrder");

function formatPrice(amount) {
  return "₱" + amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function renderCategories() {
  categoryTabs.replaceChildren();
  CATEGORIES.forEach(function (category) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "category-tab" + (category === activeCategory ? " active" : "");
    button.textContent = category;
    button.setAttribute("aria-pressed", String(category === activeCategory));
    button.addEventListener("click", function () {
      activeCategory = category;
      renderCategories();
      renderMenu();
    });
    categoryTabs.appendChild(button);
  });
}

function renderMenu() {
  const search = menuSearch.value.trim().toLocaleLowerCase();
  const visibleItems = MENU.filter(function (item) {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch = (item.name + " " + item.description + " " + item.category).toLocaleLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });

  menuGrid.replaceChildren();
  if (visibleItems.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-results";
    empty.textContent = "No menu items match that search. Try another name or category.";
    menuGrid.appendChild(empty);
    return;
  }

  visibleItems.forEach(function (item) {
    const card = document.createElement("article");
    card.className = "menu-card";

    const imageBox = document.createElement("div");
    imageBox.className = "card-image";
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;
    image.loading = "lazy";
    imageBox.appendChild(image);
    if (item.tag) {
      const tag = document.createElement("span");
      tag.className = "card-tag";
      tag.textContent = item.tag;
      imageBox.appendChild(tag);
    }

    const body = document.createElement("div");
    body.className = "card-body";
    const category = document.createElement("p");
    category.className = "card-category";
    category.textContent = item.category;
    const name = document.createElement("h3");
    name.textContent = item.name;
    const description = document.createElement("p");
    description.className = "card-description";
    description.textContent = item.description;

    const bottom = document.createElement("div");
    bottom.className = "card-bottom";
    const price = document.createElement("span");
    price.className = "card-price";
    price.textContent = formatPrice(item.price);
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "add-button";
    addButton.textContent = "+";
    addButton.setAttribute("aria-label", "Add " + item.name + " to your order");
    addButton.addEventListener("click", function () { changeQuantity(item.id, 1); });
    bottom.append(price, addButton);
    body.append(category, name, description, bottom);
    card.append(imageBox, body);
    menuGrid.appendChild(card);
  });
}

function changeQuantity(id, amount) {
  const next = (cart.get(id) || 0) + amount;
  if (next < 0 || next > MAX_QUANTITY) return;
  if (next === 0) cart.delete(id);
  else cart.set(id, next);
  renderCart();
  if (amount > 0) showToast(MENU.find(function (item) { return item.id === id; }).name + " added to your order");
}

function renderCart() {
  const items = MENU.filter(function (item) { return cart.has(item.id); });
  let count = 0;
  let total = 0;
  items.forEach(function (item) {
    const quantity = cart.get(item.id);
    count += quantity;
    total += item.price * quantity;
  });

  cartCount.textContent = count;
  openCartButton.setAttribute("aria-label", "Open your order, " + count + (count === 1 ? " item" : " items"));
  cartTotal.textContent = formatPrice(total);
  placeOrderButton.disabled = count === 0;
  cartItems.replaceChildren();

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    const title = document.createElement("strong");
    title.textContent = "Nothing in your order yet.";
    empty.append(title, document.createTextNode("Add something tasty from the menu to get started."));
    cartItems.appendChild(empty);
    return;
  }

  items.forEach(function (item) {
    const line = document.createElement("div");
    line.className = "cart-line";
    const name = document.createElement("h3");
    name.textContent = item.name;
    const subtotal = document.createElement("strong");
    subtotal.textContent = formatPrice(item.price * cart.get(item.id));
    const controls = document.createElement("div");
    controls.className = "cart-line-controls";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Remove one " + item.name);
    minus.addEventListener("click", function () { changeQuantity(item.id, -1); });
    const quantity = document.createElement("span");
    quantity.textContent = cart.get(item.id);
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Add one " + item.name);
    plus.disabled = cart.get(item.id) === MAX_QUANTITY;
    plus.addEventListener("click", function () { changeQuantity(item.id, 1); });
    controls.append(minus, quantity, plus);
    line.append(name, subtotal, controls);
    cartItems.appendChild(line);
  });
}

function showToast(message) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add("visible");
  toastTimeout = window.setTimeout(function () { toast.classList.remove("visible"); }, 2200);
}

function readOrders() {
  const savedOrders = window.localStorage.getItem(ORDERS_STORAGE_KEY);
  if (savedOrders === null) return [];
  const orders = JSON.parse(savedOrders);
  if (!Array.isArray(orders)) throw new Error("Saved orders are not in the expected format.");
  return orders;
}

checkoutForm.addEventListener("submit", function (event) {
  event.preventDefault();
  if (cart.size === 0) return;

  const customerName = document.getElementById("customerName").value.trim();
  const customerPhone = document.getElementById("customerPhone").value.trim();
  if (!customerName || !customerPhone) {
    showToast("Enter your name and phone number to place the order.");
    return;
  }

  const items = MENU.filter(function (item) { return cart.has(item.id); }).map(function (item) {
    const quantity = cart.get(item.id);
    return { name: item.name, qty: quantity, price: item.price, subtotal: item.price * quantity };
  });
  const total = items.reduce(function (sum, item) { return sum + item.subtotal; }, 0);
  const order = {
    id: Date.now(),
    date: new Date().toISOString(),
    customerName: customerName,
    customerPhone: customerPhone,
    customer: customerName,
    phone: customerPhone,
    orderType: document.getElementById("orderType").value,
    notes: document.getElementById("orderNotes").value.trim(),
    items: items,
    total: total
  };

  try {
    const orders = readOrders();
    orders.push(order);
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch (error) {
    showToast("Order could not be saved in this browser. Please try again or contact the shop.");
    console.error("Could not save customer order:", error);
    return;
  }

  cart.clear();
  renderCart();
  checkoutForm.reset();
  cartDialog.close();
  showToast("Order placed. It is now available in the admin order list.");
});

menuSearch.addEventListener("input", renderMenu);
openCartButton.addEventListener("click", function () { cartDialog.showModal(); });
document.getElementById("closeCart").addEventListener("click", function () { cartDialog.close(); });
cartDialog.addEventListener("click", function (event) {
  if (event.target === cartDialog) cartDialog.close();
});
menuToggle.addEventListener("click", function () {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  primaryNav.classList.toggle("open", !isExpanded);
});
primaryNav.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    menuToggle.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("open");
  });
});

renderCategories();
renderMenu();
renderCart();
