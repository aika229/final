
$(function(){
  /* -------------------------
     Initialization & globals
     ------------------------- */
  const PRODUCTS_JSON = 'products.json';
  let products = [];         // product array (id,title,category,price,img,gallery)
  let galleryItems = [];     // for gallery lightbox
  let lightIndex = 0;
  let sortAsc = true;

  // year elements
  $('[id^="year"]').text(new Date().getFullYear());

  // load products.json (if exists), otherwise start empty
  fetch(PRODUCTS_JSON).then(r => r.json()).then(data => {
    products = data;
    syncUI();
  }).catch(e => {
    console.warn('products.json not loaded — admin can add demo products.');
    products = []; syncUI();
  });

  // central UI sync
  function syncUI(){
    renderFeatured();
    renderProductsGrid(products);
    renderPricingTable(products);
    renderAdminTable(products);
    renderGallery(products);
  }

  /* -------------------------
     Renderers
     ------------------------- */
  function renderFeatured(){
    const list = products.slice(0,3);
    const $f = $('#featured-grid').empty();
    if(!list.length) $f.append('<div class="small text-muted">No products</div>');
    list.forEach(p => {
      const $card = $(`
        <article class="product-card fade-in">
          <img src="${p.img}" alt="${escapeHtml(p.title)}" loading="lazy">
          <div class="card-body">
            <h3>${escapeHtml(p.title)}</h3>
            <p class="small">$${p.price}</p>
            <div class="mt-2">
              <button class="btn btn-outline quick-view" data-id="${p.id}">Quick view</button>
              <button class="btn btn-ghost ms-2" data-id="${p.id}" onclick="void(0)">Wishlist</button>
            </div>
          </div>
        </article>`);
      $f.append($card);
    });
  }

  function renderProductsGrid(list){
    const $g = $('#products-grid').empty();
    if(!$g.length) return;
    if(!list.length) $g.append('<div class="small text-muted">No products found</div>');
    list.forEach(p => {
      const $card = $(`
        <article class="product-card fade-in">
          <img src="${p.img}" alt="${escapeHtml(p.title)}" loading="lazy">
          <div class="card-body">
            <h3>${escapeHtml(p.title)}</h3>
            <p class="price">$${p.price}</p>
            <p class="small text-muted">Category: ${escapeHtml(p.category)}</p>
            <div class="mt-2">
              <button class="btn btn-outline quick-view" data-id="${p.id}">Quick view</button>
            </div>
          </div>
        </article>`);
      $g.append($card);
    });
  }

  function renderPricingTable(list){
    const $tbody = $('#pricing-table tbody').empty();
    if(!$tbody.length) return;
    if(!list.length) $tbody.append('<tr><td colspan="4" class="small text-muted">No products</td></tr>');
    list.forEach(p => {
      $tbody.append(`<tr><td>${escapeHtml(p.title)}</td><td>${escapeHtml(p.category)}</td><td>$${p.price}</td><td>In stock</td></tr>`);
    });
  }

  function renderAdminTable(list){
    const $tbody = $('#admin-table tbody').empty();
    if(!$tbody.length) return;
    if(!list.length) $tbody.append('<tr><td colspan="5" class="small text-muted">No products</td></tr>');
    list.forEach(p => {
      $tbody.append(`
        <tr data-id="${p.id}">
          <td>${p.id}</td>
          <td>${escapeHtml(p.title)}</td>
          <td>${escapeHtml(p.category)}</td>
          <td>$${p.price}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary edit-btn" data-id="${p.id}">Edit</button>
            <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${p.id}">Delete</button>
          </td>
        </tr>`);
    });
  }
window._gallery = [
  { img: 'chanel bag.jpg', category: 'editorial', alt: 'Editorial Look 1' },
  { img: '70.jpg', category: 'street', alt: 'Street Style 1' },
  { img: 'CHANEL WHITE WALLET.jpg', category: 'details', alt: 'Details 1' },
  { img: '99.jpg', category: 'editorial', alt: 'Editorial Look 2' },
  { img: '67.jpg', category: 'street', alt: 'Street Style 2' },

];
  function renderGallery(list){
  const $grid = $('#gallery-grid').empty();
  if(!$grid.length) return;
  if(!list.length) $grid.append('<div class="small text-muted">No gallery items</div>');

  list.forEach((g, i) => {
    // Use g.gallery if it exists, otherwise default category
    const cat = g.gallery || g.category || 'editorial';
    const $el = $(`
      <div class="col-sm-6 col-md-4 mb-3 gallery-item" data-index="${i}" data-cat="${cat}">
        <img src="${g.img || g.src}" alt="${escapeHtml(g.title || g.alt)}" class="img-fluid rounded gallery-thumb" loading="lazy">
      </div>
    `);
    $grid.append($el);
  });

  // update galleryItems for lightbox
  galleryItems = list.slice();
}
$(document).on('click', '.btn-filter', function(){
  $('.btn-filter').removeClass('active');
  $(this).addClass('active');

  const filter = $(this).data('filter');
  if(filter === 'all'){
    $('.gallery-item').fadeIn(200);
  } else {
    $('.gallery-item').each(function(){
      $(this).fadeOut(200);
      if($(this).data('cat') === filter){
        $(this).fadeIn(200);
      }
    });
  }
});
$(document).on('click', '.gallery-item', function(){
  lightIndex = +$(this).data('index');
  showLightbox(lightIndex);
});

function showLightbox(index){
  const item = galleryItems[index];
  if(!item) return;
  $('#lightbox-img').attr('src', item.img || item.src);
  new bootstrap.Modal(document.getElementById('lightbox')).show();
}

  // Export JSON
  $('#export-btn').on('click', function(){
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(products, null, 2));
    const a = document.createElement('a'); a.href = dataStr; a.download = 'products-export.json'; a.click();
  });

// Next / Prev buttons
$('#lb-next').on('click', function(){
  lightIndex = (lightIndex + 1) % galleryItems.length;
  showLightbox(lightIndex);
});
$('#lb-prev').on('click', function(){
  lightIndex = (lightIndex - 1 + galleryItems.length) % galleryItems.length;
  showLightbox(lightIndex);
});

  /* -------------------------
     Search (real-time) — case-insensitive
     ------------------------- */
  $('#global-search').on('input', function(){
    const q = $(this).val().trim().toLowerCase();
    const filtered = products.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    renderFeatured(filtered.slice(0,3));
    renderProductsGrid(filtered);
  });

  $('#search-products').on('input', function(){
    const q = $(this).val().trim().toLowerCase();
    renderProductsGrid(products.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)));
  });

  $('#search-gallery').on('input', function(){
    const q = $(this).val().trim().toLowerCase();
    renderGallery(products.filter(p => p.title.toLowerCase().includes(q)));
  });

  $('#search-admin').on('input', function(){
    const q = $(this).val().trim().toLowerCase();
    renderAdminTable(products.filter(p => p.title.toLowerCase().includes(q)));
  });

  $('#search-about,#search-contact,#search-about,#search-products,#search-about').on('input', function(){
    // optional other inputs — no-op fallback
  });

  /* -------------------------
     Filters & sort
     ------------------------- */
  $('#filter-category').on('change', function(){
    const v = $(this).val();
    renderProductsGrid(v === 'all' ? products : products.filter(p => p.category === v));
  });

  $('#sort-price').on('click', function(){
    products.sort((a,b) => sortAsc ? a.price - b.price : b.price - a.price);
    sortAsc = !sortAsc;
    $(this).text(`Sort price ${sortAsc ? '↑' : '↓'}`);
    renderProductsGrid(products);
  });

  /* -------------------------
     Quick view modal
     ------------------------- */
  $(document).on('click', '.quick-view', function(){
    const id = +$(this).data('id');
    const p = products.find(x => x.id === id);
    if(!p) return;
    const html = `
      <div class="modal fade" id="tempModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">${escapeHtml(p.title)}</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body">
              <img src="${p.img}" alt="${escapeHtml(p.title)}" class="img-fluid mb-3" loading="lazy">
              <p><strong>Category:</strong> ${escapeHtml(p.category)}</p>
              <p><strong>Price:</strong> $${p.price}</p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-primary">Add to cart</button>
              <button class="btn btn-outline" data-bs-dismiss="modal">Close</button>
            </div>
          </div>
        </div>
      </div>`;
    $('body').append(html);
    const temp = bootstrap.Modal.getOrCreateInstance(document.getElementById('tempModal'));
    temp.show();
    $('#tempModal').on('hidden.bs.modal', function(){ $(this).remove(); });
  });

  /* -------------------------
     Admin CRUD (in-memory)
     ------------------------- */
  const productModal = new bootstrap.Modal(document.getElementById('productModal'));
  $('#add-btn').on('click', function(){
    $('#product-form')[0].reset();
    $('#prod-id').val('');
    $('#productModal .modal-title').text('Add product');
    productModal.show();
  });

  // Edit
  $(document).on('click', '.edit-btn', function(){
    const id = +$(this).data('id');
    const p = products.find(x => x.id === id);
    if(!p) return;
    $('#prod-id').val(p.id);
    $('#prod-title').val(p.title);
    $('#prod-cat').val(p.category);
    $('#prod-price').val(p.price);
    $('#prod-img').val(p.img);
    $('#productModal .modal-title').text('Edit product');
    productModal.show();
  });

  // Delete with confirmation and fadeOut
  $(document).on('click', '.delete-btn', function(){
    const id = +$(this).data('id');
    if(!confirm('Delete this product?')) return;
    products = products.filter(x => x.id !== id);
    renderProductsGrid(products);
    renderAdminTable(products);
    renderGallery(products);
    $(`#admin-table tr[data-id="${id}"]`).fadeOut(300, function(){ $(this).remove(); });
  });

  // Add/Update submit
  $('#product-form').on('submit', function(e){
    e.preventDefault();
    const id = $('#prod-id').val();
    const title = $('#prod-title').val().trim();
    const category = $('#prod-cat').val();
    const price = parseFloat($('#prod-price').val()) || 0;
    let img = $('#prod-img').val().trim();
    if(!img) img = 'https://images.unsplash.com/photo-1520975681041-1a1a8b1a1a92?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=dummy';

    if(id){
      // update
      const idx = products.findIndex(x => x.id === +id);
      if(idx >= 0){
        products[idx] = {id:+id, title, category, price, img, gallery:products[idx].gallery || 'editorial'};
      }
    } else {
      // create
      const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
      products.push({id:newId, title, category, price, img, gallery:'editorial'});
      // use slideDown animation by temporarily inserting a row hidden
    }
    productModal.hide();
    renderProductsGrid(products);
    renderAdminTable(products);
    renderGallery(products);
  });
  /* -------------------------
     Gallery filter & lightbox
     ------------------------- */
  $(document).on('click', '.btn-filter', function(){
    $('.btn-filter').removeClass('active');
    $(this).addClass('active');
    const f = $(this).data('filter');
    if(f === 'all') $('.gallery-item').fadeIn(200);
    else $('.gallery-item').each(function(){ $(this).toggle($(this).data('cat') === f); });
  });

  $(document).on('click', '.gallery-item', function(){
    lightIndex = +$(this).data('index');
    openLightbox(lightIndex);
  });

  function openLightbox(i){
    const item = galleryItems[i];
    if(!item) return;
    $('#lightbox-img').attr('src', item.img);
    new bootstrap.Modal(document.getElementById('lightbox')).show();
  }
  $('#lb-next').on('click', function(){ lightIndex = (lightIndex + 1) % galleryItems.length; openLightbox(lightIndex); });
  $('#lb-prev').on('click', function(){ lightIndex = (lightIndex - 1 + galleryItems.length) % galleryItems.length; openLightbox(lightIndex); });

  
  function escapeHtml(str){ return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s])); }

  // expose some functions for debugging (optional)
  window._products = products;
});
