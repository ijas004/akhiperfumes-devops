/* ── Akhi Perfumes – main.js ── */
var cart = JSON.parse(localStorage.getItem('cart')) || [];

function save() { localStorage.setItem('cart', JSON.stringify(cart)); }

function updateCartCount() {
  var total = cart.reduce(function(s,i){ return s + i.quantity; }, 0);
  document.querySelectorAll('.cart-count').forEach(function(el){ el.textContent = total; });
}
updateCartCount();

function showNotification(msg) {
  var wrap = document.querySelector('.notif-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'notif-wrap'; document.body.appendChild(wrap); }
  var n = document.createElement('div');
  n.className = 'notif';
  n.innerHTML = '<i class="fas fa-check-circle"></i><span>' + msg + '</span>';
  wrap.appendChild(n);
  setTimeout(function(){ n.style.opacity='0'; setTimeout(function(){ n.remove(); },300); }, 2800);
}

function animateCartIcon() {
  var ci = document.querySelector('.cart-icon');
  if (!ci) return;
  ci.style.transform = 'scale(1.25)';
  setTimeout(function(){ ci.style.transform = 'scale(1)'; }, 180);
}

function getOrCreateDropdown() {
  var d = document.getElementById('cartDropdown');
  if (!d) {
    d = document.createElement('div');
    d.id = 'cartDropdown';
    d.className = 'cart-dropdown';
    var ni = document.querySelector('.nav-icons');
    if (ni) { ni.style.position = 'relative'; ni.appendChild(d); }
  }
  return d;
}

function renderCartDropdown() {
  cart = JSON.parse(localStorage.getItem('cart')) || [];
  var d = getOrCreateDropdown();
  if (!cart.length) {
    d.innerHTML = '<div class="cd-empty"><i class="fas fa-shopping-bag"></i><p>Your bag is empty</p><a href="shop.html" class="btn btn-sm">Shop Now</a></div>';
    return;
  }
  var total = cart.reduce(function(s,i){ return s + i.price * i.quantity; }, 0);
  var items = cart.map(function(item){
    return '<div class="cd-item">' +
      '<div class="cd-item-img"><i class="fas fa-spray-can"></i></div>' +
      '<div class="cd-item-info">' +
        '<h4>' + item.name + '</h4>' +
        '<div class="cd-size">' + item.size + '</div>' +
        '<div class="cd-item-price">&#8377;' + item.price + '</div>' +
        '<div class="cd-qty">' +
          '<button onclick="cartQty(\'' + item.id + '\',' + (item.quantity-1) + ')">&#8722;</button>' +
          '<span>' + item.quantity + '</span>' +
          '<button onclick="cartQty(\'' + item.id + '\',' + (item.quantity+1) + ')">+</button>' +
        '</div>' +
      '</div>' +
      '<button class="cd-remove" onclick="cartRemove(\'' + item.id + '\')">&times;</button>' +
    '</div>';
  }).join('');
  var count = cart.reduce(function(s,i){ return s+i.quantity; },0);
  d.innerHTML =
    '<div class="cd-header"><h3>Your Bag (' + count + ')</h3><button onclick="toggleCart()">&times;</button></div>' +
    '<div class="cd-items">' + items + '</div>' +
    '<div class="cd-footer">' +
      '<div class="cd-total"><span>Total</span><span>&#8377;' + total + '</span></div>' +
      '<a href="checkout.html" class="btn btn-full" onclick="toggleCart()">Checkout</a>' +
      '<a href="cart.html" class="btn btn-outline btn-full" style="margin-top:8px" onclick="toggleCart()">View Cart</a>' +
    '</div>';
}

function toggleCart() {
  var d = getOrCreateDropdown();
  var isOpen = d.classList.contains('show');
  if (!isOpen) renderCartDropdown();
  d.classList.toggle('show', !isOpen);
}

function cartQty(id, qty) {
  if (qty < 1) { cartRemove(id); return; }
  var idx = cart.findIndex(function(i){ return i.id === id; });
  if (idx > -1) { cart[idx].quantity = qty; save(); renderCartDropdown(); updateCartCount(); }
}

function cartRemove(id) {
  cart = cart.filter(function(i){ return i.id !== id; });
  save(); renderCartDropdown(); updateCartCount();
  var d = document.getElementById('cartDropdown');
  if (d && !cart.length) d.classList.remove('show');
}

function openSearch() {
  var overlay = document.createElement('div');
  overlay.id = 'searchOverlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding-top:120px';
  overlay.innerHTML =
    '<div style="background:#fff;width:90%;max-width:600px;padding:32px;position:relative">' +
      '<button onclick="document.getElementById(\'searchOverlay\').remove()" style="position:absolute;top:16px;right:20px;background:none;border:none;font-size:1.5rem;cursor:pointer;color:#999">&times;</button>' +
      '<h2 style="font-family:\'Playfair Display\',serif;font-size:1.4rem;margin-bottom:20px">Search Fragrances</h2>' +
      '<input id="sInput" type="text" placeholder="Type a fragrance name..." style="width:100%;padding:14px;border:1.5px solid #e8e4e0;font-size:1rem;font-family:Inter,sans-serif;outline:none">' +
      '<div id="sResults" style="margin-top:16px;max-height:320px;overflow-y:auto"></div>' +
    '</div>';
  document.body.appendChild(overlay);
  overlay.addEventListener('click', function(e){ if(e.target===overlay) overlay.remove(); });
  var inp = document.getElementById('sInput');
  inp.focus();
  inp.addEventListener('input', function(){
    var q = this.value.toLowerCase().trim();
    var res = document.getElementById('sResults');
    if (!q) { res.innerHTML = ''; return; }
    var cards = document.querySelectorAll('.product-card');
    var html = '', found = 0;
    cards.forEach(function(c){
      var n = (c.querySelector('.product-name') || {}).textContent || '';
      var nt = (c.querySelector('.product-notes') || {}).textContent || '';
      if (n.toLowerCase().includes(q) || nt.toLowerCase().includes(q)) {
        found++;
        var pid = c.getAttribute('data-product-id');
        html += '<a href="product.html#' + pid + '" onclick="document.getElementById(\'searchOverlay\').remove()" style="display:flex;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid #f0f0f0;text-decoration:none;color:#333">' +
  '<i class="fas fa-spray-can" style="color:#c4a484;font-size:1.2rem;width:28px;text-align:center"></i>' +
  '<div><strong style="font-size:.9rem">' + (c.querySelector('.product-name')||{}).textContent + '</strong><br>' +
  '<small style="color:#999">' + nt + '</small></div>' +
  '<span style="margin-left:auto;color:#c4a484;font-weight:700">' + ((c.querySelector('.price-base')||{}).textContent||'') + '</span></a>';
      }
    });
    res.innerHTML = found ? html : '<p style="color:#999;padding:12px 0">No results for "' + q + '"</p>';
  });
}

function openUserAccount() {
  var loggedIn = localStorage.getItem('userToken');
  var overlay = document.createElement('div');
  overlay.id = 'userOverlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:9999;display:flex;align-items:center;justify-content:center';
  overlay.innerHTML =
    '<div style="background:#fff;width:90%;max-width:360px;padding:40px 36px;text-align:center;position:relative">' +
      '<button onclick="document.getElementById(\'userOverlay\').remove()" style="position:absolute;top:14px;right:18px;background:none;border:none;font-size:1.4rem;cursor:pointer;color:#999">&times;</button>' +
      '<h2 style="font-family:\'Playfair Display\',serif;font-size:1.6rem;margin-bottom:8px">' + (loggedIn ? 'My Account' : 'Welcome') + '</h2>' +
      '<p style="color:#999;font-size:.83rem;margin-bottom:28px">' + (loggedIn ? 'Manage your account' : 'Sign in to your account') + '</p>' +
      (loggedIn ?
        '<a href="login.html" class="btn btn-full" style="margin-bottom:10px;display:flex">My Profile</a>' +
        '<button onclick="localStorage.removeItem(\'userToken\');location.reload()" class="btn btn-full" style="background:#e53e3e;border-color:#e53e3e;margin-top:8px">Logout</button>'
      :
        '<a href="login.html" class="btn btn-full" style="margin-bottom:10px;display:flex">Sign In</a>' +
        '<a href="register.html" class="btn btn-outline btn-full" style="display:flex">Create Account</a>'
      ) +
    '</div>';
  document.body.appendChild(overlay);
  overlay.addEventListener('click', function(e){ if(e.target===overlay) overlay.remove(); });
}

document.addEventListener('DOMContentLoaded', function() {
  var searchBtn = document.getElementById('searchBtn');
  var loginBtn  = document.getElementById('loginBtn');
  var cartIcon  = document.getElementById('cartIcon');
  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  if (loginBtn)  loginBtn.addEventListener('click', openUserAccount);
  if (cartIcon)  cartIcon.addEventListener('click', function(e){ e.stopPropagation(); toggleCart(); });

  document.addEventListener('click', function(e){
    var d  = document.getElementById('cartDropdown');
    var ci = document.getElementById('cartIcon');
    if (d && !d.contains(e.target) && !(ci && ci.contains(e.target))) d.classList.remove('show');
  });

  /* SIZE SELECTION */
  document.querySelectorAll('.size-option').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      this.closest('.size-selector').querySelectorAll('.size-option').forEach(function(b){ b.classList.remove('selected'); });
      this.classList.add('selected');
      var card = this.closest('.product-card');
      if (!card) return;
      var pb = card.querySelector('.price-base');
      var pp = card.querySelector('.price-per');
      if (pb) pb.textContent = '\u20B9' + this.dataset.price;
      if (pp) pp.textContent = '/' + this.dataset.size;
    });
  });

  /* ADD TO CART */
  document.querySelectorAll('.add-to-cart').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      var card = this.closest('.product-card');
      var id   = card.dataset.productId;
      var name = card.querySelector('.product-name').textContent.trim();
      var sel  = card.querySelector('.size-option.selected');
      var size = sel.dataset.size;
      var price= parseInt(sel.dataset.price);
      var itemId = id + '_' + size;
      var existing = cart.findIndex(function(i){ return i.id === itemId; });
      if (existing > -1) {
        cart[existing].quantity++;
        showNotification('Added another ' + name + ' (' + size + ')');
      } else {
        cart.push({ id: itemId, productId: id, name: name, size: size, price: price, quantity: 1 });
        showNotification(name + ' (' + size + ') added to bag');
      }
      save(); updateCartCount(); animateCartIcon();
      var d = document.getElementById('cartDropdown');
      if (d && d.classList.contains('show')) renderCartDropdown();
    });
  });

  /* PRODUCT CARD CLICK → PRODUCT PAGE */
  document.querySelectorAll('.product-card').forEach(function(card){
    card.style.cursor = 'pointer';
    card.addEventListener('click', function(e){
      if (e.target.closest('button') || e.target.closest('.size-selector')) return;
      var pid = this.getAttribute('data-product-id');
      if (pid) window.location.href = 'product.html#' + pid;
    });
  });
});
