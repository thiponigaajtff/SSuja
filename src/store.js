// Initial dummy data to populate if LocalStorage is empty
const INITIAL_PRODUCTS = [
  {
    id: '1',
    name: 'Royal Banarasi Silk Saree',
    description: 'Exquisite handcrafted red Banarasi silk with gold zari border.',
    price: '12500',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: '2',
    name: 'Teal Georgette Anarkali',
    description: 'Flowy teal georgette suit with intricate embroidery work.',
    price: '8999',
    image: 'https://images.unsplash.com/photo-1583391733958-e02309e84934?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: '3',
    name: 'Golden Temple Jewellery Set',
    description: 'Traditional gold-plated necklace set with ruby accents.',
    price: '4500',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: '4',
    name: 'Kanjivaram Pink Saree',
    description: 'Pure silk Kanjivaram in hot pink with peacock motifs.',
    price: '15000',
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800&auto=format&fit=crop'
  }
];

const STORAGE_KEY = 'ssujas_products';

export const store = {
  getProducts() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(stored);
  },

  addProduct(product) {
    const products = this.getProducts();
    const newProduct = { ...product, id: Date.now().toString() };
    products.unshift(newProduct); // Add to top
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    return newProduct;
  },

  updateProduct(id, updatedData) {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updatedData };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    }
  },

  deleteProduct(id) {
    const products = this.getProducts();
    const filtered = products.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  }
};
