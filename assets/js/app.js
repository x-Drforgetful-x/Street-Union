
const BUSINESS_NAME = "Street Union";
const WHATSAPP_NUMBER = "27729967675";

/**
 * Apps Script Web App URL
 * This endpoint will accept BOTH:
 *  - subscribe payload (type="subscribe") => saves to Subscribers sheet
 *  - order payload (type="order") => saves to Orders sheet + generates SU-PTA-000123 ref
 *
 * NOTE: You cannot POST directly to a Google Sheets URL.
 * You MUST use an Apps Script Web App URL here.
 */
const GOOGLE_SCRIPT_WEBAPP_URL = ""; // paste Apps Script Web App URL
const ORDER_PREFIX = "SU-PTA-";

// Delivery fees (Uber-style tiers - edit anytime)
const DELIVERY_AREAS = [
  { id:"pta_around", label:"Pretoria & Around Pretoria - R70", fee:70 },
  { id:"pta_wider", label:"Wider Pretoria (extra distance) - R100", fee:100 },
  { id:"outside_pta", label:"Outside Pretoria - R150", fee:150 },
  { id:"other_places", label:"Other Places / Far - R200", fee:200 },
];

// Products (you can expand later)
const PRODUCTS = [
  // Burgers (range)
  { id:"b1", name:"Union Smash Burger", price:89, category:"Burgers", tag:"BEEF", desc:"Double smash, cheese, house sauce, pickles.", image:"https://placehold.co/900x600?text=Smash+Burger" },
  { id:"b2", name:"Chicken Burger", price:85, category:"Burgers", tag:"CHICKEN", desc:"Crispy chicken, slaw, spicy mayo.", image:"https://placehold.co/900x600?text=Chicken+Burger" },
  { id:"b3", name:"Cheese Bomb Burger", price:99, category:"Burgers", tag:"BEEF", desc:"Extra cheese, caramelized onions, sauce.", image:"https://placehold.co/900x600?text=Cheese+Burger" },

  // Wraps
  { id:"w1", name:"Fire Chicken Wrap", price:75, category:"Wraps", tag:"WRAP", desc:"Spicy chicken strips, slaw, chipotle mayo.", image:"https://placehold.co/900x600?text=Chicken+Wrap" },
  { id:"w2", name:"Beef Loaded Wrap", price:79, category:"Wraps", tag:"WRAP", desc:"Beef strips, cheese, peppers, sauce.", image:"https://placehold.co/900x600?text=Beef+Wrap" },

  // Wings
  { id:"wg1", name:"Sticky Wings (8)", price:95, category:"Wings", tag:"WINGS", desc:"Sweet heat glaze, juicy wings.", image:"https://placehold.co/900x600?text=Wings" },
  { id:"wg2", name:"Hot Wings (8)", price:95, category:"Wings", tag:"HOT", desc:"Spicy burn, crispy bite.", image:"https://placehold.co/900x600?text=Hot+Wings" },

  // Tacos
  { id:"t1", name:"Street Tacos (3)", price:79, category:"Tacos", tag:"TACOS", desc:"3 tacos with salsa, onions, lime.", image:"https://placehold.co/900x600?text=Tacos" },

  // Sides
  { id:"s1", name:"Crispy Samosas (6)", price:55, category:"Sides", tag:"SNACK", desc:"Golden crunch with spicy dip.", image:"https://placehold.co/900x600?text=Samosas" },
  { id:"x1", name:"Loaded Chips", price:49, category:"Sides", tag:"CHIPS", desc:"Cheese, sauce, spice (optional).", image:"https://placehold.co/900x600?text=Loaded+Chips" },

  // Drinks
  { id:"d1", name:"Soft Drink", price:20, category:"Drinks", tag:"DRINK", desc:"Ice cold. Ask flavours in notes.", image:"https://placehold.co/900x600?text=Soft+Drink" },
];

// ======================
// Storage helpers
// ======================
function getCart(){ return JSON.parse(localStorage.getItem("cart") || "[]"); }
function setCart(cart){ localStorage.setItem("cart", JSON.stringify(cart)); refreshUI(); }
function findProduct(id){ return PRODUCTS.find(p => p.id === id); }
function money(n){ return `R${Number(n).toFixed(0)}`; }
function cartQtyTotal(){ return getCart().reduce((s,i)=>s+i.qty,0); }
function inCartQty(id){
  const item = getCart().find(i=>i.id===id);
  return item ? item.qty : 0;
}

// ======================
// UI refresh
// ======================
function refreshUI(){
  document.querySelectorAll("[data-cart-count]").forEach(el => el.textContent = cartQtyTotal());

  document.querySelectorAll("[data-add-btn]").forEach(btn => {
    const id = btn.getAttribute("data-add-btn");
    const qty = inCartQty(id);
    if(qty>0){
      btn.classList.remove("btn-glow");
      btn.classList.add("btn-outline-light");
      btn.innerHTML = `In Cart (${qty}) <i class="fa-solid fa-check ms-2"></i>`;
    } else {
      btn.classList.add("btn-glow");
      btn.classList.remove("btn-outline-light");
      btn.innerHTML = `Add to Cart <i class="fa-solid fa-cart-plus ms-2"></i>`;
    }
  });

  // Mini cart
  const list = document.getElementById("miniCartList");
  const totalEl = document.getElementById("miniCartTotal");
  const empty = document.getElementById("miniCartEmpty");
  if(list && totalEl && empty){
    const cart = getCart();
    if(cart.length===0){
      list.innerHTML = "";
      empty.style.display = "block";
      totalEl.textContent = money(0);
      return;
    }
    empty.style.display = "none";
    let total=0;
    list.innerHTML = cart.map(i=>{
      const p = findProduct(i.id);
      const line = p.price*i.qty;
      total += line;
      return `
        <div class="d-flex justify-content-between align-items-center py-2 border-bottom border-light border-opacity-10">
          <div>
            <div class="fw-bold">${p.name}</div>
            <div class="text-white-50 small">${money(p.price)} • Qty ${i.qty}</div>
          </div>
          <div class="d-flex gap-2 align-items-center">
            <button class="btn btn-sm btn-outline-light" onclick="changeQty('${p.id}', -1)">-</button>
            <button class="btn btn-sm btn-outline-light" onclick="changeQty('${p.id}', 1)">+</button>
          </div>
        </div>
      `;
    }).join("");
    totalEl.textContent = money(total);
  }
}

// ======================
// Cart actions
// ======================
function addToCart(id){
  const cart = getCart();
  const item = cart.find(i=>i.id===id);
  if(item) item.qty += 1;
  else cart.push({id, qty:1});
  setCart(cart);
}
function changeQty(id, delta){
  const cart = getCart();
  const item = cart.find(i=>i.id===id);
  if(!item) return;
  item.qty += delta;
  const updated = cart.filter(x=>x.qty>0);
  setCart(updated);
  if(typeof renderCartPage === "function") renderCartPage();
}
function clearCart(){
  setCart([]);
  if(typeof renderCartPage === "function") renderCartPage();
}

// ======================
// Year
// ======================
function setYear(){
  document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
}

// ======================
// Categories + filtering
// ======================
let activeCategory = "All";
function getCategories(){
  const cats = Array.from(new Set(PRODUCTS.map(p=>p.category))).sort();
  return ["All", ...cats];
}
function renderCategoryBar(){
  const bar = document.getElementById("categoryBar");
  if(!bar) return;
  const cats = getCategories();
  bar.innerHTML = cats.map(c => `
    <button class="cat-btn ${c===activeCategory?'active':''}" onclick="setCategory('${c.replace(/'/g,"\\'")}')">${c}</button>
  `).join("");
}
function setCategory(cat){
  activeCategory = cat;
  renderCategoryBar();
  applyFilters();
}
function applyFilters(){
  const q = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();
  let list = PRODUCTS;

  if(activeCategory !== "All"){
    list = list.filter(p=>p.category===activeCategory);
  }
  if(q){
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q) ||
      p.tag.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }
  renderProducts(list);
}
function renderProducts(list){
  const grid = document.getElementById("productGrid");
  if(!grid) return;

  const q = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();
  if(activeCategory === "All" && !q){
    const cats = getCategories().filter(c=>c!=="All");
    grid.innerHTML = cats.map(cat=>{
      const items = PRODUCTS.filter(p=>p.category===cat);
      return `
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-end flex-wrap gap-2 mt-2">
            <div>
              <h3 class="fw-bold mb-1">${cat}</h3>
              <div class="text-muted">Explore our ${cat.toLowerCase()} range</div>
            </div>
            <button class="cat-btn" onclick="setCategory('${cat.replace(/'/g,"\\'")}')">View ${cat}</button>
          </div>
          <hr class="border-light border-opacity-10 mt-2 mb-3">
        </div>
        ${items.map(p=>productCard(p)).join("")}
      `;
    }).join("");
  } else {
    grid.innerHTML = list.map(p=>productCard(p)).join("");
  }

  refreshUI();
}
function productCard(p){
  return `
    <div class="col-sm-6 col-lg-4">
      <div class="card product-card h-100 p-3">
        <img class="product-img mb-3" src="${p.image}" alt="${p.name}" loading="lazy">
        <div class="d-flex justify-content-between align-items-start gap-2">
          <div>
            <div class="badge badge-soft mb-2">${p.category} • ${p.tag}</div>
            <div class="h5 product-title mb-1">${p.name}</div>
          </div>
          <div class="fw-bold">${money(p.price)}</div>
        </div>
        <div class="product-desc small mb-3">${p.desc}</div>
        <button class="btn w-100 mt-auto btn-glow" data-add-btn="${p.id}" onclick="addToCart('${p.id}')">
          Add to Cart <i class="fa-solid fa-cart-plus ms-2"></i>
        </button>
      </div>
    </div>
  `;
}

// ======================
// Delivery UI
// ======================
function toggleDelivery(){
  const on = document.getElementById("deliveryToggle")?.checked;
  const fields = document.getElementById("deliveryFields");
  if(fields) fields.style.display = on ? "block" : "none";
  updateTotals();
}
function populateDeliveryAreas(){
  const sel = document.getElementById("deliveryArea");
  if(!sel) return;
  sel.innerHTML = DELIVERY_AREAS.map(x=>`<option value="${x.id}">${x.label}</option>`).join("");
}
function getSelectedDeliveryFee(){
  const deliveryOn = !!document.getElementById("deliveryToggle")?.checked;
  if(!deliveryOn) return 0;
  const areaId = document.getElementById("deliveryArea")?.value || DELIVERY_AREAS[0].id;
  const feeObj = DELIVERY_AREAS.find(x=>x.id===areaId) || DELIVERY_AREAS[0];
  return feeObj.fee;
}
function getSelectedDeliveryLabel(){
  const deliveryOn = !!document.getElementById("deliveryToggle")?.checked;
  if(!deliveryOn) return "";
  const areaId = document.getElementById("deliveryArea")?.value || DELIVERY_AREAS[0].id;
  const feeObj = DELIVERY_AREAS.find(x=>x.id===areaId) || DELIVERY_AREAS[0];
  return feeObj.label;
}
function updateTotals(){
  const subtotalEl = document.getElementById("cartSubtotal");
  const feeEl = document.getElementById("deliveryFeeText");
  const grandEl = document.getElementById("grandTotal");
  if(!subtotalEl || !grandEl) return;

  const cart = getCart();
  let subtotal=0;
  cart.forEach(i=>{
    const p = findProduct(i.id);
    subtotal += p.price*i.qty;
  });
  const fee = getSelectedDeliveryFee();
  if(feeEl) feeEl.textContent = money(fee);
  subtotalEl.textContent = money(subtotal);
  grandEl.textContent = money(subtotal + fee);
}

// ======================
// Cart page render
// ======================
function renderCartPage(){
  const list = document.getElementById("cartList");
  const empty = document.getElementById("emptyCart");
  if(!list || !empty) return;

  const cart = getCart();
  if(cart.length===0){
    list.innerHTML = "";
    empty.style.display = "block";
    populateDeliveryAreas();
    updateTotals();
    refreshUI(); setYear();
    return;
  }
  empty.style.display = "none";

  list.innerHTML = cart.map(i=>{
    const p = findProduct(i.id);
    const line = p.price*i.qty;
    return `
      <div class="d-flex justify-content-between align-items-center gap-3 border-bottom border-light border-opacity-10 pb-3">
        <div>
          <div class="fw-bold">${p.name}</div>
          <div class="text-white-50 small">${p.category} • ${money(p.price)} each</div>
        </div>
        <div class="d-flex align-items-center gap-2">
          <button class="btn btn-sm btn-outline-light" onclick="changeQty('${p.id}', -1)">-</button>
          <div class="fw-bold" style="min-width:24px; text-align:center;">${i.qty}</div>
          <button class="btn btn-sm btn-outline-light" onclick="changeQty('${p.id}', 1)">+</button>
        </div>
        <div class="fw-bold">${money(line)}</div>
      </div>
    `;
  }).join("");

  populateDeliveryAreas();
  updateTotals();
  refreshUI(); setYear();
}

// ======================
// Newsletter / Promos subscription
// ======================
async function subscribeNewsletter(){
  const name = (document.getElementById("subName")?.value || "").trim();
  const phone = (document.getElementById("subPhone")?.value || "").trim();
  const consent = !!document.getElementById("subConsent")?.checked;

  const btn = document.getElementById("subBtn");
  const formArea = document.getElementById("subFormArea");
  const success = document.getElementById("subSuccess");

  if(!phone){
    alert("Please enter your WhatsApp number.");
    document.getElementById("subPhone")?.focus();
    return;
  }
  if(!consent){
    alert("Please tick consent so we can send promos.");
    return;
  }

  const payload = {
    type: "subscribe",
    business: BUSINESS_NAME,
    name,
    phone,
    createdAt: new Date().toISOString()
  };

  if(!GOOGLE_SCRIPT_WEBAPP_URL){
    alert("Subscription is not connected yet. Paste your Apps Script Web App URL in assets/js/app.js");
    return;
  }

  try{
    if(btn){
      btn.disabled = true;
      btn.innerHTML = 'Subscribing… <i class="fa-solid fa-circle-notch fa-spin ms-2"></i>';
    }

    const res = await fetch(GOOGLE_SCRIPT_WEBAPP_URL,{
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify(payload)
    });
    const json = await res.json();

    if(json && json.ok){
      // Success animation inside modal (no alert)
      if(formArea) formArea.style.display = "none";
      if(success){
        success.classList.add("show");
        success.style.display = "block";
      }

      // reset inputs for next time
      setTimeout(()=>{
        document.getElementById("subName").value = "";
        document.getElementById("subPhone").value = "";
        document.getElementById("subConsent").checked = false;

        // Close modal after a short delay
        const modalEl = document.getElementById("joinModal");
        if(modalEl && window.bootstrap){
          const inst = window.bootstrap.Modal.getInstance(modalEl) || new window.bootstrap.Modal(modalEl);
          inst.hide();
        }
      }, 900);

    } else {
      alert("Could not subscribe. Please try again.");
    }
  }catch(e){
    console.warn(e);
    alert("Subscription failed. Please try again.");
  }finally{
    if(btn){
      btn.disabled = false;
      btn.innerHTML = 'Subscribe <i class="fa-solid fa-paper-plane ms-2"></i>';
    }
    // restore form if it was hidden but error happened
    if(formArea && !(document.getElementById("subSuccess")?.classList.contains("show"))){
      formArea.style.display = "";
    }
  }
}

// ======================
// Checkout -> Posts order to Apps Script (Orders tab) + opens WhatsApp
// ======================
async function checkout(){
  const cart = getCart();
  if(cart.length===0){ alert("Your cart is empty."); return; }

  const name = (document.getElementById("custName")?.value || "").trim();
  const phone = (document.getElementById("custPhone")?.value || "").trim();
  if(!name || !phone){ alert("Please enter your name and WhatsApp number."); return; }

  const delivery = !!document.getElementById("deliveryToggle")?.checked;
  const address = (document.getElementById("deliveryAddress")?.value || "").trim();
  const notes = (document.getElementById("orderNotes")?.value || "").trim();
  if(delivery && !address){ alert("Please enter a delivery address."); return; }

  const fee = getSelectedDeliveryFee();
  const feeLabel = getSelectedDeliveryLabel();

  let subtotal=0;
  const items = cart.map(i=>{
    const p = findProduct(i.id);
    const line = p.price*i.qty;
    subtotal += line;
    return { id:p.id, name:p.name, qty:i.qty, price:p.price, lineTotal: line };
  });
  const total = subtotal + fee;

  const lines = items.map(i=>`- ${i.name} x${i.qty} = ${money(i.lineTotal)}`).join("\n");

  const order = {
    type: "order",
    ref: "",
    prefix: ORDER_PREFIX,
    business: BUSINESS_NAME,
    status: "PENDING",
    customer: { name, phone },
    delivery: { required: delivery, area: feeLabel, address: delivery ? address : "", fee },
    notes,
    items,
    subtotal,
    total,
    createdAt: new Date().toISOString()
  };

  let orderRef = `${ORDER_PREFIX}PENDING`;

  if(GOOGLE_SCRIPT_WEBAPP_URL){
    try{
      const res = await fetch(GOOGLE_SCRIPT_WEBAPP_URL,{
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify(order)
      });
      const json = await res.json();
      if(json && json.ref) orderRef = json.ref;
    }catch(e){
      orderRef = `${ORDER_PREFIX}ERROR`;
      console.warn("Automation failed:", e);
    }
  }

  const msg =
`*${BUSINESS_NAME} - NEW ORDER (PENDING)*
Order Ref: *${orderRef}*
Name: ${name}
Customer Number: ${phone}

Delivery: ${delivery ? "YES" : "NO"}
${delivery ? `Area: ${feeLabel}\nDelivery Fee: ${money(fee)}\nAddress: ${address}\n` : ""}

Notes: ${notes || "None"}

Order:
${lines}

Subtotal: ${money(subtotal)}
Delivery Fee: ${money(fee)}
Total: ${money(total)}

Please confirm order + payment method.`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank");

  localStorage.setItem("last_order_ref", orderRef);
  clearCart();
  window.location.href = `thankyou.html?ref=${encodeURIComponent(orderRef)}`;
}

// Page inits
function initHome(){ refreshUI(); setYear(); }
function initProducts(){ renderCategoryBar(); applyFilters(); refreshUI(); setYear(); }
function initAbout(){ refreshUI(); setYear(); }
function initThankYou(){
  refreshUI(); setYear();
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref") || localStorage.getItem("last_order_ref") || "";
  const el = document.getElementById("orderRefText");
  if(el) el.textContent = ref || "—";
}

// global
document.addEventListener("DOMContentLoaded", ()=>{ refreshUI(); setYear(); });


// Premium modal behavior: focus + reset
document.addEventListener("DOMContentLoaded", ()=>{
  const modalEl = document.getElementById("joinModal");
  if(modalEl){
    modalEl.addEventListener("shown.bs.modal", ()=>{
      const phone = document.getElementById("subPhone");
      if(phone){
        phone.focus({preventScroll:true});
        phone.scrollIntoView({behavior:"smooth", block:"center"});
      }
    });

    modalEl.addEventListener("show.bs.modal", ()=>{
      // Reset state every time it opens
      const formArea = document.getElementById("subFormArea");
      const success = document.getElementById("subSuccess");
      if(formArea) formArea.style.display = "";
      if(success) success.classList.remove("show");
    });
  }
});


/* ========= Online payments (gateway) =========
IMPORTANT:
- Do NOT put merchant secrets in the frontend.
- Use a serverless function / backend endpoint to create a checkout session / PayFast request.
*/
const PAYMENT_PROVIDER = "yoco_checkout"; // "yoco_checkout" | "yoco_link" // "payfast" | "peach" | "yoco_link"
const PAYMENT_BACKEND_CREATE_URL = "/.netlify/functions/create-payment"; 
// Example (Netlify): "/.netlify/functions/create-payment"
// Example (Vercel): "/api/create-payment"
// Example (Own server): "https://your-domain.com/api/create-payment"

const YOCO_PAYMENT_LINK_BASE = ""; 
// Optional quick start: paste a Yoco Payment Link base URL (created in Yoco Portal) if you prefer payment links.

async function startOnlinePayment(order){
  if(PAYMENT_PROVIDER === "yoco_link"){
    if(!YOCO_PAYMENT_LINK_BASE){
      throw new Error("Yoco payment link is not set.");
    }
    window.location.href = YOCO_PAYMENT_LINK_BASE;
    return;
  }

  if(!PAYMENT_BACKEND_CREATE_URL){
    throw new Error("PAYMENT_BACKEND_CREATE_URL is not set.");
  }

  const res = await fetch(PAYMENT_BACKEND_CREATE_URL,{
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body: JSON.stringify(order)
  });

  const data = await res.json();
  if(!data || !data.ok || !data.redirectUrl){
    throw new Error("Payment setup failed.");
  }
  window.location.href = data.redirectUrl;
}


async function placeOrder(mode="cod"){
  alert("Checkout function missing. Please ensure cart.html includes the checkout form logic.");
}
