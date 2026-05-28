/* ==========================================================
   CART - Carrito de compras (localStorage + Supabase sync)
   ========================================================== */
const Cart = {
  items: [],
  listeners: [],

  init() {
    this.load();
    // Sync from Supabase on auth change
    Auth.onChange(async (state) => {
      if (state.user) {
        await this.syncFromSupabase();
      }
      this.notify();
    });
  },

  load() {
    try {
      const saved = localStorage.getItem('halo_cart');
      this.items = saved ? JSON.parse(saved) : [];
    } catch {
      this.items = [];
    }
  },

  save() {
    localStorage.setItem('halo_cart', JSON.stringify(this.items));
  },

  getItems() {
    return [...this.items];
  },

  getCount() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  },

  getTotal() {
    return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  addItem(product) {
    const existing = this.items.find(i => i.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1
      });
    }
    this.save();
    this.syncToSupabase();
    this.notify();
    this.showToast(`${product.name} añadido al carrito`);
  },

  removeItem(productId) {
    this.items = this.items.filter(i => i.id !== productId);
    this.save();
    this.syncToSupabase();
    this.notify();
  },

  updateQuantity(productId, quantity) {
    const item = this.items.find(i => i.id === productId);
    if (item) {
      if (quantity <= 0) {
        this.removeItem(productId);
        return;
      }
      item.quantity = quantity;
      this.save();
      this.syncToSupabase();
      this.notify();
    }
  },

  clear() {
    this.items = [];
    this.save();
    this.syncToSupabase();
    this.notify();
  },

  async syncToSupabase() {
    const user = Auth.currentUser;
    if (!user) return;
    try {
      const sb = getSupabase();
      await sb.from('cart_items').upsert({
        user_id: user.id,
        items: this.items,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
    } catch (err) {
      console.warn('Cart sync to Supabase failed:', err);
    }
  },

  async syncFromSupabase() {
    const user = Auth.currentUser;
    if (!user) return;
    try {
      const sb = getSupabase();
      const { data } = await sb
        .from('cart_items')
        .select('items')
        .eq('user_id', user.id)
        .single();
      if (data?.items?.length) {
        this.items = data.items;
        this.save();
        this.notify();
      }
    } catch {
      // No sync data yet
    }
  },

  onChange(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  },

  notify() {
    const state = { items: this.getItems(), count: this.getCount(), total: this.getTotal() };
    this.listeners.forEach(fn => fn(state));
  },

  showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast success';
    toast.innerHTML = `<span>✓</span> ${msg}`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; setTimeout(() => toast.remove(), 300); }, 3000);
  }
};

// Auto-init
if (document.readyState !== 'loading') {
  Cart.init();
} else {
  document.addEventListener('DOMContentLoaded', () => Cart.init());
}
