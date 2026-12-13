const PRODUCTS_URL = "https://onlinestore-663f.restdb.io/rest/products";
const API_KEY = "6b030c05cb1c24c04d625fcc";
const ORDERS_URL = "https://onlinestore-663f.restdb.io/rest/orders";

const headers = {
  "Content-Type": "application/json",
  "x-apikey": API_KEY,
  "cache-control": "no-cache",
};

// ELEMENTS
const productsTab = document.getElementById("products-tab");
const ordersTab = document.getElementById("orders-tab");

const productsSection = document.getElementById("products-section");
const ordersSection = document.getElementById("orders-section");

const productForm = document.getElementById("product-form");
const productsList = document.getElementById("products-list");
const ordersList = document.getElementById("orders-list");

const refreshOrdersButton = document.getElementById("refresh-orders");

// TABS
productsTab.onclick = () => {
  productsSection.hidden = false;
  ordersSection.hidden = true;

  productsTab.classList.add("active");
  ordersTab.classList.remove("active");

  getProducts();
};

ordersTab.onclick = () => {
  productsSection.hidden = true;
  ordersSection.hidden = false;

  ordersTab.classList.add("active");
  productsTab.classList.remove("active");

  getOrders();
};

// ADD PRODUCT
productForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.target;

  const product = {
    name: form.elements.name.value.trim(),
    desc: form.elements.desc.value.trim(),
    img: form.elements.img.value.trim(),
    price: Number(form.elements.price.value),
  };

  if (
    !product.name ||
    !product.desc ||
    !product.img ||
    !Number.isFinite(product.price) ||
    product.price < 0
  ) {
    alert("Please fill in all fields correctly.");
    return;
  }

  try {
    const res = await fetch(PRODUCTS_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(product),
    });

    if (!res.ok) {
      throw new Error("Error " + res.status);
    }

    alert("Product added successfully!");

    form.reset();
    await getProducts();
  } catch (error) {
    console.error(error);
    alert("Failed to add product: " + error.message);
  }
});

// GET PRODUCTS
async function getProducts() {
  productsList.textContent = "Loading products...";

  try {
    const res = await fetch(PRODUCTS_URL, {
      method: "GET",
      headers,
    });

    if (!res.ok) {
      throw new Error("Error " + res.status);
    }

    const products = await res.json();

    productsList.innerHTML = "";

    if (!Array.isArray(products) || products.length === 0) {
      productsList.textContent = "No products found.";
      return;
    }

    products.forEach((product) => {
      const card = document.createElement("div");
      card.className = "product-card";

      const img = document.createElement("img");
      img.src = product.img || "";
      img.alt = product.name || "Product";

      img.onerror = () => {
        img.style.display = "none";
      };

      const name = document.createElement("h3");
      name.textContent = product.name || "No name";

      const description = document.createElement("p");
      description.textContent = product.desc || "No description";

      const price = document.createElement("p");
      price.textContent = Number(product.price || 0).toFixed(2) + " $";

      const removeButton = document.createElement("button");
      removeButton.textContent = "Remove";
      removeButton.className = "remove-button";

      removeButton.addEventListener("click", () => {
        deleteProduct(product._id, removeButton);
      });

      card.append(img, name, description, price, removeButton);

      productsList.appendChild(card);
    });
  } catch (error) {
    console.error(error);
    productsList.textContent = "Failed to load products: " + error.message;
  }
}

// DELETE PRODUCT
async function deleteProduct(id, button) {
  if (!id) {
    alert("Product ID not found.");
    return;
  }

  button.disabled = true;
  button.textContent = "Removing...";

  try {
    const res = await fetch(`${PRODUCTS_URL}/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers,
    });

    if (!res.ok) {
      throw new Error("Error " + res.status);
    }

    await getProducts();
  } catch (error) {
    console.error(error);
    alert("Failed to delete product: " + error.message);

    button.disabled = false;
    button.textContent = "Remove";
  }
}
// UPDATE ORDER STATUS
async function completeOrder(orderId, button) {
  button.disabled = true;
  button.textContent = "Updating...";

  try {
    const res = await fetch(
      `${ORDERS_URL}/${encodeURIComponent(orderId)}`,
      {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          status: "completed"
        })
      }
    );

    if (!res.ok) {
      throw new Error("Error " + res.status);
    }

    await getOrders();

  } catch (error) {
    console.error(error);
    alert("Failed to update order: " + error.message);

    button.disabled = false;
    button.textContent = "Mark as completed";
  }
}
// DELETE COMPLETED ORDER
async function deleteOrder(orderId, button) {
  button.disabled = true;
  button.textContent = "Removing...";

  try {
    const res = await fetch(
      `${ORDERS_URL}/${encodeURIComponent(orderId)}`,
      {
        method: "DELETE",
        headers
      }
    );

    if (!res.ok) {
      throw new Error("Error " + res.status);
    }

    await getOrders();

  } catch (error) {
    console.error(error);
    alert("Failed to delete order: " + error.message);

    button.disabled = false;
    button.textContent = "Remove";
  }
}
// GET ORDERS
async function getOrders() {
  ordersList.textContent = "Loading orders...";

  try {
    const res = await fetch(ORDERS_URL, {
      method: "GET",
      headers,
    });

    if (!res.ok) {
      throw new Error("Error " + res.status);
    }

    const orders = await res.json();

    console.log("Orders from RestDB:", orders);

    ordersList.innerHTML = "";

    if (!Array.isArray(orders) || orders.length === 0) {
      ordersList.textContent = "No orders yet.";
      return;
    }

    orders.forEach((order) => {
      const card = document.createElement("div");
      card.className = "order-card";

      const title = document.createElement("h3");
      title.textContent = "Order #" + (order._id || "Unknown");

      const customer = document.createElement("p");
      customer.textContent = "Customer: " + (order.name || "Unknown");

      const phone = document.createElement("p");
      phone.textContent = "Phone: " + (order.phone || "Unknown");

      const address = document.createElement("p");
      address.textContent = "Address: " + (order.address || "Unknown");

      const zip = document.createElement("p");
      zip.textContent = "Post number: " + (order.post_number ?? "Unknown");

    const status = document.createElement("p");
    status.textContent = "Status: " + (order.status || "created");

    const completeButton = document.createElement("button");
    completeButton.textContent = "Mark as completed";
    completeButton.className = "complete-button";
     let removeOrderButton = null;

     if (order.status === "completed") {
       completeButton.textContent = "Completed ✓";
       completeButton.disabled = true;

       removeOrderButton = document.createElement("button");
       removeOrderButton.textContent = "Remove";
       removeOrderButton.className = "remove-button";

       removeOrderButton.addEventListener("click", () => {
         deleteOrder(order._id, removeOrderButton);
       });
     } else {
       completeButton.addEventListener("click", () => {
         completeOrder(order._id, completeButton);
       });
     }

      const productsTitle = document.createElement("h4");
      productsTitle.textContent = "Products:";

      const productList = document.createElement("ul");

      let total = 0;

      if (Array.isArray(order.products)) {
        order.products.forEach((product) => {
          const li = document.createElement("li");

          const quantity = Number(product.quantity) || 1;
          const price = Number(product.price) || 0;

          li.textContent =
            (product.name || "Product") +
            " x " +
            quantity +
            " — " +
            (price * quantity).toFixed(2) +
            " $";

          total += price * quantity;

          productList.appendChild(li);
        });
      } else {
        productList.textContent = "No product information";
      }

      const totalPrice = document.createElement("h3");
      totalPrice.textContent = "Total: " + total.toFixed(2) + " $";

    card.append(
  title,
  customer,
  phone,
  address,
  zip,
  status,
  completeButton
);

if (removeOrderButton) {
  card.appendChild(removeOrderButton);
}

card.append(
  productsTitle,
  productList,
  totalPrice
);

      ordersList.appendChild(card);
    });
  } catch (error) {
    console.error(error);
    ordersList.textContent = "Failed to load orders: " + error.message;
  }
}

// REFRESH ORDERS
refreshOrdersButton.onclick = getOrders;

// INITIAL LOAD
getProducts();

