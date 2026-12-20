const products = [
  {id:'mango', name:'Mango enchilado', type:'Dulces', image:'public/productos/mango-enchilado.jpeg', tag:'Favorito', variants:[['100 g',60],['250 g',150],['350 g',159],['500 g',230]], stock:46},
  {id:'pina', name:'Piña enchilada', type:'Dulces', image:'public/productos/pina-enchilada.jpeg', tag:'Picante', variants:[['100 g',65],['250 g',160],['350 g',190],['500 g',245]], stock:40},
  {id:'arandano-enchilado', name:'Arándanos enchilados', type:'Dulces', image:'public/productos/arandanos-enchilados.jpeg', tag:'Nuevo', variants:[['140 g',95],['100 g',45],['150 g',75],['350 g',150]], stock:22},
  {id:'arandano', name:'Arándanos deshidratados', type:'Dulces', image:'public/productos/arandanos-deshidratados.jpeg', tag:'Clásico', variants:[['140 g',89],['100 g',40],['150 g',69],['350 g',139]], stock:18},
  {id:'aros', name:'Aros de manzana deshidratada', type:'Dulces', image:'public/productos/aros-manzana.jpeg', tag:'', variants:[['100 g',55],['150 g',89],['350 g',180],['500 g',200]], stock:20},
  {id:'palomitas', name:'Palomitas gourmet', type:'Salados', image:'public/productos/palomitas.jpeg', tag:'Especial', variants:[['40 g',30],['70 g',60],['80 g',65]], stock:51},
  {id:'cacahuate-japones', name:'Cacahuate japonés', type:'Salados', image:'public/productos/cacahuate-japones.jpeg', tag:'', variants:[['140 g',85],['50 g',30],['100 g',35],['250 g',85]], stock:55},
  {id:'cacahuate-espanol', name:'Cacahuate español', type:'Salados', image:'public/productos/cacahuate-espanol.jpeg', tag:'', variants:[['140 g',79],['50 g',25],['100 g',30],['250 g',70]], stock:64},
  {id:'gomitas', name:'Gomitas de frutas', type:'Gomitas', image:'public/productos/gomitas-frutas-frasco.jpeg', tag:'De autor', variants:[['165 g',85],['100 g',25],['350 g',75],['500 g',90]], stock:24},
  {id:'gomitas-chile', name:'Gomitas de frutas enchiladas', type:'Gomitas', image:'public/productos/gomitas-frutas-frasco.jpeg', tag:'Nuevo', variants:[['165 g',90],['100 g',35],['350 g',85],['500 g',115]], stock:10},
  {id:'nuez-india', name:'Nuez de la India horneada', type:'Nueces', image:'public/productos/nuez-india.jpeg', tag:'Más vendido', variants:[['120 g',125],['150 g',115],['350 g',215],['500 g',300]], stock:32},
  {id:'pistache', name:'Pistache horneado', type:'Nueces', image:'public/productos/pistache-horneado.jpeg', tag:'', variants:[['120 g',135],['100 g',90],['150 g',135],['350 g',240]], stock:12},
  {id:'bombon', name:'Bombones cubiertos de chocolate', type:'Chocolate', image:'public/productos/bombon-chocolate.jpeg', tag:'Favorito', variants:[['60 g',95],['100 g',49],['300 g',149],['500 g',240]], stock:15},
  {id:'bombon-regalo', name:'Bombones para regalo', type:'Chocolate', image:'public/productos/bombon-chocolate.jpeg', tag:'Regalo', variants:[['60 g',95],['300 g',149],['500 g',240]], stock:8}
];

const typeMeta = {
  Dulces:{eyebrow:'Colección dulce',description:'Fruta enchilada, deshidratada y antojos para cualquier momento.'},
  Salados:{eyebrow:'Botanas saladas',description:'Opciones para compartir, llevar o poner al centro de la mesa.'},
  Gomitas:{eyebrow:'Texturas suaves',description:'Sabores vivos para regalar o consentirte un rato.'},
  Nueces:{eyebrow:'Selección horneada',description:'Nueces y semillas tostadas con el cuidado de Mexicanitos.'},
  Chocolate:{eyebrow:'Detalles especiales',description:'Coberturas de chocolate para celebrar sin complicarse.'}
};
const cart = [];
const orders = [
  {id:'MX-0027',customer:'Café Amate',date:'08 oct 2026',total:1240,status:'Preparación',payment:'Pendiente',fulfillment:'Empacado'},
  {id:'MX-0026',customer:'Andrea Pineda',date:'08 oct 2026',total:890,status:'Entrega',payment:'Pendiente',fulfillment:'Empacado'},
  {id:'MX-0025',customer:'Doc Anayeli',date:'07 oct 2026',total:339,status:'Cobranza',payment:'Pendiente',fulfillment:'Empacado'},
  {id:'MX-0024',customer:'Detalles Violeta',date:'06 oct 2026',total:4260,status:'Cambio',payment:'Cobrado',fulfillment:'Producción'},
  {id:'MX-0023',customer:'Marta Cárdenas',date:'05 oct 2026',total:880,status:'Entrega',payment:'Cobrado',fulfillment:'Empacado'}
];
const inventory = {
  packaged:[['Nuez de la India · 120 g','Empacado','32 uds.','$3,840','En orden'],['Gomitas de frutas · 165 g','Empacado','24 uds.','$2,040','En orden'],['Mango enchilado · 250 g','Empacado','18 uds.','$2,700','En orden'],['Pistache · 120 g','Empacado','12 uds.','$1,620','Reabasto'],['Bombones · 60 g','Empacado','8 uds.','$760','Reabasto']],
  raw:[['Mango deshidratado','Materia prima','18.4 kg','$9,850','Disponible'],['Nuez de la India','Materia prima','24.0 kg','$12,420','Disponible'],['Arándano','Materia prima','15.2 kg','$8,940','Disponible'],['Chocolate cobertura','Materia prima','8.6 kg','$5,070','Disponible']],
  supplies:[['Bolsa pouch 250 g','Insumos','420 uds.','$4,620','Disponible'],['Etiqueta frasco 350 g','Insumos','680 uds.','$3,740','Disponible'],['Bolsa kraft mediana','Insumos','185 uds.','$2,590','Reabasto'],['Tapa negra 6.7 oz','Insumos','300 uds.','$7,590','Disponible']]
};
const money = value => `$${Number(value).toLocaleString('es-MX')}`;
const productById = id => products.find(product => product.id === id);
const toast = document.querySelector('#toast');
let toastTimer;

function showToast(message){ toast.textContent = message; toast.classList.add('is-visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('is-visible'),2800); }
function openDrawer(){ document.querySelector('#order-drawer').classList.add('is-open'); document.querySelector('#drawer-backdrop').classList.add('is-visible'); }
function closeDrawer(){ document.querySelector('#order-drawer').classList.remove('is-open'); document.querySelector('#drawer-backdrop').classList.remove('is-visible'); }

function renderCategory(type){
  const meta = typeMeta[type];
  document.querySelector('#type-home').classList.add('is-hidden');
  document.querySelector('#category-view').classList.remove('is-hidden');
  document.querySelector('#category-eyebrow').textContent = meta.eyebrow;
  document.querySelector('#category-title').textContent = type;
  document.querySelector('#category-description').textContent = meta.description;
  const matches = products.filter(product => product.type === type);
  document.querySelector('#result-count').textContent = `${matches.length} productos`;
  document.querySelector('#catalog-grid').innerHTML = matches.map(product => `<article class="product-card"><div class="product-photo">${product.tag ? `<span class="product-tag">${product.tag}</span>` : ''}<img src="${product.image}" alt="${product.name}" loading="lazy" /></div><div class="product-card-info"><h3>${product.name}</h3><span class="card-label">Presentación</span><select class="size-select" data-size="${product.id}">${product.variants.map((variant,index) => `<option value="${index}">${variant[0]} · ${money(variant[1])}</option>`).join('')}</select><b class="product-price" data-price="${product.id}">${money(product.variants[0][1])}</b></div><button class="add-product" data-add="${product.id}" data-variant="0" aria-label="Agregar ${product.name}">+</button></article>`).join('');
  window.scrollTo({top:0,behavior:'smooth'});
}
function showPublicView(view){
  document.querySelectorAll('.public-screen,.admin-screen').forEach(screen => screen.classList.add('is-hidden'));
  const target = view === 'home' ? '#home-public' : view === 'editorial' ? '#editorial-public' : view === 'admin-login' ? '#admin-login' : '#home-public';
  document.querySelector(target).classList.remove('is-hidden');
  document.querySelectorAll('.public-nav-item').forEach(button => button.classList.toggle('is-active', button.dataset.publicView === view));
  document.querySelector('#admin-app').classList.add('is-hidden');
  window.scrollTo({top:0,behavior:'smooth'});
}
function renderCart(){
  const count = cart.reduce((sum,item) => sum + item.qty,0);
  const total = cart.reduce((sum,item) => sum + item.qty * item.variant[1],0);
  document.querySelector('#order-count').textContent = count;
  document.querySelector('#drawer-order-count').textContent = count;
  document.querySelector('#order-total').textContent = money(total);
  const target = document.querySelector('#order-items');
  if(!cart.length){ target.innerHTML = '<div class="empty-order"><span>✦</span><b>Aún no hay productos</b><small>Selecciona un tipo para comenzar.</small></div>'; return; }
  target.innerHTML = cart.map(item => `<div class="order-item"><img src="${item.product.image}" alt="${item.product.name}" /><div><b>${item.product.name}</b><small>${item.variant[0]} · ${money(item.variant[1])}</small><div class="qty"><button data-qty="-1" data-id="${item.product.id}" data-variant="${item.variantIndex}">−</button><span>${item.qty}</span><button data-qty="1" data-id="${item.product.id}" data-variant="${item.variantIndex}">+</button></div></div><strong>${money(item.qty * item.variant[1])}</strong></div>`).join('');
}
function addToCart(id,variantIndex){ const product = productById(id); const variant = product.variants[Number(variantIndex)]; const existing = cart.find(item => item.product.id === id && item.variantIndex === Number(variantIndex)); if(existing) existing.qty += 1; else cart.push({product,variant,variantIndex:Number(variantIndex),qty:1}); renderCart(); openDrawer(); showToast(`${product.name} agregado al pedido.`); }

function renderAdminProducts(){
  document.querySelector('#admin-product-rows').innerHTML = products.slice(0,10).map(product => `<div class="admin-table-row"><span><img src="${product.image}" alt="" /><b>${product.name}</b></span><span>${product.type}</span><span>${product.variants[0][0]}</span><strong>${money(product.variants[0][1])}</strong><span>${product.stock} uds.</span><button class="text-link" data-toast="Producto listo para editar.">Editar</button></div>`).join('');
}
function renderInventoryTab(tab='packaged'){
  const rows = inventory[tab];
  document.querySelector('#inventory-table').innerHTML = `<div class="admin-table-row table-header"><span>Artículo</span><span>Tipo</span><span>Existencia</span><span>Valor</span><span>Estado</span></div>${rows.map(row => `<div class="admin-table-row"><span><b>${row[0]}</b></span><span>${row[1]}</span><strong>${row[2]}</strong><span>${row[3]}</span><span class="status-label ${row[4] === 'Reabasto' ? 'is-alert' : row[4] === 'Disponible' || row[4] === 'En orden' ? 'is-paid' : ''}">${row[4]}</span></div>`).join('')}`;
}
const statusFlow = ['Registro','Preparación','Entrega','Cobranza','Cambio'];
function renderOrders(){
  document.querySelector('#order-list').innerHTML = orders.map(order => { const current = statusFlow.indexOf(order.status); return `<article class="order-card"><div class="order-card-head"><div><span class="order-id">${order.id}</span><h3>${order.customer}</h3><small>${order.date} · ${money(order.total)}</small></div><span class="status-label ${order.payment === 'Cobrado' ? 'is-paid' : ''}">${order.payment}</span></div><div class="order-progress">${statusFlow.map((stage,index) => `<span class="${index <= current ? 'is-done' : ''} ${stage === order.status ? 'is-current' : ''}"><i></i>${stage}</span>`).join('')}</div><div class="order-card-footer"><span>Inventario: <b>${order.fulfillment}</b></span><button class="text-link" data-order-id="${order.id}">${order.status === 'Cobranza' ? 'Registrar cobranza' : order.status === 'Cambio' ? 'Ver cambio' : 'Avanzar pedido'}</button></div></article>`; }).join('');
}
function showAdminView(panel){
  document.querySelector('#admin-login').classList.add('is-hidden'); document.querySelector('#home-public').classList.add('is-hidden'); document.querySelector('#editorial-public').classList.add('is-hidden'); document.querySelector('#admin-app').classList.remove('is-hidden');
  document.querySelectorAll('.admin-menu-item').forEach(item => item.classList.toggle('is-active',item.dataset.adminView === panel));
  document.querySelectorAll('.admin-panel').forEach(item => item.classList.toggle('admin-panel-visible',item.dataset.adminPanel === panel));
  const label = {dashboard:'Resumen',catalog:'Catálogo',inventory:'Inventarios',purchases:'Compras',orders:'Ventas y cobros',cashflow:'Flujo de caja','editorial-admin':'Editorial'}[panel] || 'Resumen';
  document.querySelector('#admin-page-title').textContent = label;
  window.scrollTo({top:0,behavior:'smooth'});
}

document.addEventListener('click',event => {
  const publicButton = event.target.closest('[data-public-view]'); if(publicButton) showPublicView(publicButton.dataset.publicView);
  const typeButton = event.target.closest('[data-type]'); if(typeButton) renderCategory(typeButton.dataset.type);
  if(event.target.closest('#back-to-types')){ document.querySelector('#category-view').classList.add('is-hidden'); document.querySelector('#type-home').classList.remove('is-hidden'); window.scrollTo({top:0,behavior:'smooth'}); }
  if(event.target.closest('#open-order')) openDrawer();
  if(event.target.closest('#close-order') || event.target.closest('#drawer-backdrop')) closeDrawer();
  const addButton = event.target.closest('[data-add]'); if(addButton) addToCart(addButton.dataset.add,addButton.dataset.variant);
  const qtyButton = event.target.closest('[data-qty]'); if(qtyButton){ const item = cart.find(entry => entry.product.id === qtyButton.dataset.id && entry.variantIndex === Number(qtyButton.dataset.variant)); if(item){ item.qty += Number(qtyButton.dataset.qty); if(item.qty <= 0) cart.splice(cart.indexOf(item),1); renderCart(); } }
  const adminButton = event.target.closest('[data-admin-view]'); if(adminButton) showAdminView(adminButton.dataset.adminView);
  const tab = event.target.closest('[data-inventory-tab]'); if(tab){ document.querySelectorAll('[data-inventory-tab]').forEach(button => button.classList.toggle('is-active',button === tab)); renderInventoryTab(tab.dataset.inventoryTab); }
  const orderButton = event.target.closest('[data-order-id]'); if(orderButton) showToast(`${orderButton.dataset.orderId}: captura lista para continuar el pedido.`);
  const toastButton = event.target.closest('[data-toast]'); if(toastButton) showToast(toastButton.dataset.toast);
});
document.addEventListener('change',event => { const select = event.target.closest('[data-size]'); if(!select) return; const product = productById(select.dataset.size); const variantIndex = Number(select.value); select.closest('.product-card').querySelector(`[data-price="${product.id}"]`).textContent = money(product.variants[variantIndex][1]); select.closest('.product-card').querySelector('[data-add]').dataset.variant = variantIndex; });
document.querySelector('#login-form').addEventListener('submit',event => { event.preventDefault(); showAdminView('dashboard'); showToast('Sesión iniciada.'); });
document.querySelector('#logout-button').addEventListener('click',() => showPublicView('home'));
document.querySelector('#start-checkout').addEventListener('click',() => showToast(cart.length ? 'Registro de pedido creado. Cobranza pendiente de captura.' : 'Agrega productos para registrar un pedido.'));
document.querySelectorAll('.admin-menu-item').forEach(button => button.addEventListener('click',() => showAdminView(button.dataset.adminView)));
renderCart(); renderAdminProducts(); renderInventoryTab(); renderOrders();
