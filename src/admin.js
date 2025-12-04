import { store } from './store.js';
import { createIcons, icons } from 'lucide';
import { Lock, PlusCircle, ExternalLink, Trash2, Edit2, Image as ImageIcon, UploadCloud, Link, X } from 'lucide';

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const pinInput = document.getElementById('pin-input');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');

const productForm = document.getElementById('product-form');
const formTitle = document.getElementById('form-title');
const cancelEditBtn = document.getElementById('cancel-edit');
const productList = document.getElementById('admin-product-list');
const productCount = document.getElementById('product-count');

// Image Upload Elements
const imageUrlInput = document.getElementById('image-url');
const imageFileInput = document.getElementById('image-file');
const previewContainer = document.getElementById('preview-container');
const imagePreview = document.getElementById('image-preview');
const removeImageBtn = document.getElementById('remove-image');

// State
let isEditing = false;
let currentImageBase64 = null; // Stores the uploaded image data

// Icons Setup
const iconList = { Lock, PlusCircle, ExternalLink, Trash2, Edit2, ImageIcon, UploadCloud, Link, X };

function initIcons() {
    createIcons({ icons: iconList });
}

// Auth Logic
const CORRECT_PIN = "13579";

function checkAuth() {
    const isAuth = sessionStorage.getItem('admin_auth');
    if (isAuth === 'true') {
        showDashboard();
    }
}

function showDashboard() {
    loginScreen.classList.add('hidden');
    dashboard.classList.remove('hidden');
    renderAdminProducts();
    initIcons();
}

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (pinInput.value === CORRECT_PIN) {
        sessionStorage.setItem('admin_auth', 'true');
        showDashboard();
        loginError.classList.add('hidden');
    } else {
        loginError.classList.remove('hidden');
        pinInput.value = '';
        pinInput.focus();
    }
});

logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('admin_auth');
    window.location.reload();
});

// --- IMAGE HANDLING LOGIC ---

// 1. Handle URL Input
imageUrlInput.addEventListener('input', (e) => {
    const url = e.target.value;
    if (url) {
        currentImageBase64 = null; // Clear file upload if URL is typed
        imageFileInput.value = ''; // Reset file input
        showPreview(url);
    } else {
        hidePreview();
    }
});

// 2. Handle File Upload (Resize & Convert to Base64)
imageFileInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            // Resize image to max 800px to save LocalStorage space
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const MAX_WIDTH = 800;
            const MAX_HEIGHT = 800;
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }
            } else {
                if (height > MAX_HEIGHT) {
                    width *= MAX_HEIGHT / height;
                    height = MAX_HEIGHT;
                }
            }

            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);

            // Compress to JPEG 0.7 quality
            const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
            
            currentImageBase64 = dataUrl;
            imageUrlInput.value = ''; // Clear URL input
            showPreview(dataUrl);
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
});

// 3. Remove Image
removeImageBtn.addEventListener('click', () => {
    currentImageBase64 = null;
    imageUrlInput.value = '';
    imageFileInput.value = '';
    hidePreview();
});

function showPreview(src) {
    imagePreview.src = src;
    previewContainer.classList.remove('hidden');
}

function hidePreview() {
    imagePreview.src = '';
    previewContainer.classList.add('hidden');
    currentImageBase64 = null;
}

// --- END IMAGE HANDLING ---


// Product Management Logic
function renderAdminProducts() {
    const products = store.getProducts();
    productCount.textContent = `${products.length} Items`;

    if (products.length === 0) {
        productList.innerHTML = `
            <div class="p-8 text-center text-gray-400">
                <p>No products found. Add one to get started!</p>
            </div>
        `;
        return;
    }

    productList.innerHTML = products.map(p => `
        <div class="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors group">
            <div class="w-16 h-16 rounded-lg bg-gray-200 overflow-hidden flex-shrink-0 border border-gray-200">
                <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover" onerror="this.src='https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/100?text=Error'">
            </div>
            
            <div class="flex-1 min-w-0">
                <h4 class="font-bold text-gray-800 truncate">${p.name}</h4>
                <p class="text-sm text-gray-500 truncate">${p.description}</p>
                <p class="text-sm font-medium text-primary-600">₹${p.price}</p>
            </div>

            <div class="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onclick="window.editProduct('${p.id}')" class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                    <i data-lucide="edit-2" class="w-4 h-4"></i>
                </button>
                <button onclick="window.deleteProduct('${p.id}')" class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    initIcons();
}

// Form Handling
productForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Determine final image source: Uploaded Base64 OR URL Input
    const finalImage = currentImageBase64 || imageUrlInput.value;

    if (!finalImage) {
        alert("Please add an image (URL or Upload)");
        return;
    }

    const data = {
        name: document.getElementById('name').value,
        price: document.getElementById('price').value,
        image: finalImage,
        description: document.getElementById('description').value,
    };

    if (isEditing) {
        const id = document.getElementById('product-id').value;
        store.updateProduct(id, data);
        resetForm();
    } else {
        store.addProduct(data);
        resetForm(); // Reset form after add
    }
    
    renderAdminProducts();
});

// Expose functions to window for inline onclick handlers
window.editProduct = (id) => {
    const products = store.getProducts();
    const product = products.find(p => p.id === id);
    if (!product) return;

    document.getElementById('product-id').value = product.id;
    document.getElementById('name').value = product.name;
    document.getElementById('price').value = product.price;
    document.getElementById('description').value = product.description;

    // Handle Image Population
    if (product.image.startsWith('data:image')) {
        // It's a base64 upload
        currentImageBase64 = product.image;
        imageUrlInput.value = ''; 
        showPreview(product.image);
    } else {
        // It's a URL
        currentImageBase64 = null;
        imageUrlInput.value = product.image;
        showPreview(product.image);
    }

    isEditing = true;
    formTitle.innerHTML = `<i data-lucide="edit-2" class="w-5 h-5 text-blue-500"></i> Edit Product`;
    const submitBtn = document.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Update Product';
    submitBtn.classList.replace('bg-primary-600', 'bg-blue-600');
    submitBtn.classList.replace('hover:bg-primary-700', 'hover:bg-blue-700');
    cancelEditBtn.classList.remove('hidden');
    
    initIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteProduct = (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
        store.deleteProduct(id);
        renderAdminProducts();
        if (isEditing && document.getElementById('product-id').value === id) {
            resetForm();
        }
    }
};

function resetForm() {
    isEditing = false;
    productForm.reset();
    hidePreview(); // Clear image preview
    document.getElementById('product-id').value = '';
    formTitle.innerHTML = `<i data-lucide="plus-circle" class="w-5 h-5 text-primary-500"></i> Add New Product`;
    const submitBtn = document.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Save Product';
    submitBtn.className = 'flex-1 bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 rounded-lg shadow transition-colors';
    cancelEditBtn.classList.add('hidden');
    initIcons();
}

cancelEditBtn.addEventListener('click', resetForm);

// Init
checkAuth();
initIcons();
