/* ==========================================================
   PRODUCTO.JS - Detalle de producto con query params
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (id) {
    loadProduct(id);
    loadRelatedProducts(id);
  } else {
    document.getElementById('product-detail').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <h2>Producto no encontrado</h2>
        <p>No se especificó un ID de producto válido.</p>
        <a href="tienda.html" class="btn btn-primary">Volver a la tienda</a>
      </div>
    `;
  }
});

async function loadProduct(id) {
  const container = document.getElementById('product-detail');
  try {
    const sb = getSupabase();
    let product = null;

    if (sb) {
      const { data } = await sb.from('products').select('*').eq('id', id).single();
      product = data;
    }

    // Fallback demo
    if (!product) {
      const demos = {
        'demo-1': { name: 'Armadura Mjolnir Mark VI', category: 'armaduras', price: 299.99, image_url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600', description: 'Réplica oficial de la armadura Mjolnir Mark VI usada por el Jefe Maestro. Fabricada con materiales de alta resistencia y detalles precisos.', stock: 10, id: 'demo-1' },
        'demo-2': { name: 'Rifle de Asalto MA5B', category: 'armas', price: 149.99, image_url: 'https://images.unsplash.com/photo-1587923623987-c7e4083beb23?w=600', description: 'Réplica del fusil de asalto MA5B, el arma estándar de la UNSC. Incluye detalles realistas y mecanismo de acción.', stock: 20, id: 'demo-2' },
        'demo-3': { name: 'Figura Jefe Maestro 30cm', category: 'figuras', price: 79.99, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600', description: 'Figura coleccionable de 30cm del Jefe Maestro con articulaciones móviles y detalles de pintura.', stock: 30, id: 'demo-3' },
        'demo-4': { name: 'Playera UNSC Spartan', category: 'ropa', price: 34.99, image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600', description: 'Playera oficial de la UNSC con logo bordado. Algodón premium.', stock: 50, id: 'demo-4' }
      };
      // Also check allProducts from tienda.js
      if (typeof allProducts !== 'undefined') {
        product = allProducts.find(p => p.id === id);
      }
      if (!product) product = demos[id] || demos['demo-1'];
    }

    container.innerHTML = `
      <nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:0.85rem;color:var(--text-muted)">
        <a href="index.html" style="color:var(--text-muted)">Inicio</a> /
        <a href="tienda.html" style="color:var(--text-muted)">Tienda</a> /
        <span style="color:var(--text-secondary)">${product.name}</span>
      </nav>
      <div class="product-detail-grid">
        <div>
          <img src="${product.image_url || 'https://via.placeholder.com/600x600?text=Halo'}" alt="${product.name}" class="product-detail-image" loading="lazy">
        </div>
        <div class="product-detail-info">
          <div class="product-card-category" style="margin-bottom:10px">${product.category}</div>
          <h1>${product.name}</h1>
          <div class="product-detail-price">$${(product.price || 0).toFixed(2)}</div>
          <p class="product-detail-desc">${product.description || 'Producto oficial del universo Halo.'}</p>
          <div class="product-detail-meta">
            <p><strong>Categoría:</strong> ${product.category}</p>
            <p><strong>Stock:</strong> ${product.stock ?? 'Disponible'}</p>
            <p><strong>Código:</strong> HALO-${(product.id || 'N/A').slice(0,6).toUpperCase()}</p>
          </div>
          <div style="display:flex;gap:15px;margin-top:30px">
            <button class="btn btn-primary btn-lg" style="flex:1;justify-content:center" onclick="addToCartFromCard('${product.id}','${product.name.replace(/'/g,"\\'")}',${product.price},'${product.image_url || ''}')">
              Añadir al Carrito
            </button>
            <a href="tienda.html" class="btn btn-secondary btn-lg">Seguir Comprando</a>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h2>Error</h2><p>${err.message}</p></div>`;
  }
}

async function loadRelatedProducts(id) {
  const grid = document.getElementById('related-products');
  if (!grid) return;
  try {
    const sb = getSupabase();
    let products = [];
    if (sb) {
      const { data } = await sb.from('products').select('*').limit(4);
      products = (data || []).filter(p => p.id !== id);
    }
    if (!products.length) {
      grid.innerHTML = '';
      return;
    }
    grid.innerHTML = products.slice(0,3).map(p => `
      <div class="product-card" role="listitem">
        <img src="${p.image_url || 'https://via.placeholder.com/300'}" alt="${p.name}" class="product-card-image" loading="lazy">
        <div class="product-card-body">
          <div class="product-card-category">${p.category}</div>
          <h3 class="product-card-title">${p.name}</h3>
          <div class="product-card-price">$${(p.price || 0).toFixed(2)}</div>
          <a href="producto.html?id=${p.id}" class="btn btn-secondary btn-sm" style="width:100%;justify-content:center">Ver</a>
        </div>
      </div>
    `).join('');
  } catch {
    grid.innerHTML = '';
  }
}
