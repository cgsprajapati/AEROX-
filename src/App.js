import React, { useEffect, useState } from 'react';
import axios from 'axios';

// Wishlist heart icon (SVG)
const HeartIcon = ({ filled = false, size = '1.2em' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#ff4d6d' : 'none'} stroke={filled ? '#ff4d6d' : '#ffffff'} strokeWidth="2" style={{ verticalAlign: 'middle' }}>
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z" />
  </svg>
);

// 1. defaultCatalog placed outside App function to avoid useEffect dependency warnings
const defaultCatalog = [
  { _id: "1", name: "Lacoste Classic Green Casual Sneakers", brand: "Lacoste", mainCategory: "shoes", subCategory: "Sneakers", price: 1199, mrp: 2499, sizes: ["7", "8", "9", "10"], images: ["/images/shoe1.jpeg"], isFeatured: true },
  { _id: "2", name: "Lacoste Classic Black Casual Sneakers", brand: "Lacoste", mainCategory: "shoes", subCategory: "Sneakers", price: 1199, mrp: 2499, sizes: ["7", "8", "9", "10"], images: ["/images/shoe2.jpg"], isFeatured: false },
  { _id: "3", name: "Puma Printed Light Blue Court Sneakers", brand: "Puma", mainCategory: "shoes", subCategory: "Sneakers", price: 2399, mrp: 4999, sizes: ["6", "7", "8", "9", "10"], images: ["/images/shoe3.jpg"], isFeatured: true },
  { _id: "4", name: "Skechers Slip-ins Hyper Burst Black", brand: "Skechers", mainCategory: "shoes", subCategory: "Sneakers", price: 599, mrp: 1299, sizes: ["7", "8", "9", "10", "11"], images: ["/images/shoe4.jpg"], isFeatured: true },
  { _id: "5", name: "Onitsuka Tiger Mexico 66 Black/Grey", brand: "Onitsuka Tiger", mainCategory: "shoes", subCategory: "Sneakers", price: 1899, mrp: 3499, sizes: ["7", "8", "9", "10"], images: ["/images/shoe5.jpg"], isFeatured: false },
  { _id: "6", name: "Onitsuka Tiger Mexico 66 Classic Blue", brand: "Onitsuka Tiger", mainCategory: "shoes", subCategory: "Sneakers", price: 1899, mrp: 3499, sizes: ["7", "8", "9", "10"], images: ["/images/shoe6.jpg"], isFeatured: false },
  { _id: "7", name: "Adidas Originals Retro White", brand: "Adidas", mainCategory: "shoes", subCategory: "Sneakers", price: 1599, mrp: 2999, sizes: ["8", "9", "10"], images: ["/images/shoe7.jpg"], isFeatured: true },
  { _id: "8", name: "Birkenstock Style Comfort Sandals Brown", brand: "AeroX", mainCategory: "shoes", subCategory: "Sandals", price: 899, mrp: 1799, sizes: ["7", "8", "9", "10"], images: ["/images/shoe8.jpg"], isFeatured: false },
  { _id: "9", name: "Birkenstock Style Comfort Sandals Black", brand: "AeroX", mainCategory: "shoes", subCategory: "Sandals", price: 899, mrp: 1799, sizes: ["7", "8", "9", "10"], images: ["/images/shoe9.jpg"], isFeatured: true },
  { _id: "10", name: "Nike Dunk Low Retro White Gold", brand: "Nike", mainCategory: "shoes", subCategory: "Sneakers", price: 2199, mrp: 4499, sizes: ["7", "8", "9", "10"], images: ["/images/shoe10.jpg"], isFeatured: false },
  { _id: "11", name: "Nike Dunk Low Retro Red White", brand: "Nike", mainCategory: "shoes", subCategory: "Sneakers", price: 2199, mrp: 4499, sizes: ["7", "8", "9", "10"], images: ["/images/shoe11.jpg"], isFeatured: false },
  { _id: "12", name: "New Balance 530 Metallic Grey", brand: "New Balance", mainCategory: "shoes", subCategory: "Running", price: 1999, mrp: 3999, sizes: ["7", "8", "9", "10", "11"], images: ["/images/shoe12.jpg"], isFeatured: true },
  { _id: "13", name: "New Balance 530 White Silver", brand: "New Balance", mainCategory: "shoes", subCategory: "Running", price: 1999, mrp: 3999, sizes: ["7", "8", "9", "10"], images: ["/images/shoe13.jpg"], isFeatured: false },
  { _id: "14", name: "Nike Low Custom Edition White Red", brand: "Nike", mainCategory: "shoes", subCategory: "Sneakers", price: 2299, mrp: 4599, sizes: ["8", "9", "10"], images: ["/images/shoe14.jpg"], isFeatured: false },
  { _id: "15", name: "Nike Air Jordan Low Orange Edition", brand: "Nike", mainCategory: "shoes", subCategory: "Sneakers", price: 2499, mrp: 4999, sizes: ["7", "8", "9", "10"], images: ["/images/shoe15.jpg"], isFeatured: false },

  // --- APPAREL / CLOTHING ---
  { _id: "101", name: "Light Blue Relaxed Denim Jeans", brand: "AeroX", mainCategory: "clothing", subCategory: "Pants", price: 1499, mrp: 2999, sizes: ["30", "32", "34"], images: ["/images/p1.jpeg"], isFeatured: false },
  { _id: "102", name: "Classic Charcoal Black Straight Jeans", brand: "AeroX", mainCategory: "clothing", subCategory: "Pants", price: 1599, mrp: 3199, sizes: ["30", "32", "34", "36"], images: ["/images/p2.jpeg"], isFeatured: true },
  { _id: "103", name: "Formal Tailored Grey Trousers", brand: "AeroX", mainCategory: "clothing", subCategory: "Pants", price: 1299, mrp: 2599, sizes: ["30", "32", "34"], images: ["/images/p3.jpeg"], isFeatured: false },
  { _id: "104", name: "Vintage Brown Harrington Jacket", brand: "AeroX", mainCategory: "clothing", subCategory: "Jackets", price: 2499, mrp: 4999, sizes: ["M", "L", "XL"], images: ["/images/s1.jpeg"], isFeatured: true },
  { _id: "105", name: "Casual Soft Cotton Sky Blue Shirt", brand: "AeroX", mainCategory: "clothing", subCategory: "Shirts", price: 999, mrp: 1999, sizes: ["S", "M", "L", "XL"], images: ["/images/s2.jpg"], isFeatured: true },
  { _id: "106", name: "Classic Layered Denim Over-Shirt", brand: "AeroX", mainCategory: "clothing", subCategory: "Shirts", price: 1199, mrp: 2399, sizes: ["M", "L", "XL"], images: ["/images/s3.jpg"], isFeatured: false }
];

function App() {
  // False initially (shows Hero Cover + Brand Story); True after EXPLORE COLLECTION click (hides Cover completely)
  const [showCollection, setShowCollection] = useState(false);

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  // Selected Product Detail View States
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailImageIdx, setDetailImageIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [detailSize, setDetailSize] = useState('');
  const [detailQty, setDetailQty] = useState(1);
  const [noReturnOptIn, setNoReturnOptIn] = useState(false);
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

  // Top Header Modals
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', phone: '', password: '' });

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  const [trackPhone, setTrackPhone] = useState('');
  const [trackedOrders, setTrackedOrders] = useState(null);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  // Cookie Consent States
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const [showCookieSettings, setShowCookieSettings] = useState(false);
  const [cookiePrefs, setCookiePrefs] = useState({
    necessary: true,
    analytics: true,
    marketing: false
  });

  // Cart and Selection States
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

  useEffect(() => {
    setProducts(defaultCatalog);
    setFilteredProducts(defaultCatalog.filter(p => p.isFeatured === true));
    setLoading(false);

    const savedConsent = localStorage.getItem('aerox_cookie_consent');
    if (!savedConsent) {
      setShowCookieBanner(true);
    }
  }, []);

  // Switch straight to Catalog View (hides hero cover completely)
  const handleExploreCollection = () => {
    setShowCollection(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open Product Detail Page
  const openProductDetail = (product) => {
    setSelectedProduct(product);
    setDetailImageIdx(0);
    setSelectedColorIdx(0);
    setDetailSize(selectedSizes[product._id] || (product.sizes && product.sizes[0]) || '');
    setDetailQty(1);
    setNoReturnOptIn(false);
    setDetailPincode('');
    setDetailPincodeStatus('');
    setOpenAccordion({ styleNote: false, productDetails: false, materials: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Check Pincode inside Product Detail Page
  const handleDetailPincodeCheck = (e) => {
    e.preventDefault();
    if (detailPincode.trim().length !== 6) {
      setDetailPincodeStatus('⚠️ Please enter a valid 6-digit Indian pincode.');
      return;
    }
    setDetailPincodeStatus(`✅ Delivery available to ${detailPincode} within 2-4 business days (Free Shipping).`);
  };

  // Add to Cart from Product Detail Page
  const handleDetailAddToCart = () => {
    if (!detailSize) {
      alert('Please select an India size first!');
      return;
    }
    const finalUnitPrice = noReturnOptIn ? Math.round(selectedProduct.price * 0.95) : selectedProduct.price;
    const itemLabel = noReturnOptIn ? `${selectedProduct.name} (No-Return 5% Off)` : selectedProduct.name;

    const existingIdx = cart.findIndex(
      item => item._id === selectedProduct._id && item.selectedSize === detailSize && item.price === finalUnitPrice
    );

    if (existingIdx > -1) {
      const updated = [...cart];
      updated[existingIdx].qty += detailQty;
      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          ...selectedProduct,
          name: itemLabel,
          price: finalUnitPrice,
          selectedSize: detailSize,
          qty: detailQty
        }
      ]);
    }
    setIsCartOpen(true);
  };

  // Same Day Delivery Handlers
  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (deliveryPincode.trim().length !== 6) {
      setDeliveryMessage('⚠️ Please enter a valid 6-digit pincode.');
      return;
    }
    setDeliveryMessage(`✅ Same-day delivery is available at AEROX Flagship Store for ${deliveryPincode}!`);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setDeliveryMessage('Location detection is not supported by your browser.');
      return;
    }
    setDeliveryMessage('📍 Detecting your nearest store...');
    navigator.geolocation.getCurrentPosition(
      () => {
        setDeliveryPincode('395007');
        setDeliveryMessage('✅ Nearest AEROX Store located! Same-day delivery available.');
      },
      () => {
        setDeliveryMessage('⚠️ Unable to access GPS. Please enter your pincode manually.');
      }
    );
  };

  // Cookie Handlers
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
    axios.get('http://localhost:8000/api/orders')
      .then((res) => {
        setAdminOrders(res.data);
        setLoadingOrders(false);
      })
      .catch((err) => {
        console.error("Error fetching orders:", err);
        setLoadingOrders(false);
      });
  };

  const handleSwitchView = (mode) => {
    setSelectedProduct(null);
    if (mode === 'store') {
      setShowCollection(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setViewMode(mode);
    if (mode === 'admin') {
      fetchOrders();
    }
  };

  // Category + Search + Sort Filter Logic
  const applyFilters = (category, query, sortType = sortBy) => {
    let result = [...products];

    if (category === 'all') {
      result = result.filter(p => p.isFeatured === true);
    } else {
      result = result.filter(p => p.mainCategory?.toLowerCase() === category.toLowerCase());
    }

    if (query.trim() !== '') {
      result = result.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.brand.toLowerCase().includes(query.toLowerCase()) ||
        p.subCategory.toLowerCase().includes(query.toLowerCase())
      );
    }

    if (sortType === 'priceLowHigh') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortType === 'priceHighLow') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortType === 'newest') {
      result.reverse();
    } else if (sortType === 'popular') {
      result.sort((a, b) => (b.isFeatured === a.isFeatured ? 0 : b.isFeatured ? 1 : -1));
    }

    setFilteredProducts(result);
  };

  const handleCategoryChange = (category) => {
    setSelectedProduct(null);
    setShowCollection(true);
    setSelectedCategory(category);
    applyFilters(category, searchQuery, sortBy);
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSelectedProduct(null);
    if (query.trim() !== '') {
      setShowCollection(true);
    }
    setSearchQuery(query);
    applyFilters(selectedCategory, query, sortBy);
  };

  const handleSortChange = (e) => {
    const selectedSort = e.target.value;
    setSortBy(selectedSort);
    applyFilters(selectedCategory, searchQuery, selectedSort);
  };

  // Wishlist Toggle
  const toggleWishlist = (product) => {
    const exists = wishlist.some(item => item._id === product._id);
    if (exists) {
      setWishlist(wishlist.filter(item => item._id !== product._id));
    } else {
      setWishlist([...wishlist, product]);
    }
  };

  // Auth Handlers
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const userObj = {
      name: authMode === 'signup' ? authForm.name : authForm.email.split('@')[0],
      email: authForm.email,
      phone: authForm.phone || 'Not added'
    };
    setCurrentUser(userObj);
    setFormData(prev => ({ ...prev, fullName: userObj.name, phone: authForm.phone || prev.phone }));
    setIsAuthModalOpen(false);
    setAuthForm({ name: '', email: '', phone: '', password: '' });
  };

  // Track Order Handler
  const handleTrackOrder = (e) => {
    e.preventDefault();
    axios.get('http://localhost:8000/api/orders')
      .then((res) => {
        const matches = res.data.filter(o => o.phone === trackPhone.trim());
        setTrackedOrders(matches);
      })
      .catch(() => {
        setTrackedOrders([]);
      });
  };

  const handleSelectSize = (productId, size) => {
    setSelectedSizes(prev => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (product) => {
    const chosenSize = selectedSizes[product._id];
    if (!chosenSize) {
      alert(`Please select a size for ${product.name} first!`);
      return;
    }

    const cartItemIndex = cart.findIndex(item => item._id === product._id && item.selectedSize === chosenSize);

    if (cartItemIndex > -1) {
      const updatedCart = [...cart];
      updatedCart[cartItemIndex].qty += 1;
      setCart(updatedCart);
    } else {
      setCart([...cart, { ...product, selectedSize: chosenSize, qty: 1 }]);
    }

    setIsCartOpen(true);
  };

  const updateQuantity = (index, delta) => {
    const updatedCart = [...cart];
    updatedCart[index].qty += delta;
    if (updatedCart[index].qty <= 0) {
      updatedCart.splice(index, 1);
    }
    setCart(updatedCart);
  };

  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const saveOrderToDatabase = (paymentStatus) => {
    const orderPayload = {
      customerName: formData.fullName,
      phone: formData.phone,
      address: formData.address,
      paymentMethod: paymentStatus,
      totalAmount: totalAmount,
      items: cart
    };

    axios.post('http://localhost:8000/api/orders', orderPayload)
      .then(() => {
        setPlacedCustomerName(formData.fullName);
        setShowQrModal(false);
        setIsCheckoutOpen(false);
        setCart([]);
        setOrderPlaced(true);
      })
      .catch((err) => {
        console.error("Order save error:", err);
        alert("Failed to save the order. Please try again.");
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
    setFormData({ fullName: currentUser ? currentUser.name : '', phone: '', address: '', paymentMethod: 'COD' });
  };

  const colorVariants = [
    { name: "Original Edition", swatch: "#e5e0d8", filter: "none" },
    { name: "Midnight Black", swatch: "#18181b", filter: "grayscale(90%) brightness(0.72) contrast(1.2)" },
    { name: "Classic Navy", swatch: "#1e3a5f", filter: "hue-rotate(185deg) saturate(1.25) brightness(0.88)" },
    { name: "Sandstone Cream", swatch: "#c8b69e", filter: "sepia(38%) brightness(1.04) contrast(0.96)" }
  ];

  const allShoeSizes = ["6", "6.5", "7", "8", "9", "10", "11", "12"];
  const allClothSizes = ["S", "M", "L", "XL", "30", "32", "34", "36"];

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", backgroundColor: '#0f0f11', color: '#fff', minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      
      {/* Top Utility Bar */}
      <div className="top-utility-bar">
        <button 
          className="top-utility-btn"
          onClick={() => { setAuthMode('login'); setIsAuthModalOpen(true); }}>
          <span>↪️</span> {currentUser ? `Hi, ${currentUser.name}` : 'Login / Signup'}
        </button>

        <button 
          className="top-utility-btn"
          onClick={() => currentUser ? setIsAccountModalOpen(true) : setIsAuthModalOpen(true)}>
          <span>👤</span> My Account
        </button>

        <button 
          className="top-utility-btn"
          onClick={() => { setTrackedOrders(null); setIsTrackModalOpen(true); }}>
          <span>🚚</span> Track Order
        </button>

        <button 
          className="top-utility-btn"
          onClick={() => setIsHelpModalOpen(true)}>
          <span>❓</span> Help
        </button>
      </div>

      {/* Main Navbar */}
      <nav className="main-navbar">
        
        {/* Brand Logo */}
        <h1 
          className="nav-brand"
          onClick={() => handleSwitchView('store')}>
          AEROX <span className="nav-brand-sub">| MEN'S LUXURY</span>
        </h1>

        {/* Search Bar + Mic */}
        {viewMode === 'store' && (
          <div className="nav-search">
            <span style={{ color: '#8e8e93', marginRight: '10px', fontSize: '16px' }}>🔍</span>
            <input 
              type="text"
              placeholder="Search for Products"
              value={searchQuery}
              onChange={handleSearchChange}
              style={{ backgroundColor: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '14px', width: '100%', minWidth: 0 }}
            />
            {searchQuery && (
              <button 
                onClick={() => { setSearchQuery(''); applyFilters(selectedCategory, '', sortBy); }} 
                style={{ background: 'none', border: 'none', color: '#8e8e93', cursor: 'pointer', marginRight: '6px' }}>
                ✕
              </button>
            )}
            <span 
              onClick={() => alert('Voice search feature coming soon!')} 
              title="Voice Search"
              style={{ color: '#a1a1aa', cursor: 'pointer', fontSize: '16px', flexShrink: 0 }}>
              🎙️
            </span>
          </div>
        )}

        {/* Right Side Icons */}
        <div className="nav-actions">
          
          {viewMode === 'store' && (
            <>
              <button 
                className="nav-icon-btn"
                onClick={() => { setDeliveryMessage(''); setIsSameDayOpen(true); }}
                title="Same Day Delivery / Find Store"
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l2-5h14l2 5" />
                  <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
                  <path d="M5 12v8h14v-8" />
                  <path d="M10 20v-5h4v5" />
                  <line x1="3" y1="20" x2="21" y2="20" />
                </svg>
              </button>

              <button 
                className="nav-icon-btn"
                onClick={() => alert('🔔 No new notifications right now!')}
                title="Notifications"
                style={{ background: 'none', border: 'none', color: '#fff', fontSize: '20px', cursor: 'pointer', position: 'relative' }}>
                🔔
              </button>

              <button 
                className="nav-icon-btn"
                onClick={() => setIsWishlistOpen(true)}
                title="Wishlist"
                style={{ background: 'none', border: 'none', color: '#fff', fontSize: '20px', cursor: 'pointer', position: 'relative' }}>
                <HeartIcon />
                {wishlist.length > 0 && (
                  <span style={{ position: 'absolute', top: '-5px', right: '-8px', backgroundColor: '#ef4444', color: '#fff', fontSize: '10px', fontWeight: 'bold', borderRadius: '50%', padding: '2px 5px' }}>
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button 
                className="nav-icon-btn"
                onClick={() => setIsCartOpen(true)}
                title="Shopping Bag"
                style={{ background: 'none', border: 'none', color: '#fff', fontSize: '20px', cursor: 'pointer', position: 'relative' }}>
                🛍️
                {cart.length > 0 && (
                  <span style={{ position: 'absolute', top: '-5px', right: '-8px', backgroundColor: '#fff', color: '#000', fontSize: '10px', fontWeight: 'bold', borderRadius: '50%', padding: '2px 5px' }}>
                    {cart.reduce((total, item) => total + item.qty, 0)}
                  </span>
                )}
              </button>
            </>
          )}

          <button 
            className="nav-admin-btn"
            onClick={() => handleSwitchView(viewMode === 'store' ? 'admin' : 'store')}
            style={{ backgroundColor: viewMode === 'admin' ? '#fff' : '#27272a', border: '1px solid #3f3f46', color: viewMode === 'admin' ? '#000' : '#fff' }}>
            <span className="nav-admin-label-full">{viewMode === 'store' ? '⚡ Admin Panel' : '🛍️ Back to Store'}</span>
            <span className="nav-admin-label-short">{viewMode === 'store' ? '⚡ Admin' : '🛍️ Store'}</span>
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT AREA */}
      <div style={{ flex: 1, paddingBottom: !selectedProduct && showCollection ? '70px' : '0px' }}>
        {viewMode === 'store' ? (
          selectedProduct ? (() => {
            const baseImg = selectedProduct.images && selectedProduct.images[0]
              ? process.env.PUBLIC_URL + selectedProduct.images[0]
              : "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600";

            const activeColor = colorVariants[selectedColorIdx] || colorVariants[0];

            // Center Column Scrollable Stack (4 vertical photos like MR PORTER video; 3rd photo fits cleanly at bottom)
            const centerStackViews = [
              {
                src: selectedProduct.images?.[1] ? process.env.PUBLIC_URL + selectedProduct.images[1] : baseImg,
                transform: 'perspective(950px) rotateY(-12deg) rotateX(3deg) scale(1.04)',
                objectFit: 'cover',
                objectPosition: 'center center',
                height: '470px',
                alignItems: 'center'
              },
              {
                src: selectedProduct.images?.[2] ? process.env.PUBLIC_URL + selectedProduct.images[2] : baseImg,
                transform: 'rotate(-8deg) scale(1.12)',
                objectFit: 'cover',
                objectPosition: 'center center',
                height: '450px',
                alignItems: 'center'
              },
              {
                // 3rd Photo: Clean full-fit angle sitting neatly at the bottom
                src: selectedProduct.images?.[3] ? process.env.PUBLIC_URL + selectedProduct.images[3] : baseImg,
                transform: 'scaleX(-1)',
                objectFit: 'contain',
                objectPosition: 'center bottom',
                height: '450px',
                alignItems: 'flex-end'
              },
              {
                src: selectedProduct.images?.[4] ? process.env.PUBLIC_URL + selectedProduct.images[4] : baseImg,
                transform: 'scale(1.25) translateY(-3%)',
                objectFit: 'cover',
                objectPosition: 'center center',
                height: '460px',
                alignItems: 'center'
              }
            ];

            return (
              /* --- EDITORIAL 3-COLUMN LUXURY PRODUCT DETAIL VIEW (NO GAP BEFORE FOOTER) --- */
              <div style={{ backgroundColor: '#0f0f11', color: '#f4f4f5', position: 'relative' }}>
                <div className="pdp-container">
                  
                  {/* Breadcrumb / Back Button */}
                  <button
                    onClick={() => setSelectedProduct(null)}
                    style={{ background: 'none', border: 'none', color: '#a1a1aa', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', padding: 0 }}>
                    ← Back to {selectedProduct.mainCategory === 'shoes' ? 'Footwear' : 'Apparel'} Collection
                  </button>

                  <div className="pdp-grid">
                    
                    {/* COLUMN 1 (LEFT STICKY): Primary Main Showcase Photo */}
                    <div className="pdp-left-sticky">
                      <div className="pdp-main-img-box">
                        <img
                          src={baseImg}
                          alt={selectedProduct.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                            filter: activeColor.filter,
                            transition: 'filter 0.35s ease'
                          }}
                        />

                        <button
                          onClick={() => toggleWishlist(selectedProduct)}
                          title="Save to Wishlist"
                          style={{ position: 'absolute', top: '16px', right: '16px', backgroundColor: 'rgba(24,24,27,0.85)', border: '1px solid #3f3f46', borderRadius: '50%', width: '40px', height: '40px', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <HeartIcon filled={wishlist.some(item => item._id === selectedProduct._id)} />
                        </button>
                      </div>
                    </div>

                    {/* COLUMN 2 (CENTER SCROLLABLE STACK): 4 Vertical Photos (No Thumbnail Strip) */}
                    <div className="pdp-gallery-stack">
                      {centerStackViews.map((view, idx) => (
                        <div
                          className="pdp-gallery-card"
                          key={idx}
                          style={{
                            height: view.height,
                            alignItems: view.alignItems
                          }}>
                          <img
                            src={view.src}
                            alt={`${selectedProduct.name} angle ${idx + 2}`}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: view.objectFit,
                              objectPosition: view.objectPosition,
                              transform: view.transform,
                              filter: activeColor.filter,
                              transition: 'filter 0.35s ease',
                              display: 'block'
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    {/* COLUMN 3 (RIGHT STICKY): Product Details, Color Swatches, India Size & Add to Cart */}
                    <div className="pdp-info-sticky">
                      <p style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#71717a', letterSpacing: '0.5px' }}>
                        Item No. AEROX-IN00{selectedProduct._id}
                      </p>

                      <h2 style={{ margin: '0 0 12px 0', fontSize: '24px', fontWeight: '700', color: '#ffffff' }}>
                        {selectedProduct.brand} — {selectedProduct.name}
                      </h2>

                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '26px', fontWeight: '700', color: '#ffffff' }}>
                          MRP ₹{(noReturnOptIn ? Math.round(selectedProduct.price * 0.95) : selectedProduct.price).toLocaleString('en-IN')}
                        </span>
                        {selectedProduct.mrp && (
                          <span style={{ fontSize: '16px', color: '#71717a', textDecoration: 'line-through' }}>
                            ₹{selectedProduct.mrp.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      <p style={{ margin: '0 0 14px 0', fontSize: '11px', color: '#a1a1aa' }}>
                        Inclusive of all taxes
                      </p>

                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#d4d4d8', marginBottom: '12px', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={noReturnOptIn}
                          onChange={(e) => setNoReturnOptIn(e.target.checked)}
                          style={{ accentColor: '#ffffff', width: '15px', height: '15px', cursor: 'pointer' }}
                        />
                        <span>
                          Opt-in for NO RETURN &amp; get additional 5% off. Use Code: <strong style={{ color: '#fff' }}>NORETURN</strong>{' '}
                          <span
                            onClick={(e) => { e.preventDefault(); alert('NORETURN Offer: Get an instant 5% extra discount when you opt out of return/exchange on this item.'); }}
                            style={{ color: '#60a5fa', textDecoration: 'underline', cursor: 'pointer' }}>
                            T&amp;C Apply
                          </span>
                        </span>
                      </label>

                      <p style={{ margin: '0 0 18px 0', fontSize: '13px', fontWeight: '700', color: '#f87171' }}>
                        Rarely Discounted
                      </p>

                      {/* Color Swatch Selector */}
                      <div style={{ marginBottom: '22px' }}>
                        <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#d4d4d8' }}>
                          Color: <strong style={{ color: '#ffffff' }}>{activeColor.name}</strong>
                        </p>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          {colorVariants.map((variant, idx) => {
                            const isCurrent = selectedColorIdx === idx;
                            return (
                              <button
                                key={variant.name}
                                type="button"
                                title={variant.name}
                                onClick={() => setSelectedColorIdx(idx)}
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  padding: '2px',
                                  backgroundColor: '#18181b',
                                  border: isCurrent ? '2px solid #ffffff' : '1px solid #3f3f46',
                                  cursor: 'pointer'
                                }}>
                                <span style={{
                                  display: 'block',
                                  width: '100%',
                                  height: '100%',
                                  backgroundColor: variant.swatch
                                }}></span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* India Size + Size Chart */}
                      <div style={{ marginBottom: '22px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '12px' }}>
                          <span style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>India Size</span>
                          <button
                            type="button"
                            onClick={() => setIsSizeChartOpen(true)}
                            style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', color: '#a1a1aa', textDecoration: 'underline', cursor: 'pointer' }}>
                            Size Chart
                          </button>
                        </div>

                        <div className="pdp-size-grid">
                          {(selectedProduct.mainCategory === 'shoes' ? allShoeSizes : allClothSizes)
                            .filter(sz => selectedProduct.mainCategory === 'shoes' || selectedProduct.sizes.includes(sz) || ["S", "M", "L", "XL"].includes(sz))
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
                                    border: isSelected ? '2px solid #ffffff' : '1px solid #3f3f46',
                                    backgroundColor: !isAvailable ? '#18181b' : isSelected ? '#ffffff' : '#27272a',
                                    color: !isAvailable ? '#52525b' : isSelected ? '#000000' : '#f4f4f5',
                                    fontSize: '13px',
                                    fontWeight: isSelected ? '700' : '500',
                                    cursor: isAvailable ? 'pointer' : 'not-allowed',
                                    position: 'relative',
                                    overflow: 'hidden'
                                  }}>
                                  {size}
                                  {!isAvailable && (
                                    <span style={{
                                      position: 'absolute',
                                      top: '50%',
                                      left: '-10%',
                                      width: '120%',
                                      height: '1px',
                                      backgroundColor: '#52525b',
                                      transform: 'rotate(28deg)'
                                    }}></span>
                                  )}
                                </button>
                              );
                            })}
                        </div>
                      </div>

                      {/* Quantity Selector */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '18px', marginBottom: '22px' }}>
                        <span style={{ fontSize: '14px', color: '#d4d4d8' }}>Quantity:</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <button
                            type="button"
                            onClick={() => setDetailQty(prev => (prev > 1 ? prev - 1 : 1))}
                            style={{ background: 'none', border: 'none', fontSize: '20px', color: '#a1a1aa', cursor: 'pointer', padding: '0 6px' }}>
                            −
                          </button>
                          <div style={{ width: '36px', height: '36px', border: '1px solid #3f3f46', backgroundColor: '#18181b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>
                            {detailQty}
                          </div>
                          <button
                            type="button"
                            onClick={() => setDetailQty(prev => prev + 1)}
                            style={{ background: 'none', border: 'none', fontSize: '20px', color: '#a1a1aa', cursor: 'pointer', padding: '0 6px' }}>
                            +
                          </button>
                        </div>
                      </div>

                      {/* White Contrast ADD TO CART Button */}
                      <button
                        type="button"
                        className="pdp-add-btn"
                        onClick={handleDetailAddToCart}>
                        ADD TO CART
                      </button>

                      {/* FREE shipping on all orders */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4ade80', fontSize: '13px', fontWeight: '500', marginBottom: '22px' }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="1" y="3" width="15" height="13"></rect>
                          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                          <circle cx="5.5" cy="18.5" r="2.5"></circle>
                          <circle cx="18.5" cy="18.5" r="2.5"></circle>
                        </svg>
                        <span>FREE shipping on all orders</span>
                      </div>

                      {/* Check pincode for delivery */}
                      <div style={{ marginBottom: '22px' }}>
                        <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#d4d4d8' }}>Check pincode for delivery</p>
                        <form className="pdp-pincode-form" onSubmit={handleDetailPincodeCheck}>
                          <input
                            type="text"
                            maxLength="6"
                            placeholder="Enter Pincode"
                            value={detailPincode}
                            onChange={(e) => setDetailPincode(e.target.value.replace(/\D/g, ''))}
                            style={{ flex: 1, border: 'none', outline: 'none', fontSize: '13px', color: '#ffffff', backgroundColor: 'transparent' }}
                          />
                          <button
                            type="submit"
                            style={{ background: 'none', border: 'none', fontSize: '12px', fontWeight: '700', color: '#ffffff', cursor: 'pointer', letterSpacing: '0.5px' }}>
                            CHECK
                          </button>
                        </form>
                        {detailPincodeStatus && (
                          <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#4ade80' }}>{detailPincodeStatus}</p>
                        )}
                      </div>

                      {/* 15-day easy returns & Secure payment guaranteed */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '30px', fontSize: '13px', color: '#d4d4d8' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '16px' }}>↺</span>
                          <span>15-day easy returns and exchanges</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '16px' }}>🔒</span>
                          <span>Secure payment guaranteed</span>
                        </div>
                      </div>

                      {/* Expandable Accordions */}
                      <div style={{ borderTop: '1px solid #27272a', paddingTop: '14px' }}>
                        <div style={{ marginBottom: '14px' }}>
                          <button
                            type="button"
                            onClick={() => setOpenAccordion(prev => ({ ...prev, styleNote: !prev.styleNote }))}
                            style={{ background: 'none', border: 'none', padding: 0, fontSize: '15px', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500' }}>
                            <span>Style Note</span>
                            <span style={{ fontSize: '12px' }}>{openAccordion.styleNote ? '⌃' : '⌄'}</span>
                          </button>
                          {openAccordion.styleNote && (
                            <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#a1a1aa', lineHeight: '1.6' }}>
                              Crafted for modern Indian luxury menswear, the {selectedProduct.name} pairs effortlessly with tailored trousers, relaxed denim, or smart-casual evening wear.
                            </p>
                          )}
                        </div>

                        <div className="pdp-accordions-row">
                          <div>
                            <button
                              type="button"
                              onClick={() => setOpenAccordion(prev => ({ ...prev, productDetails: !prev.productDetails }))}
                              style={{ background: 'none', border: 'none', padding: 0, fontSize: '15px', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500' }}>
                              <span>Product Details</span>
                              <span style={{ fontSize: '12px' }}>{openAccordion.productDetails ? '⌃' : '⌄'}</span>
                            </button>
                            {openAccordion.productDetails && (
                              <ul style={{ margin: '8px 0 0 0', paddingLeft: '18px', fontSize: '13px', color: '#a1a1aa', lineHeight: '1.6' }}>
                                <li>Brand: {selectedProduct.brand}</li>
                                <li>Category: {selectedProduct.subCategory}</li>
                                <li>Country of Origin: India</li>
                              </ul>
                            )}
                          </div>

                          <div>
                            <button
                              type="button"
                              onClick={() => setOpenAccordion(prev => ({ ...prev, materials: !prev.materials }))}
                              style={{ background: 'none', border: 'none', padding: 0, fontSize: '15px', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500' }}>
                              <span>Materials</span>
                              <span style={{ fontSize: '12px' }}>{openAccordion.materials ? '⌃' : '⌄'}</span>
                            </button>
                            {openAccordion.materials && (
                              <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#a1a1aa', lineHeight: '1.6' }}>
                                {selectedProduct.mainCategory === 'shoes'
                                  ? 'Premium breathable upper, cushioned memory-foam insole, and anti-slip rubber outsole.'
                                  : '100% high-grade combed cotton & luxury woven fabric with reinforced stitching.'}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>


                {/* --- RECOMMENDED PRODUCTS SECTION (DIRECTLY BELOW PRODUCT DETAIL, FLUSH WITH TRUST STRIP) --- */}
                {(() => {
                  const sameSubCat = products.filter(
                    p => p._id !== selectedProduct._id && p.subCategory === selectedProduct.subCategory
                  );
                  const sameMainCat = products.filter(
                    p => p._id !== selectedProduct._id && p.subCategory !== selectedProduct.subCategory && p.mainCategory === selectedProduct.mainCategory
                  );
                  const otherCat = products.filter(
                    p => p._id !== selectedProduct._id && p.mainCategory !== selectedProduct.mainCategory
                  );
                  const recommendedList = [...sameSubCat, ...sameMainCat, ...otherCat].slice(0, 4);

                  return (
                    <div className="pdp-recommended-section">
                      <div style={{ maxWidth: '1380px', margin: '0 auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                          <div>
                            <span style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2.5px', color: '#d4af37', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                              CURATED FOR YOU
                            </span>
                            <h3 style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontSize: '24px', fontWeight: '700', color: '#ffffff', margin: 0 }}>
                              Recommended Products
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const cat = selectedProduct.mainCategory || 'all';
                              setSelectedProduct(null);
                              setShowCollection(true);
                              setSelectedCategory(cat);
                              applyFilters(cat, searchQuery, sortBy);
                            }}
                            style={{ background: 'none', border: 'none', color: '#a1a1aa', fontSize: '13px', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}>
                            View All Collection →
                          </button>
                        </div>

                        <div className="pdp-recommended-grid">
                          {recommendedList.map((rec) => {
                            const recImg = rec.images && rec.images[0]
                              ? process.env.PUBLIC_URL + rec.images[0]
                              : "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600";
                            const isRecWishlisted = wishlist.some(w => w._id === rec._id);

                            return (
                              <div
                                key={rec._id}
                                onClick={() => openProductDetail(rec)}
                                style={{
                                  backgroundColor: '#18181b',
                                  border: '1px solid #27272a',
                                  borderRadius: '8px',
                                  overflow: 'hidden',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'space-between'
                                }}>
                                <div className="pdp-rec-img-box">
                                  <img
                                    src={recImg}
                                    alt={rec.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                  />
                                  {rec.isFeatured && (
                                    <span style={{ position: 'absolute', top: '10px', left: '10px', backgroundColor: '#fff', color: '#000', padding: '3px 8px', fontSize: '10px', fontWeight: '700', borderRadius: '3px', textTransform: 'uppercase' }}>
                                      LIMITED
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); toggleWishlist(rec); }}
                                    title="Save to Wishlist"
                                    style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: 'rgba(0,0,0,0.65)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <HeartIcon filled={isRecWishlisted} />
                                  </button>
                                </div>

                                <div style={{ padding: '16px' }}>
                                  <p style={{ margin: '0 0 4px 0', fontSize: '11px', color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                                    {rec.brand} • {rec.subCategory}
                                  </p>
                                  <h4 style={{ margin: '0 0 10px 0', fontSize: '15px', fontWeight: '700', color: '#f4f4f5', lineHeight: '1.35' }}>
                                    {rec.name}
                                  </h4>
                                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                                    <span style={{ fontSize: '17px', fontWeight: '800', color: '#ffffff' }}>
                                      ₹{rec.price.toLocaleString('en-IN')}
                                    </span>
                                    {rec.mrp && (
                                      <span style={{ fontSize: '12px', color: '#71717a', textDecoration: 'line-through' }}>
                                        ₹{rec.mrp.toLocaleString('en-IN')}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* --- FULL-WIDTH 3-ICON TRUST STRIP (FLUSH ABOVE FOOTER WITH ZERO GAP) --- */}
                <div className="pdp-trust-strip">
                  <div className="pdp-trust-grid">
                    {/* 1. Free Shipping */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#e4e4e7" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 4h14v11H1z"></path>
                        <path d="M15 8h4l4 4v3h-8V8z"></path>
                        <circle cx="5.5" cy="17.5" r="2.2"></circle>
                        <circle cx="18.5" cy="17.5" r="2.2"></circle>
                        <line x1="0" y1="8" x2="4" y2="8"></line>
                        <line x1="0" y1="11" x2="3" y2="11"></line>
                      </svg>
                      <span style={{ fontSize: '13px', fontWeight: '500', color: '#f4f4f5', letterSpacing: '0.3px' }}>
                        Free Shipping
                      </span>
                    </div>

                    {/* 2. Free 15-Day Returns */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#e4e4e7" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                        <line x1="12" y1="22.08" x2="12" y2="12"></line>
                        <path d="M17 19c1.5 0 3-1 3-2.5S18.5 14 17 14h-2"></path>
                        <polyline points="17 12 15 14 17 16"></polyline>
                      </svg>
                      <span style={{ fontSize: '13px', fontWeight: '500', color: '#f4f4f5', letterSpacing: '0.3px' }}>
                        Free 15-Day Returns
                      </span>
                    </div>

                    {/* 3. Easy Payments */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#e4e4e7" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="4" width="14" height="10" rx="2"></rect>
                        <line x1="2" y1="8" x2="16" y2="8"></line>
                        <path d="M12 14v5a2 2 0 0 0 2 2h4a3 3 0 0 0 3-3v-5a2 2 0 0 0-2-2h-3"></path>
                      </svg>
                      <span style={{ fontSize: '13px', fontWeight: '500', color: '#f4f4f5', letterSpacing: '0.3px' }}>
                        Easy Payments
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom-Right Scroll-to-Top & Chat Icon */}
                <div className="floating-actions">
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    title="Scroll to top"
                    style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#18181b', color: '#ffffff', border: '1px solid #3f3f46', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
                    ⌃
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsHelpModalOpen(true)}
                    title="Chat Support (+91 73590 65568)"
                    style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#ffffff', color: '#000000', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="#000000">
                      <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })() : !showCollection ? (
            /* --- STEP 1: INITIAL COVER SCREEN (HERO BANNER + TRUST STRIP + BRAND STORY) --- */
            <>
              <header
                className="hero-header"
                style={{
                  backgroundImage: `linear-gradient(to right, rgba(12, 12, 15, 0.94) 36%, rgba(12, 12, 15, 0.55) 65%, rgba(12, 12, 15, 0.25) 100%), url("${process.env.PUBLIC_URL}/images/hero-men.jpg")`
                }}>
                <div className="hero-header-overlay"></div>
                <div className="hero-content">
                  <span style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: '700',
                    letterSpacing: '3.5px',
                    color: '#a1a1aa',
                    textTransform: 'uppercase',
                    marginBottom: '16px'
                  }}>
                    NEW COLLECTION
                  </span>

                  <h2 style={{
                    fontFamily: "'Georgia', 'Times New Roman', serif",
                    fontSize: 'clamp(44px, 6vw, 72px)',
                    fontWeight: '700',
                    lineHeight: '1.06',
                    color: '#ffffff',
                    margin: '0 0 20px 0',
                    letterSpacing: '-0.5px'
                  }}>
                    Exclusively<br />For Men
                  </h2>

                  <div style={{
                    width: '48px',
                    height: '2px',
                    backgroundColor: '#e4e4e7',
                    marginBottom: '20px'
                  }}></div>

                  <p style={{
                    color: '#d4d4d8',
                    fontSize: '15px',
                    maxWidth: '460px',
                    margin: '0 0 34px 0',
                    lineHeight: '1.65',
                    letterSpacing: '0.3px'
                  }}>
                    Premium footwear & tailored streetwear curated for the modern gentleman
                  </p>

                  <button
                    className="hero-cta-btn"
                    onClick={handleExploreCollection}
                    style={{
                      backgroundColor: '#ffffff',
                      color: '#09090b',
                      border: 'none',
                      padding: '15px 34px',
                      fontSize: '12px',
                      fontWeight: '800',
                      letterSpacing: '2px',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      borderRadius: '2px',
                      boxShadow: '0 6px 24px rgba(0,0,0,0.45)'
                    }}>
                    EXPLORE COLLECTION
                  </button>
                </div>
              </header>

              {/* TRUST FEATURES STRIP */}
              <div className="trust-strip">
                <div className="trust-strip-grid">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '6px', backgroundColor: '#1f1f23', border: '1px solid #2e2e34', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e4e4e7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="1" y="3" width="15" height="13"></rect>
                        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                        <circle cx="5.5" cy="18.5" r="2.5"></circle>
                        <circle cx="18.5" cy="18.5" r="2.5"></circle>
                      </svg>
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 3px 0', fontSize: '13px', fontWeight: '700', color: '#f4f4f5' }}>Free Shipping</h4>
                      <p style={{ margin: 0, fontSize: '12px', color: '#71717a' }}>On all prepaid & COD orders</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '6px', backgroundColor: '#1f1f23', border: '1px solid #2e2e34', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e4e4e7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 4 23 10 17 10"></polyline>
                        <polyline points="1 20 1 14 7 14"></polyline>
                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                      </svg>
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 3px 0', fontSize: '13px', fontWeight: '700', color: '#f4f4f5' }}>Easy Returns</h4>
                      <p style={{ margin: 0, fontSize: '12px', color: '#71717a' }}>15-day hassle-free exchange</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '6px', backgroundColor: '#1f1f23', border: '1px solid #2e2e34', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e4e4e7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                      </svg>
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 3px 0', fontSize: '13px', fontWeight: '700', color: '#f4f4f5' }}>Secure Payment</h4>
                      <p style={{ margin: 0, fontSize: '12px', color: '#71717a' }}>100% encrypted UPI & COD</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '6px', backgroundColor: '#1f1f23', border: '1px solid #2e2e34', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e4e4e7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                        <line x1="12" y1="22.08" x2="12" y2="12"></line>
                      </svg>
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 3px 0', fontSize: '13px', fontWeight: '700', color: '#f4f4f5' }}>Premium Quality</h4>
                      <p style={{ margin: 0, fontSize: '12px', color: '#71717a' }}>Curated for the modern man</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* --- EDITORIAL BRAND SHOWCASE (3 SECTIONS ADAPTED FOR AEROX) --- */}
              
              {/* Section A: Premium Men's Fashion & Footwear Store in India */}
              <section className="brand-story-section">
                <div style={{ maxWidth: '680px', margin: '0 auto' }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#18181b',
                    border: '1px solid #d4af37',
                    color: '#d4af37',
                    fontFamily: "'Georgia', 'Times New Roman', serif",
                    fontSize: '13px',
                    fontWeight: '700',
                    letterSpacing: '2.5px',
                    padding: '10px 14px',
                    marginBottom: '22px'
                  }}>
                    AEROX
                  </div>

                  <h2 style={{
                    fontFamily: "'Georgia', 'Times New Roman', serif",
                    fontSize: 'clamp(28px, 4vw, 38px)',
                    fontWeight: '700',
                    color: '#ffffff',
                    margin: '0 0 14px 0',
                    letterSpacing: '-0.3px'
                  }}>
                    Premium Men&apos;s Fashion &amp; Footwear Store in India
                  </h2>

                  <div style={{ width: '44px', height: '2px', backgroundColor: '#d4af37', margin: '0 auto 24px auto' }}></div>

                  <p style={{ fontSize: '14px', color: '#a1a1aa', lineHeight: '1.8', margin: '0 0 18px 0' }}>
                    AEROX is India&apos;s dedicated destination for men&apos;s luxury streetwear and footwear — built for the modern gentleman who values precision fit, everyday comfort, and bold style. From iconic sneakers and retro runners to tailored trousers, denim, and statement jackets, every piece is handpicked for the discerning man.
                  </p>

                  <p style={{ fontSize: '12px', color: '#71717a', margin: 0, letterSpacing: '0.3px' }}>
                    Based in Gujarat, India. Shipping pan-India with free delivery and easy 15-day size exchange on all orders.
                  </p>
                </div>
              </section>

              {/* Section B: Why Choose AEROX? */}
              <section className="why-section">
                <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
                  <div style={{ textAlign: 'center', marginBottom: '44px' }}>
                    <h2 style={{
                      fontFamily: "'Georgia', 'Times New Roman', serif",
                      fontSize: 'clamp(26px, 3.5vw, 34px)',
                      fontWeight: '700',
                      color: '#ffffff',
                      margin: '0 0 12px 0'
                    }}>
                      Why Choose AEROX?
                    </h2>
                    <div style={{ width: '40px', height: '2px', backgroundColor: '#d4af37', margin: '0 auto' }}></div>
                  </div>

                  <div className="why-grid">
                    {/* Card 1 */}
                    <div className="why-card">
                      <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: 'rgba(212, 175, 55, 0.12)', border: '1px solid rgba(212, 175, 55, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', color: '#d4af37' }}>
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                          <polyline points="22 4 12 14.01 9 11.01"></polyline>
                        </svg>
                      </div>
                      <h3 style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontSize: '18px', fontWeight: '700', color: '#f4f4f5', margin: '0 0 12px 0' }}>
                        Curated for the Indian Man
                      </h3>
                      <p style={{ fontSize: '13px', color: '#a1a1aa', lineHeight: '1.75', margin: 0 }}>
                        Every product is selected keeping the modern Indian gentleman in mind — accurate India footwear sizing, breathable fabrics, and versatile silhouettes built for India&apos;s climate and lifestyle.
                      </p>
                    </div>

                    {/* Card 2 */}
                    <div className="why-card">
                      <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: 'rgba(212, 175, 55, 0.12)', border: '1px solid rgba(212, 175, 55, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', color: '#d4af37' }}>
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                      </div>
                      <h3 style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontSize: '18px', fontWeight: '700', color: '#f4f4f5', margin: '0 0 12px 0' }}>
                        Premium Materials &amp; Craft
                      </h3>
                      <p style={{ fontSize: '13px', color: '#a1a1aa', lineHeight: '1.75', margin: 0 }}>
                        We curate only high-grade combed cotton, structured denim, and cushioned memory-foam sneakers. Our apparel and footwear are built to last and engineered for all-day comfort.
                      </p>
                    </div>

                    {/* Card 3 */}
                    <div className="why-card">
                      <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: 'rgba(212, 175, 55, 0.12)', border: '1px solid rgba(212, 175, 55, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', color: '#d4af37' }}>
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                          <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                          <line x1="12" y1="22.08" x2="12" y2="12"></line>
                        </svg>
                      </div>
                      <h3 style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontSize: '18px', fontWeight: '700', color: '#f4f4f5', margin: '0 0 12px 0' }}>
                        Head-to-Toe Wardrobe
                      </h3>
                      <p style={{ fontSize: '13px', color: '#a1a1aa', lineHeight: '1.75', margin: 0 }}>
                        Pair statement Nike, Lacoste, and New Balance kicks seamlessly with AEROX tailored trousers, relaxed denim, and layered overshirts — all in one curated store at direct value prices.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section C: Craftsmanship That Speaks Quality */}
              <section className="craft-section">
                <div className="craft-grid">
                  
                  {/* Left Story + CTA */}
                  <div>
                    <h2 style={{
                      fontFamily: "'Georgia', 'Times New Roman', serif",
                      fontSize: 'clamp(26px, 3.5vw, 34px)',
                      fontWeight: '700',
                      color: '#ffffff',
                      margin: '0 0 12px 0'
                    }}>
                      Craftsmanship That Speaks Quality
                    </h2>

                    <div style={{ width: '40px', height: '2px', backgroundColor: '#d4af37', marginBottom: '22px' }}></div>

                    <p style={{ fontSize: '13.5px', color: '#a1a1aa', lineHeight: '1.8', margin: '0 0 16px 0' }}>
                      At AEROX, we believe a man&apos;s rotation from sneakers to streetwear should reflect his standards. That&apos;s why every garment and pair of shoes in our catalog balances breathability, durability, and sharp aesthetics.
                    </p>

                    <p style={{ fontSize: '13.5px', color: '#a1a1aa', lineHeight: '1.8', margin: '0 0 28px 0' }}>
                      Whether you&apos;re stepping into an office meeting, a college fest, or a weekend getaway — our footwear and apparel adapt to every setting while keeping you effortlessly sharp.
                    </p>

                    <button
                      onClick={handleExploreCollection}
                      style={{
                        backgroundColor: '#ffffff',
                        color: '#09090b',
                        border: 'none',
                        padding: '14px 28px',
                        fontSize: '11.5px',
                        fontWeight: '800',
                        letterSpacing: '1.8px',
                        textTransform: 'uppercase',
                        cursor: 'pointer',
                        borderRadius: '2px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '10px'
                      }}>
                      <span>EXPLORE ALL COLLECTIONS</span>
                      <span>→</span>
                    </button>
                  </div>

                  {/* Right 2x2 Material & Spec Cards */}
                  <div className="spec-grid">
                    <div className="spec-card">
                      <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#f4f4f5', margin: '0 0 6px 0' }}>
                        100% Combed Cotton
                      </h4>
                      <p style={{ fontSize: '12px', color: '#71717a', margin: 0 }}>
                        For casual &amp; layered shirts
                      </p>
                    </div>

                    <div className="spec-card">
                      <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#f4f4f5', margin: '0 0 6px 0' }}>
                        Tailored Stretch Denim
                      </h4>
                      <p style={{ fontSize: '12px', color: '#71717a', margin: 0 }}>
                        For relaxed jeans &amp; trousers
                      </p>
                    </div>

                    <div className="spec-card">
                      <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#f4f4f5', margin: '0 0 6px 0' }}>
                        Cushioned Grip Soles
                      </h4>
                      <p style={{ fontSize: '12px', color: '#71717a', margin: 0 }}>
                        For sneakers &amp; daily runners
                      </p>
                    </div>

                    <div className="spec-card">
                      <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#f4f4f5', margin: '0 0 6px 0' }}>
                        Structured Outerwear
                      </h4>
                      <p style={{ fontSize: '12px', color: '#71717a', margin: 0 }}>
                        For Harrington &amp; street jackets
                      </p>
                    </div>
                  </div>

                </div>
              </section>
            </>
          ) : (
            /* --- STEP 2: FULL COLLECTION VIEW (HERO BANNER COMPLETELY HIDDEN) --- */
            <div className="collection-container">
              
              {/* Category Filter Buttons */}
              <div className="category-pills">
                {['all', 'shoes', 'clothing'].map((cat) => (
                  <button 
                    className="category-pill-btn"
                    key={cat}
                    onClick={() => handleCategoryChange(cat)}
                    style={{ 
                      border: selectedCategory === cat ? 'none' : '1px solid #3f3f46', 
                      backgroundColor: selectedCategory === cat ? '#fff' : '#18181b', 
                      color: selectedCategory === cat ? '#000' : '#fff'
                    }}>
                    {cat === 'all' ? 'All Items' : cat === 'shoes' ? 'Footwear 👟' : 'Apparel 👕'}
                  </button>
                ))}
              </div>

              {/* --- SORT BY & GRID VIEW BAR --- */}
              <div className="sort-toolbar">
                <span style={{ color: '#a1a1aa', fontSize: '13px' }}>
                  Showing <strong style={{ color: '#fff' }}>{filteredProducts.length}</strong> Products
                </span>

                <div className="sort-controls">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '14px', color: '#a1a1aa' }}>Sort by :</span>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', backgroundColor: '#1f1f23', border: '1px solid #3f3f46', borderRadius: '6px', padding: '0 12px' }}>
                      <select
                        value={sortBy}
                        onChange={handleSortChange}
                        style={{
                          appearance: 'none',
                          WebkitAppearance: 'none',
                          backgroundColor: 'transparent',
                          color: '#fff',
                          border: 'none',
                          padding: '9px 32px 9px 4px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          outline: 'none'
                        }}
                      >
                        <option value="popular" style={{ backgroundColor: '#18181b', color: '#fff' }}>Popular</option>
                        <option value="priceLowHigh" style={{ backgroundColor: '#18181b', color: '#fff' }}>Price: Low to High</option>
                        <option value="priceHighLow" style={{ backgroundColor: '#18181b', color: '#fff' }}>Price: High to Low</option>
                        <option value="newest" style={{ backgroundColor: '#18181b', color: '#fff' }}>Newest First</option>
                      </select>

                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e4e4e7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ pointerEvents: 'none', marginLeft: '-22px' }}>
                        <line x1="3" y1="6" x2="14" y2="6"></line>
                        <line x1="3" y1="12" x2="11" y2="12"></line>
                        <line x1="3" y1="18" x2="8" y2="18"></line>
                        <polyline points="15 15 18 18 21 15"></polyline>
                        <line x1="18" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </div>
                  </div>

                  <div className="grid-view-toggles">
                    <button
                      onClick={() => setGridCols(2)}
                      title="2-Column Wide View"
                      style={{ background: 'none', border: 'none', padding: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', opacity: gridCols === 2 ? 1 : 0.45 }}>
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="1.5">
                        <rect x="2" y="2" width="7" height="16"></rect>
                        <rect x="11" y="2" width="7" height="16"></rect>
                      </svg>
                    </button>

                    <button
                      onClick={() => setGridCols(3)}
                      title="Standard Grid View"
                      style={{ background: 'none', border: 'none', padding: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', opacity: gridCols === 3 ? 1 : 0.45 }}>
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="1.5">
                        <rect x="2" y="2" width="6.5" height="6.5"></rect>
                        <rect x="11.5" y="2" width="6.5" height="6.5"></rect>
                        <rect x="2" y="11.5" width="6.5" height="6.5"></rect>
                        <rect x="11.5" y="11.5" width="6.5" height="6.5"></rect>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {loading ? (
                <h3 style={{ textAlign: 'center', color: '#a1a1aa', marginTop: '40px' }}>Loading Men's Collection...</h3>
              ) : filteredProducts.length === 0 ? (
                <h3 style={{ textAlign: 'center', color: '#a1a1aa', marginTop: '40px' }}>No products found matching "{searchQuery}".</h3>
              ) : (
                <div className={`product-grid${gridCols === 2 ? ' wide' : ''}`}>
                  {filteredProducts.map((product) => {
                    const currentSelectedSize = selectedSizes[product._id];
                    const isWishlisted = wishlist.some(item => item._id === product._id);

                    return (
                      <div key={product._id} style={{ backgroundColor: '#18181b', borderRadius: '12px', overflow: 'hidden', border: '1px solid #27272a' }}>
                        <div 
                          className="product-card-img-box"
                          onClick={() => openProductDetail(product)}>
                          <img 
                            src={product.images && product.images[0] ? process.env.PUBLIC_URL + product.images[0] : "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"} 
                            alt={product.name} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} 
                          />
                          {product.isFeatured && (
                            <span style={{ position: 'absolute', top: '12px', left: '12px', backgroundColor: '#fff', color: '#000', padding: '4px 10px', fontSize: '11px', fontWeight: 'bold', borderRadius: '4px', textTransform: 'uppercase' }}>
                              LIMITED
                            </span>
                          )}

                          <button
                            onClick={(e) => { e.stopPropagation(); toggleWishlist(product); }}
                            style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: '34px', height: '34px', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <HeartIcon filled={isWishlisted} />
                          </button>
                        </div>
                        
                        <div className="product-card-body">
                          <p style={{ color: '#71717a', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 5px 0' }}>{product.brand} • {product.subCategory}</p>
                          <h3 
                            className="product-card-title"
                            onClick={() => openProductDetail(product)}>
                            {product.name}
                          </h3>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                            <span style={{ fontSize: '20px', fontWeight: '800', color: '#fff' }}>₹{product.price}</span>
                            {product.mrp && <span style={{ textDecoration: 'line-through', color: '#52525b', fontSize: '14px' }}>₹{product.mrp}</span>}
                          </div>

                          <div style={{ marginBottom: '18px' }}>
                            <span style={{ color: '#71717a', fontSize: '12px', display: 'block', marginBottom: '6px' }}>Select India Size:</span>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              {product.sizes && product.sizes.map((size) => {
                                const isSelected = currentSelectedSize === size;
                                return (
                                  <button
                                    key={size}
                                    onClick={() => handleSelectSize(product._id, size)}
                                    style={{
                                      border: isSelected ? '2px solid #fff' : '1px solid #3f3f46',
                                      backgroundColor: isSelected ? '#fff' : '#27272a',
                                      color: isSelected ? '#000' : '#a1a1aa',
                                      padding: '4px 10px',
                                      borderRadius: '4px',
                                      fontSize: '12px',
                                      fontWeight: 'bold',
                                      cursor: 'pointer'
                                    }}>
                                    {size}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <button 
                            onClick={() => handleAddToCart(product)}
                            style={{ backgroundColor: '#fff', color: '#000', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', width: '100%', fontWeight: '700', fontSize: '14px' }}>
                            ADD TO CART
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )
        ) : (
          <div className="admin-container">
            <div className="admin-header">
              <h2 style={{ fontSize: 'clamp(22px, 4vw, 28px)', fontWeight: '800', margin: 0 }}>📦 Customer Orders Dashboard</h2>
              <button onClick={fetchOrders} style={{ backgroundColor: '#27272a', border: '1px solid #3f3f46', color: '#fff', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>
                🔄 Refresh Orders
              </button>
            </div>

            {loadingOrders ? (
              <p style={{ color: '#a1a1aa' }}>Loading orders from database...</p>
            ) : adminOrders.length === 0 ? (
              <p style={{ color: '#a1a1aa' }}>No orders found yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {adminOrders.map((ord) => (
                  <div key={ord._id} style={{ backgroundColor: '#18181b', borderRadius: '10px', padding: '20px', border: '1px solid #27272a' }}>
                    <div className="admin-order-header">
                      <div>
                        <h3 style={{ margin: '0 0 5px 0', fontSize: '18px', color: '#4ade80' }}>👤 {ord.customerName}</h3>
                        <p style={{ margin: 0, color: '#a1a1aa', fontSize: '13px', wordBreak: 'break-word' }}>📞 Phone: {ord.phone} | 📍 Address: {ord.address}</p>
                      </div>
                      <div className="admin-order-total">
                        <span style={{ fontSize: '18px', fontWeight: 'bold' }}>₹{ord.totalAmount}</span>
                        <p style={{ margin: '5px 0 0 0', color: '#a1a1aa', fontSize: '12px' }}>Payment: {ord.paymentMethod}</p>
                      </div>
                    </div>

                    <div>
                      <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#71717a' }}>Ordered Items:</h4>
                      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                        {ord.items && ord.items.map((item, idx) => (
                          <div key={idx} style={{ backgroundColor: '#27272a', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img src={item.images && item.images[0] ? process.env.PUBLIC_URL + item.images[0] : "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"} alt={item.name} style={{ width: '30px', height: '30px', borderRadius: '4px', objectFit: 'cover' }} />
                            <span><strong>{item.name}</strong> (Size: {item.selectedSize}) x {item.qty}</span>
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
      </div>

      {/* --- FOOTER SECTION --- */}
      <footer className="site-footer">
        <div className="footer-grid">
          
          <div className="footer-span-full">
            <h4 style={{ fontSize: '14px', fontWeight: '700', margin: '0 0 14px 0', textDecoration: 'underline', textUnderlineOffset: '5px', color: '#fff' }}>
              Customer Support
            </h4>
            <p style={{ fontSize: '13px', color: '#d4d4d8', lineHeight: '1.6', margin: '0 0 18px 0' }}>
              We are happy to help you with your purchase
            </p>
            <a href="tel:7359065568" style={{ fontSize: '14px', fontWeight: '700', color: '#fff', textDecoration: 'none', display: 'inline-block' }}>
              Call 73590 65568
            </a>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '700', margin: '0 0 14px 0', color: '#fff' }}>About Us</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#d4d4d8' }}>
              <li onClick={() => handleSwitchView('store')} style={{ cursor: 'pointer' }}>AEROX Collective</li>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>Careers</li>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>Feedback</li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '700', margin: '0 0 14px 0', color: '#fff' }}>Shopping Online</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#d4d4d8' }}>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>FAQs</li>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>Offers Terms & Conditions</li>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>Shipping Policy</li>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>Return / Exchange Policy</li>
              <li onClick={() => handleSwitchView('store')} style={{ cursor: 'pointer' }}>Site Map</li>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>Terms of Use</li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '700', margin: '0 0 14px 0', color: '#fff' }}>Customer Services</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#d4d4d8' }}>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>Made To Measure</li>
              <li onClick={() => setShowCookieBanner(true)} style={{ cursor: 'pointer' }}>Privacy Policy</li>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>Gift Cards</li>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>Personal Shopping</li>
              <li onClick={() => setIsHelpModalOpen(true)} style={{ cursor: 'pointer' }}>Rewards Terms & Conditions</li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '700', margin: '0 0 14px 0', color: '#fff' }}>Our Stores & Events</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#d4d4d8' }}>
              <li onClick={() => { setDeliveryMessage(''); setIsSameDayOpen(true); }} style={{ cursor: 'pointer' }}>Store Locator</li>
              <li onClick={() => handleSwitchView('store')} style={{ cursor: 'pointer' }}>Brand Directory</li>
            </ul>
          </div>

          <div className="footer-span-full" style={{ display: 'flex', gap: '12px', alignItems: 'center', justifyContent: 'flex-start' }}>
            <a href="#instagram" onClick={(e) => e.preventDefault()} title="Instagram" style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#fff', color: '#1f1f1f', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
            </a>
            <a href="#facebook" onClick={(e) => e.preventDefault()} title="Facebook" style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#fff', color: '#1f1f1f', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: '900', fontSize: '15px' }}>
              f
            </a>
            <a href="#x" onClick={(e) => e.preventDefault()} title="X" style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#fff', color: '#1f1f1f', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: '900', fontSize: '13px' }}>
              𝕏
            </a>
            <a href="#youtube" onClick={(e) => e.preventDefault()} title="YouTube" style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#fff', color: '#1f1f1f', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontSize: '11px' }}>
              ▶
            </a>
            <a href="#pinterest" onClick={(e) => e.preventDefault()} title="Pinterest" style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#fff', color: '#1f1f1f', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: '900', fontSize: '14px' }}>
              P
            </a>
          </div>

        </div>

        <div className="footer-bottom">
          <span>© 2026 AEROX Men's Luxury Store. All Rights Reserved.</span>
          <span>Customer Care: +91 73590 65568</span>
        </div>
      </footer>

      {/* --- INDIA SIZE CHART MODAL --- */}
      {isSizeChartOpen && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(0,0,0,0.75)', zIndex: 160 }}>
          <div className="modal-card" style={{ backgroundColor: '#ffffff', color: '#111111', padding: '24px', borderRadius: '8px', maxWidth: '420px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e4e4e7', paddingBottom: '12px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>India Size Guide</h3>
              <button onClick={() => setIsSizeChartOpen(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'center' }}>
              <thead>
                <tr style={{ backgroundColor: '#f4f4f5' }}>
                  <th style={{ padding: '8px', border: '1px solid #e4e4e7' }}>India Size</th>
                  <th style={{ padding: '8px', border: '1px solid #e4e4e7' }}>Foot Length (cm)</th>
                  <th style={{ padding: '8px', border: '1px solid #e4e4e7' }}>EU Size</th>
                </tr>
              </thead>
              <tbody>
                <tr><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>6</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>24.5 cm</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>40</td></tr>
                <tr><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>7</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>25.4 cm</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>41</td></tr>
                <tr><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>8</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>26.2 cm</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>42</td></tr>
                <tr><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>9</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>27.1 cm</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>43</td></tr>
                <tr><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>10</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>27.9 cm</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>44</td></tr>
                <tr><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>11</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>28.8 cm</td><td style={{ padding: '8px', border: '1px solid #e4e4e7' }}>45</td></tr>
              </tbody>
            </table>
            </div>
          </div>
        </div>
      )}

      {/* --- SAME DAY DELIVERY SLIDE-OUT DRAWER --- */}
      {isSameDayOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 150, display: 'flex', justifyContent: 'flex-end' }}>
          <div className="drawer-panel-light">
            
            <button 
              onClick={() => setIsSameDayOpen(false)} 
              style={{ position: 'absolute', top: '18px', right: '20px', background: 'none', border: 'none', color: '#333', fontSize: '22px', cursor: 'pointer', fontWeight: '300' }}>
              ✕
            </button>

            <div style={{ textAlign: 'center', marginTop: '10px', marginBottom: '26px' }}>
              <h2 style={{ fontSize: '21px', fontWeight: '500', margin: '0 0 10px 0', color: '#111' }}>
                Same day delivery
              </h2>
              <p style={{ fontSize: '13px', color: '#666666', lineHeight: '1.5', margin: 0, padding: '0 12px' }}>
                Shop from your nearest store and get your order delivered on the same day
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '28px' }}>
              <div style={{ width: '230px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', flexShrink: 0 }}>1</div>
                  <span style={{ fontSize: '13px', color: '#222', fontWeight: '500' }}>Find a store near you</span>
                </div>
                <div style={{ width: '1px', height: '18px', backgroundColor: '#999', marginLeft: '14.5px' }}></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', flexShrink: 0 }}>2</div>
                  <span style={{ fontSize: '13px', color: '#222', fontWeight: '500' }}>Shop Online</span>
                </div>
                <div style={{ width: '1px', height: '18px', backgroundColor: '#999', marginLeft: '14.5px' }}></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', flexShrink: 0 }}>3</div>
                  <span style={{ fontSize: '13px', color: '#222', fontWeight: '500' }}>Get faster delivery</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleCheckPincode} style={{ position: 'relative', marginBottom: '18px' }}>
              <label style={{ position: 'absolute', top: '-8px', left: '12px', backgroundColor: '#ffffff', padding: '0 5px', fontSize: '11px', color: '#555' }}>
                Pincode <span style={{ color: '#e11d48' }}>*</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cccccc', borderRadius: '2px', padding: '10px 12px' }}>
                <input
                  type="text"
                  maxLength="6"
                  value={deliveryPincode}
                  onChange={(e) => setDeliveryPincode(e.target.value.replace(/\D/g, ''))}
                  style={{ flex: 1, border: 'none', outline: 'none', fontSize: '14px', color: '#111', backgroundColor: 'transparent' }}
                />
                <button type="submit" title="Check Pincode" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#333', padding: '0 4px' }}>
                  →
                </button>
              </div>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#e5e5e5' }}></div>
              <span style={{ fontSize: '11px', color: '#999', fontWeight: '600' }}>OR</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#e5e5e5' }}></div>
            </div>

            <button
              type="button"
              onClick={handleUseLocation}
              style={{ width: '100%', backgroundColor: '#ffffff', color: '#111111', border: '1px solid #cccccc', borderRadius: '2px', padding: '12px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', marginBottom: '20px' }}>
              Use my location
            </button>

            <button
              type="button"
              onClick={() => { setIsSameDayOpen(false); setAuthMode('login'); setIsAuthModalOpen(true); }}
              style={{ width: '100%', backgroundColor: '#000000', color: '#ffffff', border: 'none', borderRadius: '2px', padding: '14px', fontSize: '13px', fontWeight: '700', letterSpacing: '1px', cursor: 'pointer', textTransform: 'uppercase' }}>
              LOG IN
            </button>

            {deliveryMessage && (
              <p style={{ marginTop: '16px', fontSize: '12px', color: '#111', backgroundColor: '#f4f4f5', padding: '10px 12px', borderRadius: '4px', textAlign: 'center', lineHeight: '1.4' }}>
                {deliveryMessage}
              </p>
            )}

            <div style={{ marginTop: 'auto', paddingTop: '20px', display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => { setIsSameDayOpen(false); setIsHelpModalOpen(true); }}
                title="Chat / Support (+91 73590 65568)"
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: '#000000',
                  color: '#ffffff',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#ffffff">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                </svg>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* --- COOKIE NOTICE BANNER --- */}
      {showCookieBanner && (
        <div className="cookie-banner">
          <div className="cookie-banner-inner">
            
            <div className="cookie-banner-text">
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '700', color: '#000' }}>Cookie notice</h3>
              <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#52525b', lineHeight: '1.5' }}>
                We use cookies and other tracking technologies on our website, some of which are placed by third parties. We do this to ensure the functionalities on the site, measure and analyze user traffic and create general statistics regarding the use of the page, as well as for targeted marketing, such as retargeting.
              </p>
              <p style={{ margin: 0, fontSize: '13px', color: '#52525b', lineHeight: '1.5' }}>
                By clicking on "Accept All", you agree that we and third parties may place cookies for these purposes and that we and third parties may use your collected personal information (e.g. IP address, device ID and browsing behavior) in the context of targeted marketing, cf. GDPR article 6, 1 (a).
              </p>

              {showCookieSettings && (
                <div style={{ marginTop: '15px', padding: '14px', backgroundColor: '#f4f4f5', borderRadius: '6px', display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', border: '1px solid #d4d4d8' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600', color: '#27272a' }}>
                    <input type="checkbox" checked={cookiePrefs.necessary} disabled /> Strictly Necessary (Always Active)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600', color: '#27272a', cursor: 'pointer' }}>
                    <input type="checkbox" checked={cookiePrefs.analytics} onChange={(e) => setCookiePrefs({ ...cookiePrefs, analytics: e.target.checked })} /> Analytics & Performance
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600', color: '#27272a', cursor: 'pointer' }}>
                    <input type="checkbox" checked={cookiePrefs.marketing} onChange={(e) => setCookiePrefs({ ...cookiePrefs, marketing: e.target.checked })} /> Targeted Marketing
                  </label>
                  <button 
                    onClick={handleSaveCookiePrefs}
                    style={{ backgroundColor: '#000', color: '#fff', border: 'none', padding: '8px 16px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', letterSpacing: '0.5px' }}>
                    SAVE PREFERENCES
                  </button>
                </div>
              )}
            </div>

            <div className="cookie-banner-actions">
              <button 
                onClick={() => setShowCookieSettings(!showCookieSettings)}
                style={{ backgroundColor: '#ffffff', color: '#000000', border: '1.5px solid #000000', padding: '12px 18px', fontSize: '12px', fontWeight: '700', letterSpacing: '0.5px', cursor: 'pointer', textTransform: 'uppercase' }}>
                COOKIE SETTINGS {showCookieSettings ? '▲' : '▼'}
              </button>

              <button 
                onClick={handleRejectAllCookies}
                style={{ backgroundColor: '#000000', color: '#ffffff', border: '1.5px solid #000000', padding: '12px 22px', fontSize: '12px', fontWeight: '700', letterSpacing: '0.5px', cursor: 'pointer', textTransform: 'uppercase' }}>
                REJECT ALL
              </button>

              <button 
                onClick={handleAcceptAllCookies}
                style={{ backgroundColor: '#000000', color: '#ffffff', border: '1.5px solid #000000', padding: '12px 22px', fontSize: '12px', fontWeight: '700', letterSpacing: '0.5px', cursor: 'pointer', textTransform: 'uppercase' }}>
                ACCEPT ALL
              </button>
            </div>

          </div>
        </div>
      )}

      {/* --- LOGIN / SIGNUP MODAL --- */}
      {isAuthModalOpen && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 130 }}>
          <div className="modal-card" style={{ backgroundColor: '#18181b', padding: '26px', borderRadius: '12px', maxWidth: '380px', border: '1px solid #27272a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '22px', margin: 0 }}>{authMode === 'login' ? 'Login to AEROX' : 'Create Account'}</h2>
              <button onClick={() => setIsAuthModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleAuthSubmit}>
              {authMode === 'signup' && (
                <>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', color: '#a1a1aa', fontSize: '13px', marginBottom: '5px' }}>Full Name</label>
                    <input type="text" required value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#27272a', border: '1px solid #3f3f46', color: '#fff', boxSizing: 'border-box' }} />
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', color: '#a1a1aa', fontSize: '13px', marginBottom: '5px' }}>Phone Number</label>
                    <input type="tel" required value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#27272a', border: '1px solid #3f3f46', color: '#fff', boxSizing: 'border-box' }} />
                  </div>
                </>
              )}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', color: '#a1a1aa', fontSize: '13px', marginBottom: '5px' }}>Email Address</label>
                <input type="email" required value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#27272a', border: '1px solid #3f3f46', color: '#fff', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', color: '#a1a1aa', fontSize: '13px', marginBottom: '5px' }}>Password</label>
                <input type="password" required value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#27272a', border: '1px solid #3f3f46', color: '#fff', boxSizing: 'border-box' }} />
              </div>

              <button type="submit" style={{ backgroundColor: '#fff', color: '#000', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', width: '100%', fontWeight: '800', fontSize: '15px' }}>
                {authMode === 'login' ? 'LOGIN' : 'SIGN UP'}
              </button>
            </form>

            <p style={{ textAlign: 'center', color: '#a1a1aa', fontSize: '13px', marginTop: '15px', marginBottom: 0 }}>
              {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
              <span onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} style={{ color: '#fff', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}>
                {authMode === 'login' ? 'Signup' : 'Login'}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* --- MY ACCOUNT MODAL --- */}
      {isAccountModalOpen && currentUser && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 130 }}>
          <div className="modal-card" style={{ backgroundColor: '#18181b', padding: '26px', borderRadius: '12px', maxWidth: '360px', border: '1px solid #27272a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', margin: 0 }}>👤 My Account</h2>
              <button onClick={() => setIsAccountModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer' }}>✕</button>
            </div>
            <p style={{ color: '#a1a1aa', fontSize: '14px', margin: '8px 0' }}>Name: <strong style={{ color: '#fff' }}>{currentUser.name}</strong></p>
            <p style={{ color: '#a1a1aa', fontSize: '14px', margin: '8px 0' }}>Email: <strong style={{ color: '#fff' }}>{currentUser.email}</strong></p>
            <p style={{ color: '#a1a1aa', fontSize: '14px', margin: '8px 0 20px 0' }}>Phone: <strong style={{ color: '#fff' }}>{currentUser.phone}</strong></p>
            <button onClick={() => { setCurrentUser(null); setIsAccountModalOpen(false); }} style={{ backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', width: '100%', fontWeight: 'bold' }}>
              LOGOUT
            </button>
          </div>
        </div>
      )}

      {/* --- TRACK ORDER MODAL --- */}
      {isTrackModalOpen && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 130 }}>
          <div className="modal-card" style={{ backgroundColor: '#18181b', padding: '26px', borderRadius: '12px', maxWidth: '400px', border: '1px solid #27272a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', margin: 0 }}>🚚 Track Your Order</h2>
              <button onClick={() => setIsTrackModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer' }}>✕</button>
            </div>
            <form onSubmit={handleTrackOrder} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <input type="tel" placeholder="Enter Phone Number" required value={trackPhone} onChange={(e) => setTrackPhone(e.target.value)} style={{ flex: 1, minWidth: 0, padding: '10px', borderRadius: '6px', backgroundColor: '#27272a', border: '1px solid #3f3f46', color: '#fff' }} />
              <button type="submit" style={{ backgroundColor: '#fff', color: '#000', border: 'none', padding: '10px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', flexShrink: 0 }}>Track</button>
            </form>

            {trackedOrders !== null && (
              trackedOrders.length === 0 ? (
                <p style={{ color: '#a1a1aa', fontSize: '14px', textAlign: 'center' }}>No orders found for this phone number.</p>
              ) : (
                <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
                  {trackedOrders.map((ord) => (
                    <div key={ord._id} style={{ backgroundColor: '#27272a', padding: '12px', borderRadius: '8px', marginBottom: '10px', fontSize: '13px' }}>
                      <p style={{ margin: '0 0 4px 0', color: '#4ade80', fontWeight: 'bold' }}>Status: Confirmed & Processing</p>
                      <p style={{ margin: '0 0 4px 0' }}>Total: ₹{ord.totalAmount} ({ord.paymentMethod})</p>
                      <p style={{ margin: 0, color: '#a1a1aa' }}>Items: {ord.items.map(i => i.name).join(', ')}</p>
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
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 130 }}>
          <div className="modal-card" style={{ backgroundColor: '#18181b', padding: '26px', borderRadius: '12px', maxWidth: '380px', border: '1px solid #27272a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h2 style={{ fontSize: '20px', margin: 0 }}>❓ AEROX Help & Support</h2>
              <button onClick={() => setIsHelpModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer' }}>✕</button>
            </div>
            <p style={{ color: '#a1a1aa', fontSize: '14px', lineHeight: '1.6' }}>
              • <strong>Delivery Time:</strong> 3-5 Business Days across India.<br />
              • <strong>Returns & Exchange:</strong> 15-day easy size exchange available.<br />
              • <strong>Customer Support:</strong> support@aeroxstore.com<br />
              • <strong>Call & WhatsApp Helpline:</strong> +91 73590 65568
            </p>
            <button onClick={() => setIsHelpModalOpen(false)} style={{ backgroundColor: '#fff', color: '#000', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', width: '100%', fontWeight: 'bold', marginTop: '10px' }}>
              GOT IT
            </button>
          </div>
        </div>
      )}

      {/* Slide-out Wishlist Panel */}
      {isWishlistOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
          <div className="drawer-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '15px', borderBottom: '1px solid #27272a' }}>
              <h2 style={{ fontSize: '20px', margin: 0, fontWeight: 'bold' }}>Your Wishlist ❤️</h2>
              <button onClick={() => setIsWishlistOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '24px', cursor: 'pointer' }}>✕</button>
            </div>

            {wishlist.length === 0 ? (
              <p style={{ color: '#71717a', textAlign: 'center', marginTop: '50px' }}>No items in your wishlist yet.</p>
            ) : (
              <div style={{ flex: 1, overflowY: 'auto', marginTop: '15px' }}>
                {wishlist.map((item) => (
                  <div key={item._id} style={{ display: 'flex', gap: '15px', borderBottom: '1px solid #27272a', paddingBottom: '15px', marginBottom: '15px', alignItems: 'center' }}>
                    <img src={item.images && item.images[0] ? process.env.PUBLIC_URL + item.images[0] : "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"} alt={item.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '6px' }} />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 4px 0', fontSize: '14px' }}>{item.name}</h4>
                      <p style={{ fontWeight: 'bold', margin: 0, color: '#4ade80' }}>₹{item.price}</p>
                    </div>
                    <button onClick={() => toggleWishlist(item)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '14px' }}>Remove</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Slide-out Cart Panel */}
      {isCartOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
          <div className="drawer-panel">
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '15px', borderBottom: '1px solid #27272a', flexShrink: 0 }}>
              <h2 style={{ fontSize: '20px', margin: 0, fontWeight: 'bold' }}>Your Cart</h2>
              <button onClick={() => setIsCartOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '24px', cursor: 'pointer' }}>✕</button>
            </div>

            {cart.length === 0 ? (
              <p style={{ color: '#71717a', textAlign: 'center', marginTop: '50px', flex: 1 }}>Your cart is empty.</p>
            ) : (
              <div style={{ flex: 1, overflowY: 'auto', paddingRight: '5px', marginTop: '15px' }}>
                {cart.map((item, index) => (
                  <div key={index} style={{ display: 'flex', gap: '15px', borderBottom: '1px solid #27272a', paddingBottom: '15px', marginBottom: '15px' }}>
                    <img src={item.images && item.images[0] ? process.env.PUBLIC_URL + item.images[0] : "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"} alt={item.name} style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '6px' }} />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 5px 0', fontSize: '14px' }}>{item.name}</h4>
                      <p style={{ color: '#a1a1aa', fontSize: '12px', margin: '0 0 5px 0' }}>India Size: <strong>{item.selectedSize}</strong></p>
                      <p style={{ fontWeight: 'bold', margin: 0 }}>₹{item.price}</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                      <button onClick={() => updateQuantity(index, 1)} style={{ backgroundColor: '#27272a', color: '#fff', border: 'none', width: '25px', height: '25px', borderRadius: '4px', cursor: 'pointer' }}>+</button>
                      <span>{item.qty}</span>
                      <button onClick={() => updateQuantity(index, -1)} style={{ backgroundColor: '#27272a', color: '#fff', border: 'none', width: '25px', height: '25px', borderRadius: '4px', cursor: 'pointer' }}>-</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cart.length > 0 && (
              <div style={{ borderTop: '1px solid #27272a', paddingTop: '15px', flexShrink: 0, backgroundColor: '#18181b' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>
                  <span>Total Amount:</span>
                  <span>₹{totalAmount}</span>
                </div>
                <button 
                  onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }}
                  style={{ backgroundColor: '#fff', color: '#000', border: 'none', padding: '14px', borderRadius: '8px', cursor: 'pointer', width: '100%', fontWeight: '800', fontSize: '16px' }}>
                  PROCEED TO CHECKOUT
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Form Modal */}
      {isCheckoutOpen && !orderPlaced && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 110 }}>
          <div className="modal-card" style={{ backgroundColor: '#18181b', padding: '26px', borderRadius: '12px', maxWidth: '450px', border: '1px solid #27272a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '22px', margin: 0 }}>Shipping Details</h2>
              <button onClick={() => setIsCheckoutOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handlePlaceOrder}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', color: '#a1a1aa', fontSize: '13px', marginBottom: '5px' }}>Full Name</label>
                <input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#27272a', border: '1px solid #3f3f46', color: '#fff', boxSizing: 'border-box' }} />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', color: '#a1a1aa', fontSize: '13px', marginBottom: '5px' }}>Phone Number</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#27272a', border: '1px solid #3f3f46', color: '#fff', boxSizing: 'border-box' }} />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', color: '#a1a1aa', fontSize: '13px', marginBottom: '5px' }}>Delivery Address</label>
                <textarea name="address" rows="3" value={formData.address} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#27272a', border: '1px solid #3f3f46', color: '#fff', resize: 'none', boxSizing: 'border-box' }}></textarea>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', color: '#a1a1aa', fontSize: '13px', marginBottom: '5px' }}>Payment Option</label>
                <select name="paymentMethod" value={formData.paymentMethod} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', backgroundColor: '#27272a', border: '1px solid #3f3f46', color: '#fff', boxSizing: 'border-box' }}>
                  <option value="COD">Cash on Delivery (COD)</option>
                  <option value="UPI">UPI / GPay / PhonePe</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontWeight: 'bold' }}>
                <span>Total Payable:</span>
                <span style={{ color: '#4ade80' }}>₹{totalAmount}</span>
              </div>

              <button type="submit" style={{ backgroundColor: '#fff', color: '#000', border: 'none', padding: '14px', borderRadius: '8px', cursor: 'pointer', width: '100%', fontWeight: '800', fontSize: '16px' }}>
                PLACE ORDER NOW
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Dynamic UPI QR Code Modal */}
      {showQrModal && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000 }}>
          <div className="modal-card" style={{ backgroundColor: '#18181b', color: '#fff', padding: '25px', borderRadius: '12px', textAlign: 'center', maxWidth: '320px', border: '1px solid #27272a' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>Scan & Pay via UPI</h3>
            <p style={{ margin: '5px 0', color: '#a1a1aa', fontSize: '14px' }}>Total Amount: <strong style={{ color: '#4ade80' }}>₹{totalAmount}</strong></p>
            
            <img 
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=aeroxstore@upi&pn=AEROX%20Store&am=${totalAmount}&cu=INR`} 
              alt="UPI QR Code" 
              style={{ width: '200px', height: '200px', margin: '15px 0', borderRadius: '8px', border: '4px solid #fff' }}
            />

            <p style={{ fontSize: '12px', color: '#a1a1aa', margin: '0 0 15px 0' }}>Scan using GPay, PhonePe, or Paytm</p>

            <button 
              onClick={() => saveOrderToDatabase('Paid via UPI')}
              style={{
                backgroundColor: '#fff', color: '#000', border: 'none', padding: '12px 20px', 
                borderRadius: '6px', cursor: 'pointer', width: '100%', fontWeight: 'bold', fontSize: '14px'
              }}
            >
              I HAVE PAID (CONFIRM ORDER)
            </button>
            <button 
              onClick={() => setShowQrModal(false)}
              style={{
                backgroundColor: 'transparent', color: '#ef4444', border: 'none', padding: '8px', 
                cursor: 'pointer', width: '100%', marginTop: '8px', fontSize: '13px'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Order Success Popup */}
      {orderPlaced && (
        <div className="modal-overlay" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 120 }}>
          <div className="modal-card" style={{ backgroundColor: '#18181b', padding: '32px 24px', borderRadius: '12px', textAlign: 'center', maxWidth: '400px', border: '1px solid #27272a' }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🎉</div>
            <h2 style={{ fontSize: '24px', margin: '0 0 10px 0', color: '#4ade80' }}>Order Placed Successfully!</h2>
            <p style={{ color: '#a1a1aa', fontSize: '14px', marginBottom: '25px' }}>
              Thank you, <strong>{placedCustomerName}</strong>. Your premium order will be delivered soon to your address.
            </p>
            <button onClick={closeAllModals} style={{ backgroundColor: '#fff', color: '#000', border: 'none', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
              CONTINUE SHOPPING
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;