/* ==========================================================
   MAIN.JS - Funcionalidad compartida en todas las páginas
   ========================================================== */

// --- DOM Ready ---
document.addEventListener('DOMContentLoaded', () => {
  setupMobileMenu();
  setupCartUI();
  setupAuthUI();
  setupDarkMode();
  loadFeaturedProducts();
});

// --- Dark Mode Toggle ---
function setupDarkMode() {
  const toggle = document.getElementById('darkmode-toggle');
  if (!toggle) return;

  // Load saved preference
  const saved = localStorage.getItem('halo_theme');
  if (saved === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    toggle.classList.add('active');
    toggle.innerHTML = '☀️';
    toggle.setAttribute('aria-label', 'Activar modo oscuro');
  }

  toggle.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('halo_theme', 'dark');
      toggle.classList.remove('active');
      toggle.innerHTML = '🌙';
      toggle.setAttribute('aria-label', 'Activar modo claro');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('halo_theme', 'light');
      toggle.classList.add('active');
      toggle.innerHTML = '☀️';
      toggle.setAttribute('aria-label', 'Activar modo oscuro');
    }
  });
}

// --- Mobile Menu ---
function setupMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

// --- Cart UI Sync ---
function setupCartUI() {
  const updateCartUI = (state) => {
    const badge = document.getElementById('cart-count');
    if (badge) {
      badge.textContent = state.count > 0 ? state.count : '';
      badge.style.display = state.count > 0 ? 'flex' : 'none';
    }
  };
  Cart.onChange(updateCartUI);
  // Initial sync
  setTimeout(() => updateCartUI({ count: Cart.getCount(), items: Cart.getItems(), total: Cart.getTotal() }), 100);
}

// --- Auth UI Sync (login/logout button) ---
function setupAuthUI() {
  const updateAuthUI = (state) => {
    const link = document.getElementById('auth-link');
    if (!link) return;
    if (state.user) {
      link.textContent = state.isAdmin ? '👑 Admin' : 'Mi Cuenta';
      link.href = state.isAdmin ? '../admin/dashboard.html' : '#';
      if (!state.isAdmin) {
        link.addEventListener('click', async (e) => {
          e.preventDefault();
          if (confirm('¿Cerrar sesión?')) {
            await Auth.logout();
          }
        });
      }
    } else {
      link.textContent = 'Ingresar';
      link.href = 'auth/login.html';
    }
  };
  Auth.onChange(updateAuthUI);
  setTimeout(() => updateAuthUI({ user: Auth.currentUser, isAdmin: Auth.isAdmin }), 200);
}

// --- Load Featured Products for Index ---
async function loadFeaturedProducts() {
  const grid = document.getElementById('featured-products');
  if (!grid) return;
  try {
    const sb = getSupabase();
    if (!sb) throw new Error('Supabase no configurado');
    const { data } = await sb.from('products').select('*').limit(4);
    if (!data?.length) {
      // Fallback demo products
      renderDemoProducts(grid);
      return;
    }
    grid.innerHTML = data.map(p => createProductCard(p)).join('');
  } catch {
    renderDemoProducts(grid);
  }
}

function renderDemoProducts(container) {
  const demos = [
    { id: 'demo-1', name: 'Armadura Mjolnir Mark VI', category: 'armaduras', price: 299.99, image_url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400', description: 'Réplica oficial de la armadura del Jefe Maestro.' },
    { id: 'demo-2', name: 'Rifle de Asalto MA5B', category: 'armas', price: 149.99, image_url: 'https://images.unsplash.com/photo-1587923623987-c7e4083beb23?w=400', description: 'Réplica del fusil de asalto estándar de la UNSC.' },
    { id: 'demo-3', name: 'Figura Jefe Maestro', category: 'figuras', price: 79.99, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400', description: 'Figura coleccionable de 30cm del Spartan-117.' },
    { id: 'demo-4', name: 'Playera UNSC', category: 'ropa', price: 34.99, image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', description: 'Playera oficial del Comando Espacial de la UNSC.' }
  ];
  container.innerHTML = demos.map(p => createProductCard(p)).join('');
}

function createProductCard(p) {
  return `
    <div class="product-card" role="listitem">
      <span class="product-badge new">Nuevo</span>
      <img src="${p.image_url || 'https://via.placeholder.com/300x200?text=Halo'}" alt="${p.name}" class="product-card-image" loading="lazy">
      <div class="product-card-body">
        <div class="product-card-category">${p.category}</div>
        <h3 class="product-card-title">${p.name}</h3>
        <div class="product-card-price">$${(p.price || 0).toFixed(2)}</div>
        <div class="product-card-footer">
          <a href="producto.html?id=${p.id}" class="btn btn-secondary btn-sm">Ver más</a>
          <button class="btn btn-primary btn-sm" onclick="addToCartFromCard('${p.id}','${p.name.replace(/'/g,"\\'")}',${p.price},'${p.image_url || ''}')">Comprar</button>
        </div>
      </div>
    </div>
  `;
}

function addToCartFromCard(id, name, price, image) {
  Cart.addItem({ id, name, price, image });
}

// --- Header scroll effect ---
window.addEventListener('scroll', () => {
  const header = document.querySelector('.main-header');
  if (header) {
    header.classList.toggle('scrolled', window.scrollY > 50);
  }
});
