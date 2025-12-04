import { store } from './store.js';
import { Phone, ShoppingBag } from 'lucide';
import { createIcons, icons } from 'lucide';

// Initial Render
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
});

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(price);
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  const products = store.getProducts();

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full text-center py-12 bg-white rounded-lg shadow-sm">
        <p class="text-gray-500 text-lg">No products available at the moment.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map(product => `
    <div class="bg-white rounded-xl shadow-md overflow-hidden card-hover border border-gray-100 flex flex-col h-full">
      <div class="relative h-64 overflow-hidden group">
        <img 
          src="${product.image || 'https://img-wrapper.vercel.app/image?url=https://placehold.co/600x400?text=No+Image'}" 
          alt="${product.name}" 
          class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onerror="this.src='https://img-wrapper.vercel.app/image?url=https://placehold.co/600x400?text=Image+Error'"
        />
        <div class="absolute top-0 right-0 bg-secondary-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg shadow-md">
          NEW
        </div>
      </div>
      
      <div class="p-5 flex-1 flex flex-col">
        <h3 class="text-lg font-serif font-bold text-gray-900 mb-2 line-clamp-1" title="${product.name}">${product.name}</h3>
        <p class="text-gray-600 text-sm mb-4 line-clamp-2 flex-1">${product.description}</p>
        
        <div class="flex items-center justify-between mb-4">
          <span class="text-xl font-bold text-primary-700">${formatPrice(product.price)}</span>
        </div>

        <a href="tel:033744922724" 
           class="block w-full bg-primary-600 hover:bg-primary-700 text-white text-center font-medium py-3 rounded-lg transition-colors shadow-md hover:shadow-lg flex items-center justify-center gap-2 group">
          <i data-lucide="phone" class="w-4 h-4 transition-transform group-hover:rotate-12"></i>
          <span>Order Now</span>
        </a>
        <p class="text-center text-xs text-gray-400 mt-2">Call for more details</p>
      </div>
    </div>
  `).join('');

  // Initialize Lucide icons
  createIcons({
    icons: {
      Phone,
      ShoppingBag
    }
  });
}
