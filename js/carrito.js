/* ==========================================================
   CARRITO.JS - Renderizado y checkout del carrito
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  setupCheckout();
  Cart.onChange(() => renderCart());
});

function renderCart() {
  const container = document.getElementById('cart-content');
  if (!container) return;

  const items = Cart.getItems();
  const total = Cart.getTotal();

  if (!items.length) {
    container.innerHTML = `
      <div class="cart-empty">
        <div style="font-size:4rem;margin-bottom:20px">🛒</div>
        <h2>Tu arsenal está vacío</h2>
        <p>Parece que aún no has agregado nada. ¡Equípate para la batalla!</p>
        <a href="tienda.html" class="btn btn-primary btn-lg">Explorar Tienda</a>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:20px;margin-bottom:20px;justify-content:space-between;align-items:center">
      <p style="color:var(--text-secondary)">${items.length} producto(s) en tu arsenal</p>
      <button class="btn btn-secondary btn-sm" onclick="Cart.clear()" aria-label="Vaciar carrito">Vaciar Carrito</button>
    </div>
    <div class="cart-items" role="list" aria-label="Productos en el carrito">
      ${items.map(item => `
        <div class="cart-item" role="listitem">
          <img src="${item.image || 'https://via.placeholder.com/100'}" alt="${item.name}" class="cart-item-image" loading="lazy">
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <p>$${(item.price || 0).toFixed(2)} c/u</p>
          </div>
          <div class="cart-item-actions">
            <button onclick="Cart.updateQuantity('${item.id}', ${item.quantity - 1})" aria-label="Reducir cantidad">−</button>
            <span>${item.quantity}</span>
            <button onclick="Cart.updateQuantity('${item.id}', ${item.quantity + 1})" aria-label="Aumentar cantidad">+</button>
            <span class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
            <button onclick="Cart.removeItem('${item.id}')" style="background:none;border:none;color:var(--covenant);cursor:pointer;font-size:1.2rem" aria-label="Eliminar ${item.name}">✕</button>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="cart-summary">
      <h3>Resumen</h3>
      <div class="cart-summary-row">
        <span>Subtotal</span>
        <span>$${total.toFixed(2)}</span>
      </div>
      <div class="cart-summary-row">
        <span>Envío</span>
        <span>${total > 100 ? 'Gratis' : '$9.99'}</span>
      </div>
      <div class="cart-summary-row total">
        <span>Total</span>
        <span>$${(total + (total > 100 ? 0 : 9.99)).toFixed(2)}</span>
      </div>
      <button class="btn btn-covenant btn-lg" style="width:100%;justify-content:center;margin-top:20px" id="checkout-btn" aria-label="Proceder al pago">
        Proceder al Pago
      </button>
    </div>
  `;

  document.getElementById('checkout-btn')?.addEventListener('click', () => {
    if (!Auth.currentUser) {
      if (confirm('Debes iniciar sesión para comprar. ¿Ir a iniciar sesión?')) {
        window.location.href = 'auth/login.html';
      }
      return;
    }
    document.getElementById('checkout-modal')?.classList.add('active');
    const totalEl = document.getElementById('checkout-total');
    if (totalEl) totalEl.textContent = `Total: $${(total + (total > 100 ? 0 : 9.99)).toFixed(2)}`;
  });
}

function setupCheckout() {
  const modal = document.getElementById('checkout-modal');
  const close = document.getElementById('checkout-close');
  const form = document.getElementById('checkout-form');

  close?.addEventListener('click', () => modal?.classList.remove('active'));
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active'); });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Procesando...';

    // Simulate checkout
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Save order to Supabase
    try {
      const sb = getSupabase();
      if (sb && Auth.currentUser) {
        await sb.from('orders').insert({
          user_id: Auth.currentUser.id,
          customer_email: document.getElementById('checkout-email')?.value || Auth.currentUser.email,
          items: Cart.getItems(),
          total: Cart.getTotal(),
          item_count: Cart.getCount(),
          status: 'pending',
          created_at: new Date().toISOString()
        });
      }
    } catch {}

    Cart.clear();
    modal?.classList.remove('active');
    btn.disabled = false;
    btn.textContent = 'Confirmar Pedido';

    const container = document.getElementById('toast-container');
    if (container) {
      const toast = document.createElement('div');
      toast.className = 'toast success';
      toast.textContent = 'Pedido confirmado. ¡Prepárate para la batalla, Spartan!';
      container.appendChild(toast);
      setTimeout(() => toast.remove(), 5000);
    } else {
      alert('Pedido confirmado con éxito.');
    }
    renderCart();
  });
}
