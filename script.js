const PRODUCTS_URL = "https://onlinestore-663f.restdb.io/rest/products";
const API_KEY = "6b030c05cb1c24c04d625fcc";

window.addEventListener("load", async ()=>{
  await getProducts();
  renderProducts();
});

const productsList = document.getElementById("products")
let products = [];

function renderProducts(){
  products.forEach(({name})=>{
    const el = document.createElement("li")
    el.innerText= name;
    productsList.appendChild(el);
  })
}

async function getProducts() {
  try {
    const res = await fetch(PRODUCTS_URL, {
      headers: {
        "content-type": "aplication/json",
        "x-apikey": API_KEY,
        "cache-control": "no-cache",
      },
    });
    const data = await res.json();
    console.log(data);
    products = data 
  } catch (error) {
    console.error(error);
  }
}
