/* ==========================================================
   ADMIN DASHBOARD JS - CRUD Productos, Pedidos, Usuarios
   ========================================================== */
const AdminDashboard = {
  currentTab: 'dashboard',

  async init() {
    // Check admin access
    await Auth.init();
    if (!Auth.isAdmin) {
      window.location.href = '../index.html';
      return;
    }
    this.renderUserInfo();
    this.setupTabs();
    this.setupProductForm();
    this.setupLogout();
    this.loadDashboard();
  },

  renderUserInfo() {
    const el = document.getElementById('admin-user-info');
    if (el && Auth.currentUser) {
      el.textContent = `${Auth.currentUser.email} - Comandante`;
    }
  },

  setupTabs() {
    document.querySelectorAll('.admin-nav-item[data-tab]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = item.dataset.tab;
        this.switchTab(tab);
      });
    });
  },

  switchTab(tab) {
    this.currentTab = tab;
    document.querySelectorAll('.admin-nav-item[data-tab]').forEach(i => i.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`)?.classList.add('active');
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(`tab-${tab}`)?.classList.add('active');

    // Load data per tab
    switch (tab) {
      case 'products': this.loadProducts(); break;
      case 'orders': this.loadOrders(); break;
      case 'users': this.loadUsers(); break;
    }
  },

  async loadDashboard() {
    try {
      const sb = getSupabase();
      const [prodRes, orderRes, userRes] = await Promise.all([
        sb.from('products').select('*', { count: 'exact', head: true }),
        sb.from('orders').select('*', { count: 'exact', head: true }),
        sb.from('profiles').select('*', { count: 'exact', head: true })
      ]);
      document.getElementById('stat-products').textContent = prodRes.count ?? 0;
      document.getElementById('stat-orders').textContent = orderRes.count ?? 0;
      document.getElementById('stat-users').textContent = userRes.count ?? 0;

      // Load recent orders
      const { data: orders } = await sb.from('orders').select('*').order('created_at', { ascending: false }).limit(5);
      if (orders?.length) {
        const html = `
          <table class="admin-table">
            <thead><tr><th>ID</th><th>Cliente</th><th>Total</th><th>Estado</th><th>Fecha</th></tr></thead>
            <tbody>${orders.map(o => `
              <tr>
                <td>#${o.id.slice(0,8)}</td>
                <td>${o.customer_email || 'N/A'}</td>
                <td>$${o.total?.toFixed(2)}</td>
                <td><span class="status-badge ${o.status}">${o.status}</span></td>
                <td>${new Date(o.created_at).toLocaleDateString()}</td>
              </tr>
            `).join('')}</tbody>
          </table>
        `;
        document.getElementById('recent-orders-table').innerHTML = html;
      }
    } catch {}
  },

  async loadProducts() {
    const tbody = document.getElementById('products-table-body');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center"><div class="spinner"></div></td></tr>';
    try {
      const sb = getSupabase();
      const { data } = await sb.from('products').select('*').order('created_at', { ascending: false });
      if (!data?.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No hay productos. Crea el primero.</td></tr>';
        return;
      }
      tbody.innerHTML = data.map(p => `
        <tr>
          <td><img src="${p.image_url || 'https://via.placeholder.com/50'}" alt="${p.name}" class="product-img" loading="lazy"></td>
          <td><strong style="color:var(--text-primary)">${p.name}</strong></td>
          <td>${p.category}</td>
          <td>$${p.price?.toFixed(2)}</td>
          <td>${p.stock ?? 'N/A'}</td>
          <td>
            <div class="admin-actions">
              <button onclick="AdminDashboard.editProduct('${p.id}')" aria-label="Editar ${p.name}">✏️</button>
              <button class="danger" onclick="AdminDashboard.deleteProduct('${p.id}')" aria-label="Eliminar ${p.name}">🗑️</button>
            </div>
          </td>
        </tr>
      `).join('');
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--covenant)">Error: ${err.message}</td></tr>`;
    }
  },

  async loadOrders() {
    const tbody = document.getElementById('orders-table-body');
    try {
      const sb = getSupabase();
      const { data } = await sb.from('orders').select('*').order('created_at', { ascending: false });
      if (!data?.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">No hay pedidos.</td></tr>';
        return;
      }
      tbody.innerHTML = data.map(o => `
        <tr>
          <td>#${o.id.slice(0,8)}</td>
          <td>${o.customer_email || 'N/A'}</td>
          <td>${o.item_count || 0} items</td>
          <td>$${o.total?.toFixed(2)}</td>
          <td><span class="status-badge ${o.status || 'pending'}">${o.status || 'pending'}</span></td>
          <td>${new Date(o.created_at).toLocaleDateString()}</td>
          <td>
            <select class="form-select" style="min-width:120px;padding:6px 10px;font-size:0.8rem" onchange="AdminDashboard.updateOrderStatus('${o.id}', this.value)">
              <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Pendiente</option>
              <option value="shipped" ${o.status === 'shipped' ? 'selected' : ''}>Enviado</option>
              <option value="completed" ${o.status === 'completed' ? 'selected' : ''}>Completado</option>
              <option value="cancelled" ${o.status === 'cancelled' ? 'selected' : ''}>Cancelado</option>
            </select>
          </td>
        </tr>
      `).join('');
    } catch {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">Error al cargar pedidos.</td></tr>';
    }
  },

  async loadUsers() {
    const tbody = document.getElementById('users-table-body');
    try {
      const sb = getSupabase();
      const { data } = await sb.from('profiles').select('*').order('created_at', { ascending: false });
      if (!data?.length) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">No hay usuarios.</td></tr>';
        return;
      }
      tbody.innerHTML = data.map(u => `
        <tr>
          <td>#${u.id.slice(0,8)}</td>
          <td>${u.email || 'N/A'}</td>
          <td>${u.full_name || 'N/A'}</td>
          <td><span class="status-badge ${u.role === 'admin' ? 'completed' : 'pending'}">${u.role || 'user'}</span></td>
          <td>${new Date(u.created_at).toLocaleDateString()}</td>
        </tr>
      `).join('');
    } catch {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">Error al cargar usuarios.</td></tr>';
    }
  },

  setupProductForm() {
    const form = document.getElementById('product-form');
    const openBtn = document.getElementById('add-product-btn');
    const modal = document.getElementById('product-modal');
    const closeBtn = document.getElementById('modal-product-close');

    openBtn?.addEventListener('click', () => {
      document.getElementById('modal-product-title').textContent = 'Nuevo Producto';
      form.reset();
      document.getElementById('prod-id').value = '';
      modal.classList.add('active');
    });

    closeBtn?.addEventListener('click', () => modal.classList.remove('active'));
    modal?.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('active'); });

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('prod-id').value;
      const data = {
        name: document.getElementById('prod-name').value,
        category: document.getElementById('prod-category').value,
        description: document.getElementById('prod-description').value,
        price: parseFloat(document.getElementById('prod-price').value),
        stock: parseInt(document.getElementById('prod-stock').value),
        image_url: document.getElementById('prod-image').value
      };
      try {
        const sb = getSupabase();
        if (id) {
          await sb.from('products').update(data).eq('id', id);
        } else {
          await sb.from('products').insert(data);
        }
        modal.classList.remove('active');
        this.loadProducts();
        this.loadDashboard();
        showToast('Producto guardado exitosamente', 'success');
      } catch (err) {
        showToast('Error al guardar: ' + err.message, 'error');
      }
    });
  },

  async editProduct(id) {
    const sb = getSupabase();
    const { data } = await sb.from('products').select('*').eq('id', id).single();
    if (!data) return;
    document.getElementById('modal-product-title').textContent = 'Editar Producto';
    document.getElementById('prod-id').value = data.id;
    document.getElementById('prod-name').value = data.name;
    document.getElementById('prod-category').value = data.category;
    document.getElementById('prod-description').value = data.description;
    document.getElementById('prod-price').value = data.price;
    document.getElementById('prod-stock').value = data.stock;
    document.getElementById('prod-image').value = data.image_url;
    document.getElementById('product-modal').classList.add('active');
  },

  async deleteProduct(id) {
    if (!confirm('¿Eliminar este producto? Esta acción no se puede deshacer.')) return;
    try {
      const sb = getSupabase();
      await sb.from('products').delete().eq('id', id);
      this.loadProducts();
      this.loadDashboard();
      showToast('Producto eliminado', 'info');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  },

  async updateOrderStatus(id, status) {
    try {
      const sb = getSupabase();
      await sb.from('orders').update({ status }).eq('id', id);
      showToast('Estado actualizado', 'success');
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  },

  setupLogout() {
    document.getElementById('admin-logout')?.addEventListener('click', async () => {
      await Auth.logout();
      window.location.href = '../index.html';
    });
  }
};

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; setTimeout(() => toast.remove(), 300); }, 3000);
}

document.addEventListener('DOMContentLoaded', () => AdminDashboard.init());
