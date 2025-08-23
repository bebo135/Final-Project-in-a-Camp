

import Swal from "sweetalert2";


const API_URL = "https://fakestoreapi.com/products";

const cart = new Map();




const productsGrid = document.getElementById("products-grid");
const cartDrawer = document.getElementById("cart-drawer");
const overlay = document.getElementById("overlay");
const openCartBtn = document.getElementById("open-cart");
const closeCartBtn = document.getElementById("close-cart");
const cartCount = document.getElementById("cart-count");

const cartItemsEl = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");

openCartBtn.addEventListener("click", () => {
  cartDrawer.classList.remove("translate-x-full");
  overlay.classList.remove("hidden");
});


closeCartBtn.addEventListener("click", closeCart);

overlay.addEventListener("click", closeCart);

function closeCart() {
  cartDrawer.classList.add("translate-x-full");
  overlay.classList.add("hidden");
}

async function fetchProducts() {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error("Failed to fetch products");

  return res.json();
}

function renderProductCard(product) {

  const price = `$${Number(product.price).toFixed(2)}`;
  return `
    <a class="max-w-[300px] mx-auto block  overflow-hidden">
      <div class="w-full max-w-sm aspect-square  shadow-lg">
        <img src="${product.image}" 
             class="w-full h-full rounded-2xl object-contain bg-white p-4">
      </div>
      <div class="mt-5 flex items-center justify-between  overflow-hidden">
        <div>
          <h6 class="font-medium text-lg leading-8 text-gray-500 mb-2 line-clamp-2">${product.title}</h6>
          <h6 class="font-bold text-2xl leading-8 text-[#191918">${price}</h6>
        </div>
        <button
          class="add-to-cart p-2 min-[300px]:p-4 rounded-full  hover:bg-gray-50 bg-white border border-gray-400 flex items-center justify-center group shadow-md shadow-transparent transition-all duration-500 hover:shadow-gray-300 hover:border-gray-500 hover:bg-gray-50"
          data-id="${product.id}"
          aria-label="Add T Cart">
            <svg class="stroke-gray-900 transition-all duration-500 group-hover:stroke-black
              xmlns="http://www.w3.org/2000/svg" width="27" height="27" viewBox="0 0 48 48">
                            <g fill="none">
                                <path d="M39 32H13L8 12h36z" />
                                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"
                                    stroke-width="4" d="M3 6h3.5L8 12m0 0l5 20h26l5-20z" />
                                <circle cx="13" cy="39" r="3" stroke="currentColor" stroke-linecap="round"
                                    stroke-linejoin="round" stroke-width="4" />
                                <circle cx="39" cy="39" r="3" stroke="currentColor" stroke-linecap="round"
                                    stroke-linejoin="round" stroke-width="4" />
                            </g>
                        </svg>
        </button>
      </div>
    </a>
  `;
}

// إضافة للسلة
function addToCart(product) {
  const existing = cart.get(product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.set(product.id, { product, qty: 1 });
  }
  updateCartUI();

  // عرض Toast
  
  Swal.fire({
    toast: 'true',
    position: 'bottom-start',
    icon: 'success',
    title: 'Okay Add To Cart',
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar:'true'
  });
}


// إزالة عنصر من السلة تماماً
function removeFromCart(productId) {
  cart.delete(productId);
  updateCartUI();
}

// زيادة/تنقيص الكمية
function increment(productId) {
  const item = cart.get(productId);
  if (!item) return;
  item.qty += 1;
  updateCartUI();
}

function decrement(productId) {
  const item = cart.get(productId);
  if (!item) return;
  item.qty -= 1;
  if (item.qty <= 0) cart.delete(productId);
  updateCartUI();
}

// رسم عناصر السلة
function renderCartItem({ product, qty }) {
  const price = Number(product.price);
  const lineTotal = (price * qty).toFixed(2);
  const safeTitle = escapeHtml(product.title);

  return `
    <div class="border rounded-lg p-3 flex gap-3">
      <img src="${product.image}" alt="${safeTitle}" class="w-[100px] h-[100px] object-contain bg-white rounded-sm">
      <div class="flex-1">
        <div class="flex items-start justify-between gap-2">
          <h4 class="font-medium line-clamp-2">${safeTitle}</h4>
          <button class="text-white border border-gray-500 hover:border-none  hover:bg-black hover:underline bg-gray-300 rounded-2xl px-3 remove-item" data-id="${product.id}">Delete</button>
        </div>
        <div class="mt-2 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <button class="decrement rounded  border px-2  hover:bg-[#000] hover:text-white hover:border-none"  data-id="${product.id}">-</button>
            <span class="px-2">${qty}</span>
            <button class="increment rounded border px-2 hover:bg-black hover:text-white hover:border-none" data-id="${product.id}">+</button>
          </div>
          <div class="font-bold">$${lineTotal}</div>
        </div>
      </div>
    </div>
  `;
}


function updateCartUI() {
  const count = Array.from(cart.values()).reduce((acc, it) => acc + it.qty, 0);
  cartCount.textContent = count;


  if (cart.size === 0) {
    cartItemsEl.innerHTML = `<p class="text-center text-gray-500">The Cart is Empty</p>`;
  } else {
    cartItemsEl.innerHTML = Array.from(cart.values()).map(renderCartItem).join("");
  }
  const total = Array.from(cart.values()).reduce((acc, it) => acc + it.product.price * it.qty, 0);
  cartTotalEl.textContent = `$${total.toFixed(2)}`;
}


productsGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-to-cart");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  
  const product = productsCache.find((p) => p.id === id);
  if (product) addToCart(product);
});


cartItemsEl.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".remove-item");
  const incBtn = e.target.closest(".increment");
  const decBtn = e.target.closest(".decrement");

  if (removeBtn) {
    removeFromCart(Number(removeBtn.dataset.id));
    return;
  }
  if (incBtn) {
    increment(Number(incBtn.dataset.id));
    return;
  }
  if (decBtn) {
    decrement(Number(decBtn.dataset.id));
    return;
  }
});


let productsCache = [];


function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


(async function init() {
  try {
    const products = await fetchProducts();
    productsCache = products;


    productsGrid.innerHTML = products.map(renderProductCard).join("");


    updateCartUI();


  } catch (err) {
    console.error(err);
    productsGrid.innerHTML = `<p class="text-red-600">An error occurred while fetching products</p>`;
  }
})();

        // الطريقة الأكيدة التي تعمل 100%
        function initMenu() {
            const hamburgerButton = document.getElementById('hamburgerButton');
            const mobileMenu = document.getElementById('mobileMenu');
            
            if (!hamburgerButton || !mobileMenu) {
                console.error('العناصر غير موجودة! تأكد من:');
                console.log('1- أن الـ IDs مطابقة تماماً');
                console.log('2- أن العناصر موجودة في الـ HTML');
                console.log('3- أن السكريبت يعمل بعد تحميل العناصر');
return;
            }
            
            hamburgerButton.addEventListener('click', function(e) {
                e.stopPropagation();
                mobileMenu.classList.toggle('hidden');
                hamburgerButton.innerHTML = mobileMenu.classList.contains('hidden') 
                    ? ' <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7" /> </svg>' 
                    : ' <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7" /> </svg>' ;
            });
            
            document.addEventListener('click', function(e) {
                if (!mobileMenu.contains(e.target) && e.target !== hamburgerButton) {
                    mobileMenu.classList.add('hidden');
                    hamburgerButton.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7" /> </svg>';
                }
            });
        }
        
        // ننتظر تحميل الصفحة بالكامل
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initMenu);
        } else {
            initMenu();
        }
    