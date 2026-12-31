import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import HomeShowcase, { ProductImage } from './components/HomeShowcase';

// Wishlist heart icon (SVG) — preserved for cards, navbar, and product details
const HeartIcon = ({ filled = false, size = '1.2em', stroke = '#FAFAFA' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? '#D1D1D1' : 'none'}
    stroke={filled ? '#D1D1D1' : stroke}
    strokeWidth="2"
    style={{ verticalAlign: 'middle' }}
  >
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z" />
  </svg>
);

// 3D tilt for product cards (mouse only, no extra library)
const handleCardTilt = (e) => {
  if (e.pointerType !== 'mouse') return;
  const card = e.currentTarget;
  const r = card.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  card.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-6px)`;
};
const resetCardTilt = (e) => {
  e.currentTarget.style.transform = '';
};

const card3dCss = `
.catalog-card { transition: transform .2s ease, box-shadow .3s ease; transform-style: preserve-3d; }
.catalog-card .product-card-img-box { transition: transform .3s ease, box-shadow .3s ease; }
@media (hover: hover) {
  .catalog-card:hover { box-shadow: 0 24px 40px rgba(34, 34, 34, .16); }
  .catalog-card:hover .product-card-img-box { transform: translateZ(35px) translateY(-4px); box-shadow: 0 16px 28px rgba(34, 34, 34, .22); }
}
.catalog-card:active .product-card-img-box { transform: scale(.98); }
@media (prefers-reduced-motion: reduce) {
  .catalog-card, .catalog-card .product-card-img-box { transform: none !important; transition: none; }
}
`;

const publicSrc = (src = '') => (src.startsWith('/') ? `${process.env.PUBLIC_URL}${src}` : src);

// Fallback catalog matching the local database structure (used only if backend API is unreachable)
const defaultCatalog = [
  { _id: '1', name: 'Lacoste Classic Green Casual Sneakers', brand: 'Lacoste', mainCategory: 'shoes', subCategory: 'Sneakers', price: 1199, mrp: 2499, sizes: ['7', '8', '9', '10'], images: ['/images/shoe1.jpeg'], isFeatured: true },
  { _id: '2', name: 'Lacoste Classic Black Casual Sneakers', brand: 'Lacoste', mainCategory: 'shoes', subCategory: 'Sneakers', price: 1199, mrp: 2499, sizes: ['7', '8', '9', '10'], images: ['/images/shoe2.jpg'], isFeatured: false },
  { _id: '3', name: 'Puma Printed Light Blue Court Sneakers', brand: 'Puma', mainCategory: 'shoes', subCategory: 'Sneakers', price: 2399, mrp: 4999, sizes: ['6', '7', '8', '9', '10'], images: ['/images/shoe3.jpg'], isFeatured: true },
  { _id: '4', name: 'Skechers Slip-ins Hyper Burst Black', brand: 'Skechers', mainCategory: 'shoes', subCategory: 'Sneakers', price: 599, mrp: 1299, sizes: ['7', '8', '9', '10', '11'], images: ['/images/shoe4.jpg'], isFeatured: true },
  { _id: '5', name: 'Onitsuka Tiger Mexico 66 Black/Grey', brand: 'Onitsuka Tiger', mainCategory: 'shoes', subCategory: 'Sneakers', price: 1899, mrp: 3499, sizes: ['7', '8', '9', '10'], images: ['/images/shoe5.jpg'], isFeatured: false },
  { _id: '6', name: 'Onitsuka Tiger Mexico 66 Classic Blue', brand: 'Onitsuka Tiger', mainCategory: 'shoes', subCategory: 'Sneakers', price: 1899, mrp: 3499, sizes: ['7', '8', '9', '10'], images: ['/images/shoe6.jpg'], isFeatured: false },
  { _id: '7', name: 'Adidas Originals Retro White', brand: 'Adidas', mainCategory: 'shoes', subCategory: 'Sneakers', price: 1599, mrp: 2999, sizes: ['8', '9', '10'], images: ['/images/shoe7.jpg'], isFeatured: true },
  { _id: '8', name: 'Birkenstock Style Comfort Sandals Brown', brand: 'AEROX', mainCategory: 'shoes', subCategory: 'Sandals', price: 899, mrp: 1799, sizes: ['7', '8', '9', '10'], images: ['/images/shoe8.jpg'], isFeatured: false },
  { _id: '9', name: 'Birkenstock Style Comfort Sandals Black', brand: 'AEROX', mainCategory: 'shoes', subCategory: 'Sandals', price: 899, mrp: 1799, sizes: ['7', '8', '9', '10'], images: ['/images/shoe9.jpg'], isFeatured: true },
  { _id: '10', name: 'Nike Dunk Low Retro White Gold', brand: 'Nike', mainCategory: 'shoes', subCategory: 'Sneakers', price: 2199, mrp: 4499, sizes: ['7', '8', '9', '10'], images: ['/images/shoe10.jpg'], isFeatured: false },
  { _id: '11', name: 'Nike Dunk Low Retro Red White', brand: 'Nike', mainCategory: 'shoes', subCategory: 'Sneakers', price: 2199, mrp: 4499, sizes: ['7', '8', '9', '10'], images: ['/images/shoe11.jpg'], isFeatured: false },
  { _id: '12', name: 'New Balance 530 Metallic Grey', brand: 'New Balance', mainCategory: 'shoes', subCategory: 'Running', price: 1999, mrp: 3999, sizes: ['7', '8', '9', '10', '11'], images: ['/images/shoe12.jpg'], isFeatured: true },
  { _id: '13', name: 'New Balance 530 White Silver', brand: 'New Balance', mainCategory: 'shoes', subCategory: 'Running', price: 1999, mrp: 3999, sizes: ['7', '8', '9', '10'], images: ['/images/shoe13.jpg'], isFeatured: false },
  { _id: '14', name: 'Nike Low Custom Edition White Red', brand: 'Nike', mainCategory: 'shoes', subCategory: 'Sneakers', price: 2299, mrp: 4599, sizes: ['8', '9', '10'], images: ['/images/shoe14.jpg'], isFeatured: false },
  { _id: '15', name: 'Nike Air Jordan Low Orange Edition', brand: 'Nike', mainCategory: 'shoes', subCategory: 'Sneakers', price: 2499, mrp: 4999, sizes: ['7', '8', '9', '10'], images: ['/images/shoe15.jpg'], isFeatured: false },
  { _id: '101', name: 'Light Blue Relaxed Denim Jeans', brand: 'AEROX', mainCategory: 'clothing', subCategory: 'Pants', price: 1499, mrp: 2999, sizes: ['30', '32', '34'], images: ['/images/p1.jpeg'], isFeatured: false },
  { _id: '102', name: 'Classic Charcoal Black Straight Jeans', brand: 'AEROX', mainCategory: 'clothing', subCategory: 'Pants', price: 1599, mrp: 3199, sizes: ['30', '32', '34', '36'], images: ['/images/p2.jpeg'], isFeatured: true },
  { _id: '103', name: 'Formal Tailored Grey Trousers', brand: 'AEROX', mainCategory: 'clothing', subCategory: 'Pants', price: 1299, mrp: 2599, sizes: ['30', '32', '34'], images: ['/images/p3.jpeg'], isFeatured: false },
  { _id: '104', name: 'Vintage Brown Harrington Jacket', brand: 'AEROX', mainCategory: 'clothing', subCategory: 'Jackets', price: 2499, mrp: 4999, sizes: ['M', 'L', 'XL'], images: ['/images/s1.jpeg'], isFeatured: true },
  { _id: '105', name: 'Casual Soft Cotton Sky Blue Shirt', brand: 'AEROX', mainCategory: 'clothing', subCategory: 'Shirts', price: 999, mrp: 1999, sizes: ['S', 'M', 'L', 'XL'], images: ['/images/s2.jpg'], isFeatured: true },
  { _id: '106', name: 'Classic Layered Denim Over-Shirt', brand: 'AEROX', mainCategory: 'clothing', subCategory: 'Shirts', price: 1199, mrp: 2399, sizes: ['M', 'L', 'XL'], images: ['/images/s3.jpg'], isFeatured: false }
];

const API_BASE = 'http://localhost:8000';

// DEMO accessories: shown only on your laptop (npm start), never on the live site.
const ICONS = {
  Watches: '<circle cx="50" cy="50" r="20"/><path d="M40 33l3-17h14l3 17M40 67l3 17h14l3-17M50 38v12l8 5"/>',
  Sunglasses: '<path d="M14 42h30v10a13 13 0 01-26 0zM56 42h30l-4 10a13 13 0 01-26 0zM44 45q6-4 12 0"/>',
  Caps: '<path d="M22 60a26 26 0 0152 0zM74 60q14 0 14 8H40l-18-8"/>',
  Perfumes: '<path d="M32 40h36v42H32zM42 40V28h16v12M38 18h24v10H38z"/>',
  Belts: '<path d="M8 42h84v16H8zM38 36h24v28H38zM50 50h12"/>',
  Bracelets: '<ellipse cx="50" cy="50" rx="32" ry="22"/><ellipse cx="50" cy="50" rx="24" ry="15"/>'
};
const demoImage = (type) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="#D1D1D1" stroke-width="2"><rect width="100" height="100" fill="#222222" stroke="none"/>${ICONS[type]}</svg>`)}`;
const demoAccessories = [
  ['Watches', 'Royal Blue Steel Watch', 1499], ['Watches', 'Rose Gold Classic Watch', 1699],
  ['Sunglasses', 'Black Square Sunglasses', 699],
  ['Caps', 'Black Suede Cap', 399], ['Caps', 'Washed Denim Cap', 349],
  ['Perfumes', 'Noir Perfume 60ml', 899], ['Perfumes', 'Studded Black Perfume 50ml', 799],
  ['Belts', 'Black Check Belt', 599], ['Belts', 'Classic Black Leather Belt', 549],
  ['Bracelets', 'Silver Chain Bracelet', 449]
].map(([subCategory, name, price], i) => ({
  _id: `demo-${i}`, name: `AEROX ${name} (Demo)`, brand: 'AEROX', mainCategory: 'accessories', subCategory,
  price, mrp: price * 2, sizes: ['Free'], images: [demoImage(subCategory)], isFeatured: false
}));
const withDemo = (list) => (process.env.NODE_ENV === 'development' ? [...list, ...demoAccessories] : list);

const normalizeProduct = (raw) => {
  const catLower = (raw.mainCategory || '').toLowerCase();
  let mainCategory = catLower;
  if (catLower === 'footwear' || catLower === 'shoe' || catLower === 'shoes') {
    mainCategory = 'shoes';
  } else if (catLower === 'apparel' || catLower === 'clothing' || catLower === 'clothes') {
    mainCategory = 'clothing';
  }
  return {
    ...raw,
    brand: raw.brand || 'AEROX',
    mainCategory: mainCategory || 'shoes',
    subCategory: raw.subCategory || 'Collection',
    sizes: Array.isArray(raw.sizes) ? raw.sizes : [],
    images: Array.isArray(raw.images) ? raw.images : []
  };
};

const colorVariants = [
  { name: 'Original Edition', swatch: '#D1D1D1', filter: 'none' },
  { name: 'Midnight Black', swatch: '#222222', filter: 'grayscale(90%) brightness(0.75) contrast(1.18)' },
  { name: 'Slate Charcoal', swatch: '#222222', filter: 'grayscale(40%) brightness(0.86)' },
  { name: 'Warm Sand', swatch: '#D1D1D1', filter: 'sepia(35%) brightness(1.02) contrast(0.98)' }
];

const allShoeSizes = ['6', '6.5', '7', '8', '9', '10', '11', '12'];
const allClothSizes = ['S', 'M', 'L', 'XL', '30', '32', '34', '36'];

function App() {
  const [showCollection, setShowCollection] = useState(false);

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [loading, setLoading] = useState(true);

  // Header search toggle
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Selected Product Detail View States
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [detailSize, setDetailSize] = useState('');
  const [detailQty, setDetailQty] = useState(1);
  const [detailPincode, setDetailPincode] = useState('');
  const [detailPincodeStatus, setDetailPincodeStatus] = useState('');
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState({
    styleNote: false,
    productDetails: false,
    materials: false
  });

  // Sort & Grid Layout States
  const [sortBy, setSortBy] = useState('popular');
  const [gridCols, setGridCols] = useState(3);

  // Same Day Delivery Drawer States
  const [isSameDayOpen, setIsSameDayOpen] = useState(false);
  const [deliveryPincode, setDeliveryPincode] = useState('');
  const [deliveryMessage, setDeliveryMessage] = useState('');

  // Search & Wishlist States
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Auth / Account / Track / Help Modals
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', phone: '', password: '' });

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  const [trackPhone, setTrackPhone] = useState('');
  const [trackedOrders, setTrackedOrders] = useState(null);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  // Footer Newsletter
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');

  // Cookie Consent States
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const [showCookieSettings, setShowCookieSettings] = useState(false);
  const [cookiePrefs, setCookiePrefs] = useState({
    necessary: true,
    analytics: true,
    marketing: false
  });

  // Cart & Selection States
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState({});

  // Checkout States
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedCustomerName, setPlacedCustomerName] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    paymentMethod: 'COD'
  });

  // Admin View States
  const [viewMode, setViewMode] = useState('store');
  const [adminOrders, setAdminOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [adminError, setAdminError] = useState('');

  const computeFiltered = useCallback((sourceList, category, subCategory, query, sortType) => {
    let result = [...sourceList];

    if (category && category !== 'all') {
      result = result.filter((p) => p.mainCategory?.toLowerCase() === category.toLowerCase());
    }

    if (subCategory && subCategory.trim() !== '') {
      result = result.filter((p) => p.subCategory?.toLowerCase() === subCategory.toLowerCase());
    }

    if (query && query.trim() !== '') {
      const q = query.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.subCategory?.toLowerCase().includes(q)
      );
    }

    if (sortType === 'priceLowHigh') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortType === 'priceHighLow') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortType === 'newest') {
      result.reverse();
    } else if (sortType === 'popular') {
      result.sort((a, b) => (b.isFeatured === a.isFeatured ? 0 : b.isFeatured ? 1 : -1));
    }

    return result;
  }, []);

  // Load products from database API (falls back to existing repo catalog if server is offline)
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    axios
      .get(`${API_BASE}/api/products`, { timeout: 3500 })
      .then((res) => {
        if (!isMounted) return;
        const dbItems = Array.isArray(res.data) ? res.data.map(normalizeProduct) : [];
        const finalCatalog = [...(dbItems.length > 0 ? dbItems : defaultCatalog)];
        setProducts(withDemo(finalCatalog));
        setFilteredProducts(computeFiltered(finalCatalog, 'all', '', '', 'popular'));
        setLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        const offlineCatalog = [...defaultCatalog];
        setProducts(withDemo(offlineCatalog));
        setFilteredProducts(computeFiltered(offlineCatalog, 'all', '', '', 'popular'));
        setLoading(false);
      });

    const savedConsent = localStorage.getItem('aerox_cookie_consent');
    if (!savedConsent) {
      setShowCookieBanner(true);
    }

    return () => {
      isMounted = false;
    };
  }, [computeFiltered]);

  const applyFilters = (category, query, sortType = sortBy, subCategory = selectedSubCategory) => {
    setFilteredProducts(computeFiltered(products, category, subCategory, query, sortType));
  };

  const handleSelectHomeCategory = (mainCategory = 'all', subCategory = '') => {
    setViewMode('store');
    setSelectedProduct(null);
    setSelectedCategory(mainCategory);
    setSelectedSubCategory(subCategory);
    setShowCollection(true);
    setFilteredProducts(computeFiltered(products, mainCategory, subCategory, searchQuery, sortBy));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToHomeSection = (sectionId) => {
    setViewMode('store');
    setSelectedProduct(null);
    setShowCollection(false);
    setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  };

  const [pdpImg, setPdpImg] = useState(0);

  const openProductDetail = (product) => {
    setViewMode('store');
    setSelectedProduct(product);
    setPdpImg(0);
    setSelectedColorIdx(0);
    setDetailSize(selectedSizes[product._id] || (product.sizes && product.sizes[0]) || '');
    setDetailQty(1);
    setDetailPincode('');
    setDetailPincodeStatus('');
    setOpenAccordion({ styleNote: false, productDetails: false, materials: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDetailPincodeCheck = (e) => {
    e.preventDefault();
    if (detailPincode.trim().length !== 6) {
      setDetailPincodeStatus('Please enter a valid 6-digit Indian pincode.');
      return;
    }
    setDetailPincodeStatus(`Delivery available to ${detailPincode} within 2–4 business days.`);
  };

  const handleDetailAddToCart = () => {
    if (!detailSize) {
      alert('Please select an India size first!');
      return;
    }
    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex(
        (item) => item._id === selectedProduct._id && item.selectedSize === detailSize
      );
      if (existingIdx > -1) {
        const updated = [...prevCart];
        updated[existingIdx] = { ...updated[existingIdx], qty: updated[existingIdx].qty + detailQty };
        return updated;
      }
      return [
        ...prevCart,
        {
          ...selectedProduct,
          selectedSize: detailSize,
          qty: detailQty
        }
      ];
    });
    setIsCartOpen(true);
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (deliveryPincode.trim().length !== 6) {
      setDeliveryMessage('Please enter a valid 6-digit pincode.');
      return;
    }
    setDeliveryMessage(`Same-day delivery is available for ${deliveryPincode}.`);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setDeliveryMessage('Location detection is not supported by your browser.');
      return;
    }
    setDeliveryMessage('Detecting your nearest store...');
    navigator.geolocation.getCurrentPosition(
      () => {
        setDeliveryPincode('395007');
        setDeliveryMessage('Nearest AEROX Store located.');
      },
      () => {
        setDeliveryMessage('Unable to access GPS. Please enter your pincode manually.');
      }
    );
  };

  const handleAcceptAllCookies = () => {
    const allAccepted = { necessary: true, analytics: true, marketing: true };
    setCookiePrefs(allAccepted);
    localStorage.setItem('aerox_cookie_consent', JSON.stringify(allAccepted));
    setShowCookieBanner(false);
    setShowCookieSettings(false);
  };

  const handleRejectAllCookies = () => {
    const onlyNecessary = { necessary: true, analytics: false, marketing: false };
    setCookiePrefs(onlyNecessary);
    localStorage.setItem('aerox_cookie_consent', JSON.stringify(onlyNecessary));
    setShowCookieBanner(false);
    setShowCookieSettings(false);
  };

  const handleSaveCookiePrefs = () => {
    localStorage.setItem('aerox_cookie_consent', JSON.stringify(cookiePrefs));
    setShowCookieBanner(false);
    setShowCookieSettings(false);
  };

  const fetchOrders = () => {
    setLoadingOrders(true);
    setAdminError('');
    axios
      .get(`${API_BASE}/api/orders`, { timeout: 3500 })
      .then((res) => {
        setAdminOrders(Array.isArray(res.data) ? res.data : []);
        setLoadingOrders(false);
      })
      .catch(() => {
        setAdminOrders([]);
        setAdminError('Could not reach the orders server at localhost:8000. Start the backend to view live orders.');
        setLoadingOrders(false);
      });
  };

  const handleSwitchView = (mode) => {
    setSelectedProduct(null);
    if (mode === 'store') {
      setShowCollection(false);
      setSelectedSubCategory('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setViewMode(mode);
    if (mode === 'admin') {
      fetchOrders();
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedProduct(null);
    setShowCollection(true);
    setSelectedCategory(category);
    setSelectedSubCategory('');
    applyFilters(category, searchQuery, sortBy, '');
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSelectedProduct(null);
    if (query.trim() !== '') {
      setShowCollection(true);
    }
    setSearchQuery(query);
    applyFilters(selectedCategory, query, sortBy, selectedSubCategory);
  };

  const handleSortChange = (e) => {
    const selectedSort = e.target.value;
    setSortBy(selectedSort);
    applyFilters(selectedCategory, searchQuery, selectedSort, selectedSubCategory);
  };

  const toggleWishlist = (product) => {
    const exists = wishlist.some((item) => item._id === product._id);
    if (exists) {
      setWishlist(wishlist.filter((item) => item._id !== product._id));
    } else {
      setWishlist([...wishlist, product]);
    }
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const userObj = {
      name: authMode === 'signup' ? authForm.name : authForm.email.split('@')[0],
      email: authForm.email,
      phone: authForm.phone || 'Not added'
    };
    setCurrentUser(userObj);
    setFormData((prev) => ({ ...prev, fullName: userObj.name, phone: authForm.phone || prev.phone }));
    setIsAuthModalOpen(false);
    setAuthForm({ name: '', email: '', phone: '', password: '' });
  };

  const handleTrackOrder = (e) => {
    e.preventDefault();
    axios
      .get(`${API_BASE}/api/orders`)
      .then((res) => {
        const matches = res.data.filter((o) => o.phone === trackPhone.trim());
        setTrackedOrders(matches);
      })
      .catch(() => {
        setTrackedOrders([]);
      });
  };

  const handleSelectSize = (productId, size) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (product) => {
    const chosenSize = selectedSizes[product._id];
    if (!chosenSize) {
      alert(`Please select a size for ${product.name} first!`);
      return;
    }

    setCart((prevCart) => {
      const cartItemIndex = prevCart.findIndex(
        (item) => item._id === product._id && item.selectedSize === chosenSize
      );
      if (cartItemIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[cartItemIndex] = {
          ...updatedCart[cartItemIndex],
          qty: updatedCart[cartItemIndex].qty + 1
        };
        return updatedCart;
      }
      return [...prevCart, { ...product, selectedSize: chosenSize, qty: 1 }];
    });

    setIsCartOpen(true);
  };

  const updateQuantity = (index, delta) => {
    const updatedCart = [...cart];
    updatedCart[index] = { ...updatedCart[index], qty: updatedCart[index].qty + delta };
    if (updatedCart[index].qty <= 0) {
      updatedCart.splice(index, 1);
    }
    setCart(updatedCart);
  };

  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const saveOrderToDatabase = (paymentStatus) => {
    const orderPayload = {
      customerName: formData.fullName,
      phone: formData.phone,
      address: formData.address,
      paymentMethod: paymentStatus,
      totalAmount,
      items: cart
    };

    axios
      .post(`${API_BASE}/api/orders`, orderPayload)
      .then(() => {
        setPlacedCustomerName(formData.fullName);
        setShowQrModal(false);
        setIsCheckoutOpen(false);
        setCart([]);
        setOrderPlaced(true);
      })
      .catch((err) => {
        console.error('Order save error:', err);
        alert('Failed to save the order. Please make sure the backend server is running.');
      });
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (formData.paymentMethod === 'UPI') {
      setShowQrModal(true);
    } else {
      saveOrderToDatabase('Cash on Delivery');
    }
  };

  const closeAllModals = () => {
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setShowQrModal(false);
    setOrderPlaced(false);
    setPlacedCustomerName('');
    setFormData({
      fullName: currentUser ? currentUser.name : '',
      phone: '',
      address: '',
      paymentMethod: 'COD'
    });
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterStatus('Subscribed to AEROX updates.');
    setNewsletterEmail('');
  };

  const isHomeActive = viewMode === 'store' && !showCollection && !selectedProduct;
  const totalCartQty = cart.reduce((total, item) => total + item.qty, 0);

  return (
    <div className="aerox-app">
      {/* DARK HEADER (#222222) */}
      <header className="main-navbar">
        <div className="main-navbar-inner">
          {/* Logo left */}
          <h1 className="nav-brand" onClick={() => handleSwitchView('store')}>
            AEROX
            <span className="nav-brand-sub">Men&apos;s Fashion</span>
          </h1>

          {/* Menu center */}
          <nav className="nav-links" aria-label="Primary navigation">
            <button
              type="button"
              className={`nav-link-btn${isHomeActive ? ' is-active' : ''}`}
              onClick={() => handleSwitchView('store')}
            >
              Home
            </button>
            <button
              type="button"
              className={`nav-link-btn${viewMode === 'store' && showCollection && !selectedProduct ? ' is-active' : ''}`}
              onClick={() => handleSelectHomeCategory('all', '')}
            >
              Shop <span className="nav-caret" aria-hidden="true">▾</span>
            </button>
            <button
              type="button"
              className="nav-link-btn"
              onClick={() => scrollToHomeSection('categories-section')}
            >
              Categories <span className="nav-caret" aria-hidden="true">▾</span>
            </button>
            <button
              type="button"
              className="nav-link-btn"
              onClick={() => setIsHelpModalOpen(true)}
            >
              Contact
            </button>
          </nav>

          {/* Right actions: Search, Account, Wishlist, Cart, Admin */}
          <div className="nav-actions">
            {viewMode === 'store' && (
              <>
                <button
                  type="button"
                  className="nav-icon-btn"
                  onClick={() => setIsSearchOpen((prev) => !prev)}
                  title="Search"
                  aria-label="Toggle search"
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="nav-icon-btn"
                  onClick={() => {
                    if (currentUser) {
                      setIsAccountModalOpen(true);
                    } else {
                      setAuthMode('login');
                      setIsAuthModalOpen(true);
                    }
                  }}
                  title={currentUser ? `Account (${currentUser.name})` : 'Login / Account'}
                  aria-label={currentUser ? 'My Account' : 'Login'}
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="nav-icon-btn"
                  onClick={() => setIsWishlistOpen(true)}
                  title="Wishlist"
                  aria-label={`Wishlist (${wishlist.length} items)`}
                >
                  <HeartIcon size="19px" stroke="currentColor" />
                  {wishlist.length > 0 && <span className="nav-badge">{wishlist.length}</span>}
                </button>

                <button
                  type="button"
                  className="nav-icon-btn"
                  onClick={() => setIsCartOpen(true)}
                  title="Cart"
                  aria-label={`Cart (${totalCartQty} items)`}
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  {totalCartQty > 0 && <span className="nav-badge">{totalCartQty}</span>}
                </button>

                <button
                  type="button"
                  className="nav-icon-btn"
                  onClick={() => { setTrackedOrders(null); setIsTrackModalOpen(true); }}
                  title="Track Order"
                  aria-label="Track Order"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 5h12v11H2zM14 9h4l4 4v3h-8" />
                    <circle cx="6" cy="18" r="2" />
                    <circle cx="17.5" cy="18" r="2" />
                  </svg>
                </button>
              </>
            )}

            <button
              type="button"
              className="nav-admin-btn"
              onClick={() => handleSwitchView(viewMode === 'store' ? 'admin' : 'store')}
              style={{
                backgroundColor: viewMode === 'admin' ? '#D1D1D1' : 'transparent',
                border: viewMode === 'admin' ? '1px solid #D1D1D1' : '1px solid rgba(250, 250, 250, 0.28)',
                color: viewMode === 'admin' ? '#222222' : '#D1D1D1'
              }}
            >
              <span className="nav-admin-label-full">
                {viewMode === 'store' ? 'Admin' : 'Store'}
              </span>
              <span className="nav-admin-label-short">
                {viewMode === 'store' ? 'Admin' : 'Store'}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {viewMode === 'store' && isSearchOpen && (
          <div className="nav-search-bar">
            <div className="nav-search-inner">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="rgba(250, 250, 250, 0.65)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                autoFocus
                placeholder="Search products, brands, or categories..."
                value={searchQuery}
                onChange={handleSearchChange}
                aria-label="Search products"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    applyFilters(selectedCategory, '', sortBy, selectedSubCategory);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#D1D1D1',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FAFAFA',
                  cursor: 'pointer',
                  fontSize: '16px',
                  padding: '0 4px'
                }}
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Secondary Menu */}
      <div className="mobile-nav-strip">
        <button
          type="button"
          className={`nav-link-btn${isHomeActive ? ' is-active' : ''}`}
          onClick={() => handleSwitchView('store')}
        >
          Home
        </button>
        <button
          type="button"
          className="nav-link-btn"
          onClick={() => handleSelectHomeCategory('all', '')}
        >
          Shop
        </button>
        <button
          type="button"
          className="nav-link-btn"
          onClick={() => scrollToHomeSection('categories-section')}
        >
          Categories
        </button>
        <button
          type="button"
          className="nav-link-btn"
          onClick={() => setIsHelpModalOpen(true)}
        >
          Contact
        </button>
      </div>

      {/* MAIN CONTENT */}
      <main
        style={{
          flex: 1,
          paddingBottom: !selectedProduct && showCollection && viewMode === 'store' ? '64px' : '0px'
        }}
      >
        {viewMode === 'store' ? (
          selectedProduct ? (() => {
            const activeColor = colorVariants[selectedColorIdx] || colorVariants[0];
            const firstImg = selectedProduct.images && selectedProduct.images[0];


            return (
              <div style={{ backgroundColor: '#222222', color: '#FAFAFA', position: 'relative' }}>
                <div className="pdp-container">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#FAFAFA',
                      fontSize: '13.5px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginBottom: '20px',
                      padding: 0
                    }}
                  >
                    ← Back to Collection
                  </button>

                  <div className="pdp-grid">
                    {/* Product photos */}
                    <div className="pdp-photo">
                      <img
                        src={publicSrc(selectedProduct.images?.[pdpImg] || firstImg)}
                        alt={selectedProduct.name}
                      />
                      <button
                          type="button"
                          className="aerox-heart-btn"
                          style={{ top: '14px', right: '14px', width: '38px', height: '38px' }}
                          onClick={() => toggleWishlist(selectedProduct)}
                          title="Save to Wishlist"
                          aria-label="Save to Wishlist"
                        >
                          <HeartIcon
                            filled={wishlist.some((item) => item._id === selectedProduct._id)}
                            stroke={wishlist.some((item) => item._id === selectedProduct._id) ? '#D1D1D1' : '#FAFAFA'}
                            size="18px"
                          />
                        </button>
                      {(selectedProduct.images?.length || 0) > 1 && (
                        <div className="pdp-thumbs">
                          {selectedProduct.images.map((src, i) => (
                            <button key={src} type="button" className={i === pdpImg ? 'is-active' : ''} onClick={() => setPdpImg(i)} aria-label={`Photo ${i + 1}`}>
                              <img src={publicSrc(src)} alt="" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pdp-info-sticky">
                      <p style={{ margin: '0 0 6px 0', fontSize: '11.5px', color: '#929292', letterSpacing: '1px', textTransform: 'uppercase' }}>
                        {selectedProduct.brand} · {selectedProduct.subCategory}
                      </p>

                      <h2 style={{ margin: '0 0 12px 0', fontSize: '26px', fontWeight: 700, color: '#FAFAFA', lineHeight: 1.2 }}>
                        {selectedProduct.name}
                      </h2>

                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '24px', fontWeight: 700, color: '#FAFAFA' }}>
                          ₹{Number(selectedProduct.price).toLocaleString('en-IN')}
                        </span>
                        {selectedProduct.mrp && Number(selectedProduct.mrp) > Number(selectedProduct.price) && (
                          <span style={{ fontSize: '15px', color: '#929292', textDecoration: 'line-through' }}>
                            ₹{Number(selectedProduct.mrp).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      <p style={{ margin: '0 0 18px 0', fontSize: '12px', color: '#929292' }}>
                        Inclusive of all taxes
                      </p>

                      {/* India Size */}
                      <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', marginBottom: '10px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 600, color: '#FAFAFA' }}>Select Size</span>
                          <button
                            type="button"
                            onClick={() => setIsSizeChartOpen(true)}
                            style={{ background: 'none', border: 'none', padding: 0, fontSize: '12.5px', color: '#FAFAFA', textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            Size Chart
                          </button>
                        </div>

                        <div className="pdp-size-grid">
                          {(selectedProduct.mainCategory === 'shoes' ? allShoeSizes : selectedProduct.mainCategory === 'accessories' ? selectedProduct.sizes : allClothSizes)
                            .filter((sz) => selectedProduct.mainCategory !== 'clothing' || selectedProduct.sizes.includes(sz) || ['S', 'M', 'L', 'XL'].includes(sz))
                            .slice(0, 8)
                            .map((size) => {
                              const isAvailable = selectedProduct.sizes.includes(size);
                              const isSelected = detailSize === size;
                              return (
                                <button
                                  key={size}
                                  type="button"
                                  disabled={!isAvailable}
                                  onClick={() => isAvailable && setDetailSize(size)}
                                  style={{
                                    height: '38px',
                                    borderRadius: '0px',
                                    border: isSelected ? '2px solid #D1D1D1' : '1px solid rgba(209, 209, 209, 0.24)',
                                    backgroundColor: !isAvailable ? '#222222' : isSelected ? '#222222' : '#222222',
                                    color: !isAvailable ? '#929292' : isSelected ? '#FAFAFA' : '#FAFAFA',
                                    fontSize: '13px',
                                    fontWeight: isSelected ? 700 : 500,
                                    cursor: isAvailable ? 'pointer' : 'not-allowed',
                                    position: 'relative',
                                    overflow: 'hidden'
                                  }}
                                >
                                  {size}
                                  {!isAvailable && (
                                    <span
                                      style={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '-10%',
                                        width: '120%',
                                        height: '1px',
                                        backgroundColor: '#929292',
                                        transform: 'rotate(28deg)'
                                      }}
                                    />
                                  )}
                                </button>
                              );
                            })}
                        </div>
                      </div>

                      {/* Quantity */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
                        <span style={{ fontSize: '13px', color: '#929292' }}>Quantity:</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => setDetailQty((prev) => (prev > 1 ? prev - 1 : 1))}
                            style={{ background: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', borderRadius: '0px', width: '32px', height: '32px', fontSize: '17px', color: '#FAFAFA', cursor: 'pointer' }}
                          >
                            −
                          </button>
                          <div style={{ width: '36px', height: '32px', border: '1px solid rgba(209, 209, 209, 0.24)', borderRadius: '0px', backgroundColor: '#222222', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13.5px', fontWeight: 600 }}>
                            {detailQty}
                          </div>
                          <button
                            type="button"
                            onClick={() => setDetailQty((prev) => prev + 1)}
                            style={{ background: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', borderRadius: '0px', width: '32px', height: '32px', fontSize: '17px', color: '#FAFAFA', cursor: 'pointer' }}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <button type="button" className="pdp-add-btn" onClick={handleDetailAddToCart}>
                        Add to Cart
                      </button>

                      {/* Pincode Check */}
                      <div style={{ marginBottom: '22px' }}>
                        <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#929292' }}>Check pincode for delivery</p>
                        <form className="pdp-pincode-form" onSubmit={handleDetailPincodeCheck}>
                          <input
                            type="text"
                            maxLength="6"
                            placeholder="Enter Pincode"
                            value={detailPincode}
                            onChange={(e) => setDetailPincode(e.target.value.replace(/\D/g, ''))}
                            style={{ flex: 1, border: 'none', outline: 'none', fontSize: '13px', color: '#FAFAFA', backgroundColor: 'transparent' }}
                          />
                          <button
                            type="submit"
                            style={{ background: 'none', border: 'none', fontSize: '12px', fontWeight: 700, color: '#FAFAFA', cursor: 'pointer' }}
                          >
                            CHECK
                          </button>
                        </form>
                        {detailPincodeStatus && (
                          <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#FAFAFA', fontWeight: 500 }}>{detailPincodeStatus}</p>
                        )}
                      </div>

                      {/* Accordions */}
                      <details className="pdp-acc" open>
                        <summary>Description &amp; Fit</summary>
                        <p>{selectedProduct.description || `${selectedProduct.brand} · ${selectedProduct.subCategory}`}</p>
                      </details>
                      <details className="pdp-acc">
                        <summary>Shipping</summary>
                        <p>Enter your pincode above to check delivery.</p>
                      </details>
                    </div>
                  </div>
                </div>

                {/* Recommended Products */}
                {(() => {
                  const sameSubCat = products.filter((p) => p._id !== selectedProduct._id && p.subCategory === selectedProduct.subCategory);
                  const sameMainCat = products.filter((p) => p._id !== selectedProduct._id && p.subCategory !== selectedProduct.subCategory && p.mainCategory === selectedProduct.mainCategory);
                  const otherCat = products.filter((p) => p._id !== selectedProduct._id && p.mainCategory !== selectedProduct.mainCategory);
                  const recommendedList = [...sameSubCat, ...sameMainCat, ...otherCat].slice(0, 4);

                  return (
                    <div className="pdp-recommended-section">
                      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                        <div className="aerox-section-header">
                          <div>
                            <span className="aerox-eyebrow">MORE FROM AEROX</span>
                            <h3 className="aerox-section-title" style={{ fontSize: '26px' }}>
                              You May Also Like
                            </h3>
                          </div>
                          <button
                            type="button"
                            className="aerox-text-link"
                            onClick={() => handleSelectHomeCategory(selectedProduct.mainCategory || 'all', '')}
                          >
                            View All →
                          </button>
                        </div>

                        <div className="pdp-recommended-grid">
                          {recommendedList.map((rec) => {
                            const isRecWishlisted = wishlist.some((w) => w._id === rec._id);
                            return (
                              <article
                                key={rec._id}
                                className="aerox-home-card"
                                onClick={() => openProductDetail(rec)}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="pdp-rec-img-box">
                                  <ProductImage
                                    src={rec.images && rec.images[0]}
                                    alt={rec.name}
                                    placeholderLabel={rec.subCategory || 'Item'}
                                    variant="light"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                  />
                                  <button
                                    type="button"
                                    className="aerox-heart-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleWishlist(rec);
                                    }}
                                    title="Save to Wishlist"
                                  >
                                    <HeartIcon
                                      filled={isRecWishlisted}
                                      stroke={isRecWishlisted ? '#D1D1D1' : '#FAFAFA'}
                                      size="15px"
                                    />
                                  </button>
                                </div>
                                <div className="aerox-home-card-body">
                                  <h4 className="aerox-home-card-title">{rec.name}</h4>
                                  <div className="aerox-home-card-price-row">
                                    <span className="aerox-home-card-price">
                                      ₹{Number(rec.price).toLocaleString('en-IN')}
                                    </span>
                                    {rec.mrp && Number(rec.mrp) > Number(rec.price) && (
                                      <span className="aerox-home-card-mrp">
                                        ₹{Number(rec.mrp).toLocaleString('en-IN')}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 3-Icon PDP Trust Strip */}
                <div className="pdp-trust-strip">
                  <div className="pdp-trust-grid">
                    <div>
                      <strong style={{ fontSize: '15px', color: '#FAFAFA', display: 'block' }}>Free Shipping</strong>
                      <span style={{ fontSize: '12.5px', color: '#929292' }}>Pan-India delivery</span>
                    </div>
                    <div>
                      <strong style={{ fontSize: '15px', color: '#FAFAFA', display: 'block' }}>Easy Returns</strong>
                      <span style={{ fontSize: '12.5px', color: '#929292' }}>Simple size exchange</span>
                    </div>
                    <div>
                      <strong style={{ fontSize: '15px', color: '#FAFAFA', display: 'block' }}>Secure Payments</strong>
                      <span style={{ fontSize: '12.5px', color: '#929292' }}>UPI &amp; Cash on Delivery</span>
                    </div>
                  </div>
                </div>

                {/* Floating Scroll-Top & Support */}
                <div className="floating-actions">
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    title="Scroll to top"
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      backgroundColor: '#222222',
                      color: '#FAFAFA',
                      border: '1px solid rgba(209, 209, 209, 0.24)',
                      cursor: 'pointer',
                      fontSize: '16px',
                      boxShadow: '0 4px 12px rgba(34, 34, 34, 0.08)'
                    }}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsHelpModalOpen(true)}
                    title="Support"
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      backgroundColor: '#222222',
                      color: '#D1D1D1',
                      border: '1px solid #D1D1D1',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 6px 16px rgba(34, 34, 34, 0.2)'
                    }}
                  >
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })() : !showCollection ? (
            /* --- HOME PAGE --- */
            <HomeShowcase
              products={products}
              loading={loading}
              wishlist={wishlist}
              onToggleWishlist={toggleWishlist}
              onOpenProduct={openProductDetail}
              onSelectCategory={handleSelectHomeCategory}
              HeartIcon={HeartIcon}
            />
          ) : (
            /* --- FULL COLLECTION / CATALOG VIEW --- */
            <div className="collection-container">
              <header className="collection-heading-bar">
                <span className="aerox-eyebrow collection-eyebrow">AEROX CATALOG</span>
                <h2 className="aerox-section-title collection-title">
                  {selectedSubCategory
                    ? selectedSubCategory
                    : selectedCategory === 'shoes'
                    ? 'Shoes'
                    : selectedCategory === 'clothing'
                    ? 'Apparel'
                    : selectedCategory === 'accessories'
                    ? 'Accessories'
                    : 'All Products'}
                </h2>
                <p className="collection-subtitle">
                  Curated silhouettes crafted for enduring style and daily ease.
                </p>
              </header>

              <div className="category-pills" role="tablist" aria-label="Filter by category">
                {[
                  { id: 'all', label: 'All Products' },
                  { id: 'shoes', label: 'Shoes' },
                  { id: 'clothing', label: 'Apparel' },
                  { id: 'accessories', label: 'Accessories' }
                ].map((cat) => {
                  const isActive = selectedCategory === cat.id && !selectedSubCategory;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`category-pill-btn${isActive ? ' is-active' : ''}`}
                      onClick={() => handleCategoryChange(cat.id)}
                    >
                      {cat.label}
                    </button>
                  );
                })}
                {selectedSubCategory && (
                  <button
                    type="button"
                    className="category-pill-btn is-sub-active"
                    onClick={() => {
                      setSelectedSubCategory('');
                      applyFilters(selectedCategory, searchQuery, sortBy, '');
                    }}
                  >
                    {selectedSubCategory} <span aria-hidden="true">✕</span>
                  </button>
                )}
              </div>

              {selectedCategory === 'accessories' && (
                <div className="category-pills">
                  {['Watches', 'Sunglasses', 'Caps', 'Perfumes', 'Belts', 'Bracelets'].map((name) => (
                    <button key={name} type="button" className={`acc-pill${selectedSubCategory === name ? ' is-active' : ''}`} onClick={() => handleSelectHomeCategory('accessories', name)}>
                      {name}
                    </button>
                  ))}
                </div>
              )}

              <style>{card3dCss}</style>
              <div className="sort-toolbar">
                <div className="sort-controls" style={{ width: '100%', justifyContent: 'space-between' }}>
                  <div className="sort-select-wrap">
                    <label htmlFor="catalog-sort" className="sort-label">
                      Sort by
                    </label>
                    <div className="sort-select-box">
                      <select
                        id="catalog-sort"
                        className="sort-select"
                        value={sortBy}
                        onChange={handleSortChange}
                      >
                        <option value="popular">Popular</option>
                        <option value="priceLowHigh">Price: Low to High</option>
                        <option value="priceHighLow">Price: High to Low</option>
                        <option value="newest">Newest First</option>
                      </select>
                      <svg
                        className="sort-select-chevron"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </div>

                  <div className="grid-view-toggles">
                    <button
                      type="button"
                      className={`grid-toggle-btn${gridCols === 2 ? ' is-active' : ''}`}
                      onClick={() => setGridCols(2)}
                      title="2-Column View"
                      aria-label="2-Column View"
                    >
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="2" y="2" width="7" height="16" />
                        <rect x="11" y="2" width="7" height="16" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className={`grid-toggle-btn${gridCols !== 2 ? ' is-active' : ''}`}
                      onClick={() => setGridCols(3)}
                      title="4-Column View"
                      aria-label="4-Column View"
                    >
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="1.5" y="2.5" width="3" height="15" />
                        <rect x="6.1" y="2.5" width="3" height="15" />
                        <rect x="10.7" y="2.5" width="3" height="15" />
                        <rect x="15.3" y="2.5" width="3" height="15" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="aerox-loading-state">Loading products...</div>
              ) : filteredProducts.length === 0 ? (
                <div className="collection-empty-state">
                  <p>No products found matching your selection.</p>
                  <button
                    type="button"
                    className="aerox-btn-tan aerox-btn-sm"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSubCategory('');
                      handleCategoryChange('all');
                    }}
                  >
                    View All Products
                  </button>
                </div>
              ) : (
                <div className={`product-grid${gridCols === 2 ? ' wide' : ''}`}>
                  {filteredProducts.map((product) => {
                    const currentSelectedSize = selectedSizes[product._id];
                    const isWishlisted = wishlist.some((item) => item._id === product._id);

                    return (
                      <article key={product._id} className="catalog-card" onPointerMove={handleCardTilt} onPointerLeave={resetCardTilt}>
                        <div
                          className="product-card-img-box"
                          onClick={() => openProductDetail(product)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openProductDetail(product);
                            }
                          }}
                        >
                          <ProductImage
                            src={product.images && product.images[0]}
                            alt={product.name}
                            placeholderLabel={product.subCategory || 'Item'}
                            variant="light"
                            className="catalog-card-img"
                          />

                          <button
                            type="button"
                            className="aerox-heart-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(product);
                            }}
                            aria-label={
                              isWishlisted
                                ? `Remove ${product.name} from wishlist`
                                : `Add ${product.name} to wishlist`
                            }
                          >
                            <HeartIcon
                              filled={isWishlisted}
                              stroke={isWishlisted ? '#D1D1D1' : '#FAFAFA'}
                              size="15px"
                            />
                          </button>
                        </div>

                        <div className="product-card-body">
                          <span className="aerox-home-card-meta catalog-card-meta">
                            {product.brand} · {product.subCategory}
                          </span>
                          <h3 className="product-card-title" onClick={() => openProductDetail(product)}>
                            {product.name}
                          </h3>

                          <div className="aerox-home-card-price-row catalog-price-row">
                            <span className="aerox-home-card-price">
                              ₹{Number(product.price).toLocaleString('en-IN')}
                            </span>
                            {product.mrp && Number(product.mrp) > Number(product.price) && (
                              <span className="aerox-home-card-mrp">
                                ₹{Number(product.mrp).toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>

                          <div className="catalog-size-block">
                            <span className="catalog-size-label">India Size</span>
                            <div className="catalog-size-row">
                              {product.sizes &&
                                product.sizes.map((size) => {
                                  const isSelected = currentSelectedSize === size;
                                  return (
                                    <button
                                      key={size}
                                      type="button"
                                      className={`catalog-size-btn${isSelected ? ' is-selected' : ''}`}
                                      onClick={() => handleSelectSize(product._id, size)}
                                    >
                                      {size}
                                    </button>
                                  );
                                })}
                            </div>
                          </div>

                          <button
                            type="button"
                            className="catalog-add-btn"
                            onClick={() => handleAddToCart(product)}
                          >
                            Add to Cart
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )
        ) : (
          /* --- ADMIN ORDERS DASHBOARD --- */
          <div className="admin-container">
            <div className="admin-header">
              <div>
                <span className="aerox-eyebrow">AEROX OPERATIONS</span>
                <h2 className="aerox-section-title" style={{ fontSize: '28px' }}>
                  Customer Orders Dashboard
                </h2>
              </div>
              <button
                type="button"
                onClick={fetchOrders}
                style={{
                  backgroundColor: '#D1D1D1',
                  border: '1px solid #D1D1D1',
                  color: '#222222',
                  padding: '9px 18px',
                  borderRadius: '0px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600
                }}
              >
                Refresh Orders
              </button>
            </div>

            {loadingOrders ? (
              <p style={{ color: '#929292' }}>Loading orders from database...</p>
            ) : adminError ? (
              <div style={{ backgroundColor: '#222222', border: '1px solid #D1D1D1', borderRadius: '0px', padding: '28px', textAlign: 'center', color: '#929292' }}>
                {adminError}
              </div>
            ) : adminOrders.length === 0 ? (
              <div style={{ backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', borderRadius: '0px', padding: '36px', textAlign: 'center', color: '#929292' }}>
                No orders found yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {adminOrders.map((ord) => (
                  <div
                    key={ord._id}
                    style={{
                      backgroundColor: '#222222',
                      borderRadius: '0px',
                      padding: '20px',
                      border: '1px solid rgba(209, 209, 209, 0.24)'
                    }}
                  >
                    <div className="admin-order-header">
                      <div>
                        <h3 style={{ margin: '0 0 4px 0', fontSize: '17px', color: '#FAFAFA' }}>
                          {ord.customerName}
                        </h3>
                        <p style={{ margin: 0, color: '#929292', fontSize: '13px', wordBreak: 'break-word' }}>
                          Phone: {ord.phone} | Address: {ord.address}
                        </p>
                      </div>
                      <div className="admin-order-total">
                        <span style={{ fontSize: '18px', fontWeight: 700, color: '#FAFAFA' }}>
                          ₹{Number(ord.totalAmount).toLocaleString('en-IN')}
                        </span>
                        <p style={{ margin: '4px 0 0 0', color: '#929292', fontSize: '12px' }}>
                          Payment: {ord.paymentMethod}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 style={{ margin: '0 0 10px 0', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#929292' }}>
                        Ordered Items
                      </h4>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {ord.items &&
                          ord.items.map((item, idx) => (
                            <div
                              key={idx}
                              style={{
                                backgroundColor: '#222222',
                                border: '1px solid rgba(209, 209, 209, 0.24)',
                                padding: '8px 12px',
                                borderRadius: '0px',
                                fontSize: '13px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                              }}
                            >
                              <ProductImage
                                src={item.images && item.images[0]}
                                alt={item.name}
                                placeholderLabel=""
                                variant="light"
                                style={{ width: '32px', height: '32px', borderRadius: '0px', objectFit: 'cover' }}
                              />
                              <span>
                                <strong>{item.name}</strong> (Size: {item.selectedSize}) × {item.qty}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* DARK FOOTER (#222222) */}
      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-span-full">
            <h2 className="footer-brand">AEROX</h2>
            <span className="footer-brand-sub">Men&apos;s Fashion</span>
            <p style={{ fontSize: '13px', color: '#929292', lineHeight: 1.6, margin: 0 }}>
              Dress well. Live better.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Quick Links</h3>
            <ul className="footer-list">
              <li onClick={() => handleSwitchView('store')}>Home</li>
              <li onClick={() => handleSelectHomeCategory('all', '')}>Shop</li>
              <li onClick={() => { setTrackedOrders(null); setIsTrackModalOpen(true); }}>Track Order</li>
              <li onClick={() => setIsHelpModalOpen(true)}>Contact</li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Categories</h3>
            <ul className="footer-list">
              <li onClick={() => handleSelectHomeCategory('clothing', 'T-Shirts')}>T-Shirts</li>
              <li onClick={() => handleSelectHomeCategory('clothing', 'Shirts')}>Shirts</li>
              <li onClick={() => handleSelectHomeCategory('clothing', 'Jackets')}>Jackets</li>
              <li onClick={() => handleSelectHomeCategory('clothing', 'Pants')}>Pants</li>
              <li onClick={() => handleSelectHomeCategory('shoes', '')}>Shoes</li>
              <li onClick={() => handleSelectHomeCategory('all', '')}>Accessories</li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Follow Us</h3>
            <div className="footer-socials">
              <a href="#instagram" className="footer-social-link" onClick={(e) => e.preventDefault()} title="Instagram" aria-label="Instagram">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a href="#facebook" className="footer-social-link" onClick={(e) => e.preventDefault()} title="Facebook" aria-label="Facebook">
                <span style={{ fontWeight: 700, fontSize: '13px' }}>f</span>
              </a>
              <a href="#x" className="footer-social-link" onClick={(e) => e.preventDefault()} title="X" aria-label="X">
                <span style={{ fontWeight: 700, fontSize: '11px' }}>𝕏</span>
              </a>
              <a href="#youtube" className="footer-social-link" onClick={(e) => e.preventDefault()} title="YouTube" aria-label="YouTube">
                <span style={{ fontSize: '10px' }}>▶</span>
              </a>
            </div>
          </div>

          <div className="footer-span-full">
            <h3 className="footer-heading">Subscribe to our newsletter</h3>
            <p style={{ fontSize: '12.5px', color: '#929292', margin: 0, lineHeight: 1.5 }}>
              Get the latest updates and style drops.
            </p>
            <form className="footer-newsletter-form" onSubmit={handleNewsletterSubmit}>
              <input
                type="email"
                required
                placeholder="Your email address"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterStatus) setNewsletterStatus('');
                }}
                aria-label="Email address for newsletter"
              />
              <button type="submit" aria-label="Subscribe">→</button>
            </form>
            {newsletterStatus && (
              <p style={{ fontSize: '12px', color: '#D1D1D1', margin: '8px 0 0 0' }}>{newsletterStatus}</p>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 AEROX. All rights reserved.</span>
          <button
            type="button"
            onClick={() => setShowCookieBanner(true)}
            style={{
              background: 'none',
              border: 'none',
              color: '#929292',
              fontSize: '12px',
              cursor: 'pointer',
              textDecoration: 'underline',
              padding: 0
            }}
          >
            Privacy &amp; Cookie Settings
          </button>
        </div>
      </footer>

      {/* --- INDIA SIZE CHART MODAL --- */}
      {isSizeChartOpen && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(34, 34, 34, 0.7)', zIndex: 160 }}>
          <div className="modal-card" style={{ backgroundColor: '#222222', color: '#FAFAFA', padding: '24px', borderRadius: '0px', maxWidth: '420px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(209, 209, 209, 0.24)', paddingBottom: '12px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '19px', fontWeight: 700, color: '#FAFAFA' }}>India Size Guide</h3>
              <button type="button" onClick={() => setIsSizeChartOpen(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#FAFAFA' }}>✕</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'center' }}>
                <thead>
                  <tr style={{ backgroundColor: '#222222', color: '#FAFAFA' }}>
                    <th style={{ padding: '9px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>India Size</th>
                    <th style={{ padding: '9px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>Foot Length (cm)</th>
                    <th style={{ padding: '9px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>EU Size</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>6</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>24.5 cm</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>40</td></tr>
                  <tr><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>7</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>25.4 cm</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>41</td></tr>
                  <tr><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>8</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>26.2 cm</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>42</td></tr>
                  <tr><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>9</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>27.1 cm</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>43</td></tr>
                  <tr><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>10</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>27.9 cm</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>44</td></tr>
                  <tr><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>11</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>28.8 cm</td><td style={{ padding: '8px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>45</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- SAME DAY DELIVERY DRAWER --- */}
      {isSameDayOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(34, 34, 34, 0.65)', zIndex: 150, display: 'flex', justifyContent: 'flex-end' }}>
          <div className="drawer-panel-light">
            <button
              type="button"
              onClick={() => setIsSameDayOpen(false)}
              style={{ position: 'absolute', top: '18px', right: '20px', background: 'none', border: 'none', color: '#FAFAFA', fontSize: '22px', cursor: 'pointer' }}
            >
              ✕
            </button>

            <div style={{ textAlign: 'center', marginTop: '12px', marginBottom: '26px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 8px 0', color: '#FAFAFA' }}>
                Same Day Delivery
              </h2>
              <p style={{ fontSize: '13px', color: '#929292', lineHeight: 1.5, margin: 0 }}>
                Check delivery availability for your pincode.
              </p>
            </div>

            <form onSubmit={handleCheckPincode} style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '11px', color: '#929292', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Pincode *
              </label>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(209, 209, 209, 0.24)', borderRadius: '0px', padding: '10px 12px', backgroundColor: '#222222' }}>
                <input
                  type="text"
                  maxLength="6"
                  placeholder="Enter 6-digit pincode"
                  value={deliveryPincode}
                  onChange={(e) => setDeliveryPincode(e.target.value.replace(/\D/g, ''))}
                  style={{ flex: 1, border: 'none', outline: 'none', fontSize: '14px', color: '#FAFAFA', backgroundColor: 'transparent' }}
                />
                <button type="submit" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#FAFAFA', fontWeight: 700 }}>
                  →
                </button>
              </div>
            </form>

            <button
              type="button"
              onClick={handleUseLocation}
              style={{ width: '100%', backgroundColor: 'transparent', color: '#FAFAFA', border: '1px solid #D1D1D1', borderRadius: '0px', padding: '11px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', marginBottom: '14px' }}
            >
              Use my location
            </button>

            <button
              type="button"
              onClick={() => {
                setIsSameDayOpen(false);
                setAuthMode('login');
                setIsAuthModalOpen(true);
              }}
              style={{ width: '100%', backgroundColor: '#D1D1D1', color: '#222222', border: 'none', borderRadius: '0px', padding: '13px', fontSize: '12.5px', fontWeight: 600, letterSpacing: '0.8px', cursor: 'pointer', textTransform: 'uppercase' }}
            >
              Log In
            </button>

            {deliveryMessage && (
              <p style={{ marginTop: '16px', fontSize: '12.5px', color: '#FAFAFA', backgroundColor: '#222222', padding: '10px 12px', borderRadius: '0px', textAlign: 'center', lineHeight: 1.45, border: '1px solid rgba(209, 209, 209, 0.24)' }}>
                {deliveryMessage}
              </p>
            )}
          </div>
        </div>
      )}

      {/* --- COOKIE NOTICE BANNER --- */}
      {showCookieBanner && (
        <div className="cookie-banner">
          <div className="cookie-banner-inner">
            <div className="cookie-banner-text">
              <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, color: '#FAFAFA' }}>
                Cookie Preferences
              </h3>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#929292', lineHeight: 1.5 }}>
                We use cookies to keep AEROX running smoothly and improve your experience.
              </p>

              {showCookieSettings && (
                <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#222222', borderRadius: '0px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', border: '1px solid rgba(209, 209, 209, 0.24)' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#FAFAFA' }}>
                    <input type="checkbox" checked={cookiePrefs.necessary} disabled /> Necessary (Always On)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#FAFAFA', cursor: 'pointer' }}>
                    <input type="checkbox" checked={cookiePrefs.analytics} onChange={(e) => setCookiePrefs({ ...cookiePrefs, analytics: e.target.checked })} /> Analytics
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#FAFAFA', cursor: 'pointer' }}>
                    <input type="checkbox" checked={cookiePrefs.marketing} onChange={(e) => setCookiePrefs({ ...cookiePrefs, marketing: e.target.checked })} /> Marketing
                  </label>
                  <button
                    type="button"
                    onClick={handleSaveCookiePrefs}
                    style={{ backgroundColor: '#D1D1D1', color: '#222222', border: 'none', padding: '7px 14px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', borderRadius: '0px' }}
                  >
                    SAVE
                  </button>
                </div>
              )}
            </div>

            <div className="cookie-banner-actions">
              <button
                type="button"
                onClick={() => setShowCookieSettings(!showCookieSettings)}
                style={{ backgroundColor: 'transparent', color: '#FAFAFA', border: '1px solid #D1D1D1', padding: '10px 15px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', textTransform: 'uppercase', borderRadius: '0px' }}
              >
                Settings {showCookieSettings ? '▲' : '▼'}
              </button>
              <button
                type="button"
                onClick={handleRejectAllCookies}
                style={{ backgroundColor: '#222222', color: '#FAFAFA', border: '1px solid rgba(209, 209, 209, 0.24)', padding: '10px 16px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', textTransform: 'uppercase', borderRadius: '0px' }}
              >
                Reject
              </button>
              <button
                type="button"
                onClick={handleAcceptAllCookies}
                style={{ backgroundColor: '#D1D1D1', color: '#222222', border: '1px solid #D1D1D1', padding: '10px 18px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', textTransform: 'uppercase', borderRadius: '0px' }}
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- LOGIN / SIGNUP MODAL --- */}
      {isAuthModalOpen && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(34, 34, 34, 0.72)', zIndex: 130 }}>
          <div className="modal-card" style={{ backgroundColor: '#222222', color: '#FAFAFA', padding: '26px', borderRadius: '0px', maxWidth: '390px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 700, margin: 0, color: '#FAFAFA' }}>
                {authMode === 'login' ? 'Sign In to AEROX' : 'Create Account'}
              </h2>
              <button type="button" onClick={() => setIsAuthModalOpen(false)} style={{ background: 'none', border: 'none', color: '#FAFAFA', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleAuthSubmit}>
              {authMode === 'signup' && (
                <>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', color: '#929292', fontSize: '12.5px', marginBottom: '5px' }}>Full Name</label>
                    <input type="text" required value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '0px', backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', color: '#FAFAFA' }} />
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', color: '#929292', fontSize: '12.5px', marginBottom: '5px' }}>Phone Number</label>
                    <input type="tel" required value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '0px', backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', color: '#FAFAFA' }} />
                  </div>
                </>
              )}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', color: '#929292', fontSize: '12.5px', marginBottom: '5px' }}>Email Address</label>
                <input type="email" required value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '0px', backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', color: '#FAFAFA' }} />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', color: '#929292', fontSize: '12.5px', marginBottom: '5px' }}>Password</label>
                <input type="password" required value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '0px', backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', color: '#FAFAFA' }} />
              </div>

              <button type="submit" style={{ backgroundColor: '#D1D1D1', color: '#222222', border: 'none', padding: '13px', borderRadius: '0px', cursor: 'pointer', width: '100%', fontWeight: 600, fontSize: '13px', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                {authMode === 'login' ? 'Login' : 'Sign Up'}
              </button>
            </form>

            <p style={{ textAlign: 'center', color: '#929292', fontSize: '13px', marginTop: '16px', marginBottom: 0 }}>
              {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <span
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                style={{ color: '#FAFAFA', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
              >
                {authMode === 'login' ? 'Sign Up' : 'Login'}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* --- MY ACCOUNT MODAL --- */}
      {isAccountModalOpen && currentUser && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(34, 34, 34, 0.72)', zIndex: 130 }}>
          <div className="modal-card" style={{ backgroundColor: '#222222', color: '#FAFAFA', padding: '26px', borderRadius: '0px', maxWidth: '360px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ fontSize: '21px', fontWeight: 700, margin: 0, color: '#FAFAFA' }}>My Account</h2>
              <button type="button" onClick={() => setIsAccountModalOpen(false)} style={{ background: 'none', border: 'none', color: '#FAFAFA', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            </div>
            <p style={{ color: '#929292', fontSize: '14px', margin: '8px 0' }}>Name: <strong style={{ color: '#FAFAFA' }}>{currentUser.name}</strong></p>
            <p style={{ color: '#929292', fontSize: '14px', margin: '8px 0' }}>Email: <strong style={{ color: '#FAFAFA' }}>{currentUser.email}</strong></p>
            <p style={{ color: '#929292', fontSize: '14px', margin: '8px 0 20px 0' }}>Phone: <strong style={{ color: '#FAFAFA' }}>{currentUser.phone}</strong></p>
            <button
              type="button"
              onClick={() => {
                setCurrentUser(null);
                setIsAccountModalOpen(false);
              }}
              style={{ backgroundColor: '#D1D1D1', color: '#222222', border: 'none', padding: '11px', borderRadius: '0px', cursor: 'pointer', width: '100%', fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase' }}
            >
              Logout
            </button>
          </div>
        </div>
      )}

      {/* --- TRACK ORDER MODAL --- */}
      {isTrackModalOpen && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(34, 34, 34, 0.72)', zIndex: 130 }}>
          <div className="modal-card" style={{ backgroundColor: '#222222', color: '#FAFAFA', padding: '26px', borderRadius: '0px', maxWidth: '410px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ fontSize: '21px', fontWeight: 700, margin: 0, color: '#FAFAFA' }}>Track Your Order</h2>
              <button type="button" onClick={() => setIsTrackModalOpen(false)} style={{ background: 'none', border: 'none', color: '#FAFAFA', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            </div>
            <form onSubmit={handleTrackOrder} style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
              <input type="tel" placeholder="Enter Phone Number" required value={trackPhone} onChange={(e) => setTrackPhone(e.target.value)} style={{ flex: 1, minWidth: 0, padding: '10px', borderRadius: '0px', backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', color: '#FAFAFA' }} />
              <button type="submit" style={{ backgroundColor: '#D1D1D1', color: '#222222', border: 'none', padding: '10px 16px', borderRadius: '0px', fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>Track</button>
            </form>

            {trackedOrders !== null && (
              trackedOrders.length === 0 ? (
                <p style={{ color: '#929292', fontSize: '14px', textAlign: 'center' }}>No orders found for this phone number.</p>
              ) : (
                <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
                  {trackedOrders.map((ord) => (
                    <div key={ord._id} style={{ backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', padding: '12px', borderRadius: '0px', marginBottom: '10px', fontSize: '13px' }}>
                      <p style={{ margin: '0 0 4px 0', color: '#FAFAFA', fontWeight: 700 }}>Status: Confirmed &amp; Processing</p>
                      <p style={{ margin: '0 0 4px 0' }}>Total: ₹{ord.totalAmount} ({ord.paymentMethod})</p>
                      <p style={{ margin: 0, color: '#929292' }}>Items: {ord.items.map((i) => i.name).join(', ')}</p>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* --- HELP MODAL --- */}
      {isHelpModalOpen && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(34, 34, 34, 0.72)', zIndex: 130 }}>
          <div className="modal-card" style={{ backgroundColor: '#222222', color: '#FAFAFA', padding: '26px', borderRadius: '0px', maxWidth: '390px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h2 style={{ fontSize: '21px', fontWeight: 700, margin: 0, color: '#FAFAFA' }}>AEROX Support</h2>
              <button type="button" onClick={() => setIsHelpModalOpen(false)} style={{ background: 'none', border: 'none', color: '#FAFAFA', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            </div>
            <p style={{ color: '#929292', fontSize: '14px', lineHeight: 1.75, margin: '0 0 18px 0' }}>
              • <strong style={{ color: '#FAFAFA' }}>Delivery:</strong> Pan-India shipping.<br />
              • <strong style={{ color: '#FAFAFA' }}>Exchange:</strong> Easy size exchange.<br />
              • <strong style={{ color: '#FAFAFA' }}>Email:</strong> support@aeroxstore.com<br />
              • <strong style={{ color: '#FAFAFA' }}>Helpline:</strong> +91 73590 65568
            </p>
            <button type="button" onClick={() => setIsHelpModalOpen(false)} style={{ backgroundColor: '#D1D1D1', color: '#222222', border: 'none', padding: '11px', borderRadius: '0px', cursor: 'pointer', width: '100%', fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Got It
            </button>
          </div>
        </div>
      )}

      {/* --- WISHLIST DRAWER --- */}
      {isWishlistOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(34, 34, 34, 0.6)', zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
          <div className="drawer-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '14px', borderBottom: '1px solid rgba(209, 209, 209, 0.24)' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0, color: '#FAFAFA' }}>
                Your Wishlist
              </h2>
              <button type="button" onClick={() => setIsWishlistOpen(false)} style={{ background: 'none', border: 'none', color: '#FAFAFA', fontSize: '22px', cursor: 'pointer' }}>✕</button>
            </div>

            {wishlist.length === 0 ? (
              <p style={{ color: '#929292', textAlign: 'center', marginTop: '50px' }}>No items in your wishlist yet.</p>
            ) : (
              <div style={{ flex: 1, overflowY: 'auto', marginTop: '16px' }}>
                {wishlist.map((item) => (
                  <div key={item._id} style={{ display: 'flex', gap: '14px', borderBottom: '1px solid rgba(209, 209, 209, 0.24)', paddingBottom: '14px', marginBottom: '14px', alignItems: 'center' }}>
                    <ProductImage
                      src={item.images && item.images[0]}
                      alt={item.name}
                      placeholderLabel=""
                      variant="light"
                      style={{ width: '62px', height: '62px', objectFit: 'cover', borderRadius: '0px', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h4
                        onClick={() => {
                          setIsWishlistOpen(false);
                          openProductDetail(item);
                        }}
                        style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#FAFAFA', cursor: 'pointer' }}
                      >
                        {item.name}
                      </h4>
                      <p style={{ fontWeight: 700, margin: 0, color: '#FAFAFA' }}>
                        ₹{Number(item.price).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <button type="button" onClick={() => toggleWishlist(item)} style={{ background: 'none', border: 'none', color: '#929292', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600 }}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- CART DRAWER --- */}
      {isCartOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(34, 34, 34, 0.6)', zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
          <div className="drawer-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '14px', borderBottom: '1px solid rgba(209, 209, 209, 0.24)', flexShrink: 0 }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0, color: '#FAFAFA' }}>
                Your Cart
              </h2>
              <button type="button" onClick={() => setIsCartOpen(false)} style={{ background: 'none', border: 'none', color: '#FAFAFA', fontSize: '22px', cursor: 'pointer' }}>✕</button>
            </div>

            {cart.length === 0 ? (
              <p style={{ color: '#929292', textAlign: 'center', marginTop: '50px', flex: 1 }}>Your cart is empty.</p>
            ) : (
              <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px', marginTop: '16px' }}>
                {cart.map((item, index) => (
                  <div key={`${item._id}-${item.selectedSize}-${index}`} style={{ display: 'flex', gap: '14px', borderBottom: '1px solid rgba(209, 209, 209, 0.24)', paddingBottom: '14px', marginBottom: '14px' }}>
                    <ProductImage
                      src={item.images && item.images[0]}
                      alt={item.name}
                      placeholderLabel=""
                      variant="light"
                      style={{ width: '68px', height: '68px', objectFit: 'cover', borderRadius: '0px', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#FAFAFA' }}>{item.name}</h4>
                      <p style={{ color: '#929292', fontSize: '12px', margin: '0 0 4px 0' }}>India Size: <strong>{item.selectedSize}</strong></p>
                      <p style={{ fontWeight: 700, margin: 0, color: '#FAFAFA' }}>₹{Number(item.price).toLocaleString('en-IN')}</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                      <button type="button" onClick={() => updateQuantity(index, 1)} style={{ backgroundColor: '#222222', color: '#FAFAFA', border: 'none', width: '25px', height: '25px', borderRadius: '0px', cursor: 'pointer' }}>+</button>
                      <span style={{ fontSize: '13px', fontWeight: 600 }}>{item.qty}</span>
                      <button type="button" onClick={() => updateQuantity(index, -1)} style={{ backgroundColor: '#222222', color: '#FAFAFA', border: 'none', width: '25px', height: '25px', borderRadius: '0px', cursor: 'pointer' }}>−</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cart.length > 0 && (
              <div style={{ borderTop: '1px solid rgba(209, 209, 209, 0.24)', paddingTop: '16px', flexShrink: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '17px', fontWeight: 700, color: '#FAFAFA', marginBottom: '14px' }}>
                  <span>Total:</span>
                  <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  style={{ backgroundColor: '#D1D1D1', color: '#222222', border: 'none', padding: '14px', borderRadius: '0px', cursor: 'pointer', width: '100%', fontWeight: 600, fontSize: '13px', letterSpacing: '0.8px', textTransform: 'uppercase' }}
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- CHECKOUT MODAL --- */}
      {isCheckoutOpen && !orderPlaced && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(34, 34, 34, 0.72)', zIndex: 110 }}>
          <div className="modal-card" style={{ backgroundColor: '#222222', color: '#FAFAFA', padding: '26px', borderRadius: '0px', maxWidth: '450px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 700, margin: 0, color: '#FAFAFA' }}>Shipping Details</h2>
              <button type="button" onClick={() => setIsCheckoutOpen(false)} style={{ background: 'none', border: 'none', color: '#FAFAFA', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handlePlaceOrder}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', color: '#929292', fontSize: '12.5px', marginBottom: '5px' }}>Full Name</label>
                <input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '0px', backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', color: '#FAFAFA' }} />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', color: '#929292', fontSize: '12.5px', marginBottom: '5px' }}>Phone Number</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '0px', backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', color: '#FAFAFA' }} />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', color: '#929292', fontSize: '12.5px', marginBottom: '5px' }}>Delivery Address</label>
                <textarea name="address" rows="3" value={formData.address} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '0px', backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', color: '#FAFAFA', resize: 'none' }} />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', color: '#929292', fontSize: '12.5px', marginBottom: '5px' }}>Payment Option</label>
                <select name="paymentMethod" value={formData.paymentMethod} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '0px', backgroundColor: '#222222', border: '1px solid rgba(209, 209, 209, 0.24)', color: '#FAFAFA' }}>
                  <option value="COD">Cash on Delivery (COD)</option>
                  <option value="UPI">UPI / GPay / PhonePe</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontWeight: 700, fontSize: '16px' }}>
                <span>Total Payable:</span>
                <span style={{ color: '#FAFAFA' }}>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>

              <button type="submit" style={{ backgroundColor: '#D1D1D1', color: '#222222', border: 'none', padding: '14px', borderRadius: '0px', cursor: 'pointer', width: '100%', fontWeight: 600, fontSize: '13px', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                Place Order Now
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- UPI QR CODE MODAL --- */}
      {showQrModal && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(34, 34, 34, 0.75)', zIndex: 1000 }}>
          <div className="modal-card" style={{ backgroundColor: '#222222', color: '#FAFAFA', padding: '26px', borderRadius: '0px', textAlign: 'center', maxWidth: '330px', border: '1px solid rgba(209, 209, 209, 0.24)' }}>
            <h3 style={{ fontSize: '20px', fontWeight: 700, margin: '0 0 8px 0', color: '#FAFAFA' }}>Scan &amp; Pay via UPI</h3>
            <p style={{ margin: '4px 0', color: '#929292', fontSize: '14px' }}>
              Total: <strong style={{ color: '#FAFAFA' }}>₹{totalAmount.toLocaleString('en-IN')}</strong>
            </p>
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=aeroxstore@upi&pn=AEROX%20Store&am=${totalAmount}&cu=INR`}
              alt="UPI QR Code"
              style={{ width: '200px', height: '200px', margin: '15px 0', borderRadius: '0px', border: '3px solid #D1D1D1' }}
            />
            <p style={{ fontSize: '12px', color: '#929292', margin: '0 0 15px 0' }}>Scan using GPay, PhonePe, or Paytm</p>
            <button
              type="button"
              onClick={() => saveOrderToDatabase('Paid via UPI')}
              style={{ backgroundColor: '#D1D1D1', color: '#222222', border: 'none', padding: '12px 18px', borderRadius: '0px', cursor: 'pointer', width: '100%', fontWeight: 600, fontSize: '12.5px', letterSpacing: '0.8px', textTransform: 'uppercase' }}
            >
              I Have Paid (Confirm Order)
            </button>
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              style={{ backgroundColor: 'transparent', color: '#929292', border: 'none', padding: '8px', cursor: 'pointer', width: '100%', marginTop: '8px', fontSize: '13px', fontWeight: 600 }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* --- ORDER SUCCESS POPUP --- */}
      {orderPlaced && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(34, 34, 34, 0.75)', zIndex: 120 }}>
          <div className="modal-card" style={{ backgroundColor: '#222222', color: '#FAFAFA', padding: '32px 24px', borderRadius: '0px', textAlign: 'center', maxWidth: '400px', border: '1px solid #D1D1D1' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: '#222222', color: '#D1D1D1', fontSize: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
              ✓
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 10px 0', color: '#FAFAFA' }}>
              Order Confirmed
            </h2>
            <p style={{ color: '#929292', fontSize: '14px', marginBottom: '24px', lineHeight: 1.6 }}>
              Thank you, <strong style={{ color: '#FAFAFA' }}>{placedCustomerName}</strong>. Your AEROX order is confirmed.
            </p>
            <button
              type="button"
              onClick={closeAllModals}
              style={{ backgroundColor: '#D1D1D1', color: '#222222', border: 'none', padding: '12px 26px', borderRadius: '0px', cursor: 'pointer', fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase' }}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;