const PRODUCTS_URL = "https://onlinestore-663f.restdb.io/rest/products";
const API_KEY = "6b030c05cb1c24c04d625fcc";
const ORDERS_URL = "https://onlinestore-663f.restdb.io/rest/orders";

const productsList = document.getElementById("products");
const cartBox = document.getElementById("cart-box");
const cartItems = document.getElementById("cart-items");

let products = [];
let cart = [];

// Завантаження товарів
window.addEventListener("load", async () => {
  await getProducts();
  renderProducts();
});

// Отримання товарів
async function getProducts() {
  try {
    const res = await fetch(PRODUCTS_URL, {
      headers: {
        "content-type": "application/json",
        "x-apikey": API_KEY,
        "cache-control": "no-cache",
      },
    });

    if (!res.ok) throw new Error("Помилка завантаження");

    products = await res.json();
    renderProducts();
  } catch (error) {
    console.error(error);
    productsList.textContent = "Не вдалося завантажити товари";
  }
}

// Відображення товарів
function renderProducts(items = products) {
  productsList.innerHTML = "";

  items.forEach(({ name, desc, img, price }) => {
    const el = document.createElement("li");

    const image = document.createElement("img");
    image.src = img || "";
    image.alt = name || "Product";

    const title = document.createElement("h2");
    title.textContent = name || "No name";

    const description = document.createElement("p");

    const temp = document.createElement("div");
    temp.innerHTML = desc || "";

    description.textContent = temp.textContent.trim();

    const productPrice = document.createElement("h3");
    productPrice.textContent = (price ?? 0) + " $";

    const button = document.createElement("button");
    button.textContent = "Add to cart";

    button.onclick = () => {
      const existingItem = cart.find((item) => item.name === name);

      if (existingItem) {
        existingItem.quantity++;
      } else {
        cart.push({
          name,
          price,
          quantity: 1,
        });
      }

      updateCart();
    };

    el.append(image, title, description, productPrice, button);
    productsList.appendChild(el);
  });
}

// Пошук
document.getElementById("search").addEventListener("input", (e) => {
  const text = e.target.value.toLowerCase();

  const filtered = products.filter((p) =>
    (p.name || "").toLowerCase().includes(text),
  );

  renderProducts(filtered);
});

// Відкрити корзину
document.getElementById("cart").onclick = () => {
  cartBox.classList.toggle("open");
};

// Закрити корзину
document.getElementById("close-cart").onclick = () => {
  cartBox.classList.remove("open");
};

// Update Cart
function updateCart() {
  cartItems.innerHTML = "";

  let total = 0;
  let count = 0;

  cart.forEach((item, index) => {
    const li = document.createElement("li");

    const name = document.createElement("h3");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.textContent = item.price + " $ each";

    const quantityBox = document.createElement("div");
    quantityBox.className = "quantity-box";

    const minusButton = document.createElement("button");
    minusButton.textContent = "-";

    const quantity = document.createElement("span");
    quantity.textContent = item.quantity;

    const plusButton = document.createElement("button");
    plusButton.textContent = "+";

    minusButton.onclick = () => {
      item.quantity--;

      if (item.quantity <= 0) {
        cart.splice(index, 1);
      }

      updateCart();
    };

    plusButton.onclick = () => {
      item.quantity++;
      updateCart();
    };

    quantityBox.append(minusButton, quantity, plusButton);

    const subtotal = document.createElement("p");
    subtotal.textContent =
      "Subtotal: " + (Number(item.price) * item.quantity).toFixed(2) + " $";

    li.append(name, price, quantityBox, subtotal);
    cartItems.appendChild(li);

    total += (Number(item.price) || 0) * item.quantity;
    count += item.quantity;
  });

  document.getElementById("cart-count").textContent = count;
  document.getElementById("total").textContent = total.toFixed(2);
}
// Checkout
const orderModal = document.getElementById("order-modal");

document.getElementById("checkout").onclick = () => {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  // const productsText = cart
  //   .map((item) => item.name + " - " + item.price + " $")
  //   .join("\n");

  // document.getElementById("order-products").value = productsText;

  orderModal.classList.add("open");
};

// Close Modal
document.getElementById("close-modal").onclick = () => {
  orderModal.classList.remove("open");
};

document.getElementById("cancel-order").onclick = () => {
  orderModal.classList.remove("open");
};

// Close Modal When Clicking Outside
orderModal.onclick = (e) => {
  if (e.target === orderModal) {
    orderModal.classList.remove("open");
  }
};

async function createOrder(body) {
  try {
    const options = {
      method: "POST",
      headers: {
        "cache-control": "no-cache",
        "x-apikey": API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    };
    const res = await fetch(ORDERS_URL, options);
    if (!res.ok) {
      throw new Error("Error" + res.status);
    }
    const data = await res.json();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}
const checkOutForm = document.getElementById("customer-form");
checkOutForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const { name, phone, address, zip } = e.target;

  const newOrder = {
    name: name.value,
    phone: phone.value,
    address: address.value,
    post_number: Number(zip.value),
    products: cartItems,
    status: "created",
  };
  createOrder(newOrder);
});
