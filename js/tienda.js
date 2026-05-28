/* ==========================================================
   TIENDA.JS - Catálogo con filtros, búsqueda y ordenamiento
   ========================================================== */
let allProducts = [];

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  setupFilters();
  applyURLParams();
});

async function loadProducts() {
  const grid = document.getElementById('products-grid');
  const empty = document.getElementById('empty-state');
  if (!grid) return;

  try {
    const sb = getSupabase();
    if (!sb) throw new Error('No config');

    // Try Supabase first
    const { data, error } = await sb.from('products').select('*');
    if (error) throw error;
    allProducts = data || [];
  } catch {
    // Fallback demo data
    allProducts = [
      { id: 'd1', name: 'Armadura Mjolnir Mark VI', category: 'armaduras', price: 299.99, image_url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400', description: 'Réplica oficial de la armadura del Jefe Maestro.', stock: 10 },
      { id: 'd2', name: 'Casco Spartan RECON', category: 'armaduras', price: 199.99, image_url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400', description: 'Casco táctico RECON.', stock: 15 },
      { id: 'd3', name: 'Rifle de Asalto MA5B', category: 'armas', price: 149.99, image_url: 'https://images.unsplash.com/photo-1587923623987-c7e4083beb23?w=400', description: 'Fusil de asalto UNSC.', stock: 20 },
      { id: 'd4', name: 'Espada de Energía Covenant', category: 'armas', price: 249.99, image_url: 'https://images.unsplash.com/photo-1587923623987-c7e4083beb23?w=400', description: 'Réplica de la espada Energy Sword.', stock: 5 },
      { id: 'd5', name: 'Figura Jefe Maestro 30cm', category: 'figuras', price: 79.99, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400', description: 'Figura coleccionable.', stock: 30 },
      { id: 'd6', name: 'Figura Cortana', category: 'figuras', price: 69.99, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400', description: 'Figura de la IA Cortana.', stock: 25 },
      { id: 'd7', name: 'Playera UNSC Spartan', category: 'ropa', price: 34.99, image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', description: 'Playera oficial UNSC.', stock: 50 },
      { id: 'd8', name: 'Gorra Halo Legendaria', category: 'ropa', price: 24.99, image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', description: 'Gorra bordada del logo de Halo.', stock: 40 },
    ];
  }

  renderProducts(allProducts);
}

function renderProducts(products) {
  const grid = document.getElementById('products-grid');
  const empty = document.getElementById('empty-state');
  if (!grid) return;

  if (!products.length) {
    grid.innerHTML = '';
    if (empty) empty.style.display = 'block';
    return;
  }
  if (empty) empty.style.display = 'none';

  grid.innerHTML = products.map(p => `
    <div class="product-card" role="listitem">
      ${p.stock && p.stock < 10 ? '<span class="product-badge sale">Últimos</span>' : '<span class="product-badge new">Nuevo</span>'}
      <img src="${p.image_url || 'https://via.placeholder.com/300x200?text=Halo'}" alt="${p.name}" class="product-card-image" loading="lazy">
      <div class="product-card-body">
        <div class="product-card-category">${p.category}</div>
        <h3 class="product-card-title">${p.name}</h3>
        <div class="product-card-price">$${(p.price || 0).toFixed(2)}</div>
        <div class="product-card-footer">
          <a href="producto.html?id=${p.id}" class="btn btn-secondary btn-sm">Detalles</a>
          <button class="btn btn-primary btn-sm" onclick="addToCartFromCard('${p.id}','${p.name.replace(/'/g,"\\'")}',${p.price},'${p.image_url || ''}')">Comprar</button>
        </div>
      </div>
    </div>
  `).join('');
}

function setupFilters() {
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');
  const sortFilter = document.getElementById('sort-filter');

  const filter = () => {
    let filtered = [...allProducts];

    // Search
    const query = (searchInput?.value || '').toLowerCase();
    if (query) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(query) ||
        (p.description || '').toLowerCase().includes(query)
      );
    }

    // Category
    const cat = categoryFilter?.value;
    if (cat) filtered = filtered.filter(p => p.category === cat);

    // Sort
    const sort = sortFilter?.value;
    if (sort) {
      switch (sort) {
        case 'price-asc': filtered.sort((a, b) => a.price - b.price); break;
        case 'price-desc': filtered.sort((a, b) => b.price - a.price); break;
        case 'name-asc': filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
        case 'name-desc': filtered.sort((a, b) => b.name.localeCompare(a.name)); break;
      }
    }

    renderProducts(filtered);
  };

  searchInput?.addEventListener('input', filter);
  categoryFilter?.addEventListener('change', filter);
  sortFilter?.addEventListener('change', filter);
}

function applyURLParams() {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('categoria');
  if (cat) {
    const select = document.getElementById('category-filter');
    if (select) {
      select.value = cat;
      select.dispatchEvent(new Event('change'));
    }
  }
  const search = params.get('busqueda');
  if (search) {
    const input = document.getElementById('search-input');
    if (input) {
      input.value = search;
      input.dispatchEvent(new Event('input'));
    }
  }
}
