import React, { useEffect, useState } from 'react';

// Dynamically load campaign/banner images from src/assets when present.
let assetMap = {};
try {
  const req = require.context('../assets', false, /\.(png|jpe?g|webp|avif)$/i);
  req.keys().forEach((key) => {
    const fileName = key.replace(/^\.\//, '');
    const baseName = fileName.replace(/\.[^.]+$/, '').toLowerCase();
    assetMap[baseName] = req(key);
  });
} catch (err) {
  assetMap = {};
}

function getLocalAsset(...baseNames) {
  for (const name of baseNames) {
    const found = assetMap[name.toLowerCase()];
    if (found) return found;
  }
  return '';
}

/**
 * Resolves a local public image path or external URL safely.
 * Returns empty string if no image is provided.
 */
export function resolveImageSrc(rawSrc) {
  if (!rawSrc || typeof rawSrc !== 'string') return '';
  const trimmed = rawSrc.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${process.env.PUBLIC_URL || ''}${normalized}`;
}

/**
 * Renders a product or campaign image with a clean placeholder fallback
 * whenever the image path is missing or fails to load.
 */
export function ProductImage({
  src,
  alt,
  className = '',
  style = {},
  placeholderLabel = 'Image Placeholder',
  variant = 'light'
}) {
  const resolved = resolveImageSrc(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolved]);

  if (!resolved || hasError) {
    return (
      <div
        className={`aerox-placeholder aerox-placeholder--${variant} ${className}`}
        style={style}
        role="img"
        aria-label={alt || placeholderLabel}
      >
        <div className="aerox-placeholder-frame">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="8.5" cy="9.5" r="1.5" />
            <path d="m21 15-4.5-4.5L7 20" />
          </svg>
          {placeholderLabel && (
            <span className="aerox-placeholder-label">{placeholderLabel}</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt || 'AEROX product'}
      className={className}
      style={style}
      onError={() => setHasError(true)}
    />
  );
}

/**
 * Subtle fade-in reveal on scroll (ensures sections already in or above viewport stay visible).
 */
function useRevealOnScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const revealVisibleOrPassed = () => {
      const nodes = document.querySelectorAll('.aerox-reveal:not(.is-visible)');
      nodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 1.05) {
          node.classList.add('is-visible');
        }
      });
    };

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.aerox-reveal').forEach((el) => {
        el.classList.add('is-visible');
      });
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
    );

    const nodes = document.querySelectorAll('.aerox-reveal');
    nodes.forEach((node) => observer.observe(node));

    revealVisibleOrPassed();
    window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', revealVisibleOrPassed);
    };
  }, []);
}

const HERO_SLIDES = [
  {
    id: 'slide-1',
    eyebrow: 'NEW SEASON COLLECTION',
    line1: 'Style Speaks',
    highlight: 'Louder',
    line2After: 'Than Words',
    description:
      "Discover the latest men's fashion essentials. Quality craft, modern styles and timeless looks — all in one place.",
    ctaLabel: 'Shop Now',
    action: { main: 'all', sub: '' },
    image: getLocalAsset('hero', 'hero-1', 'hero-model'),
    placeholder: 'src/assets/hero.jpg'
  },
  {
    id: 'slide-2',
    eyebrow: 'MENSWEAR ESSENTIALS',
    line1: 'Built For',
    highlight: 'Modern',
    line2After: 'Living',
    description:
      'Refined shirts, structured jackets, and clean everyday fits tailored for comfort from morning to night.',
    ctaLabel: 'Shop Apparel',
    action: { main: 'clothing', sub: '' },
    image: getLocalAsset('hero-2', 'hero2'),
    placeholder: 'src/assets/hero-2.jpg'
  },
  {
    id: 'slide-3',
    eyebrow: 'FOOTWEAR COLLECTION',
    line1: 'Move With',
    highlight: 'Sharp',
    line2After: 'Confidence',
    description:
      'Everyday sneakers and clean silhouettes crafted with balanced support and lasting style.',
    ctaLabel: 'Shop Footwear',
    action: { main: 'shoes', sub: '' },
    image: getLocalAsset('hero-3', 'hero3'),
    placeholder: 'src/assets/hero-3.jpg'
  }
];

function HeroSlider({ onSelectCategory }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const goPrev = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNext = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const slide = HERO_SLIDES[activeSlide];

  return (
    <section
      className="aerox-hero"
      aria-label="Featured collections"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="aerox-hero-inner" key={slide.id}>
        <div className="aerox-hero-copy">
          <span className="aerox-hero-eyebrow">{slide.eyebrow}</span>
          <h2 className="aerox-hero-title">
            {slide.line1}
            <br />
            <span className="aerox-hero-highlight">{slide.highlight}</span>{' '}
            {slide.line2After}
          </h2>
          <p className="aerox-hero-desc">{slide.description}</p>
          <button
            type="button"
            className="aerox-btn-tan"
            onClick={() => onSelectCategory(slide.action.main, slide.action.sub)}
          >
            <span>{slide.ctaLabel}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="aerox-hero-visual">
          {slide.image ? (
            <img
              src={slide.image}
              alt={`${slide.line1} ${slide.highlight} ${slide.line2After}`}
              className="aerox-hero-img"
            />
          ) : (
            <div className="aerox-hero-placeholder">
              <div className="aerox-hero-placeholder-box">
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <circle cx="8.5" cy="9.5" r="1.5" />
                  <path d="m21 15-4.5-4.5L7 20" />
                </svg>
                <span className="aerox-hero-placeholder-title">Model Photo Placeholder</span>
                <span className="aerox-hero-placeholder-hint">
                  Add image to <code>{slide.placeholder}</code>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="aerox-hero-controls">
        <div className="aerox-hero-dots" role="tablist" aria-label="Hero slides">
          {HERO_SLIDES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeSlide === idx}
              aria-label={`Slide ${idx + 1}`}
              className={`aerox-hero-dot${activeSlide === idx ? ' is-active' : ''}`}
              onClick={() => setActiveSlide(idx)}
            />
          ))}
        </div>

        <div className="aerox-hero-arrows">
          <button
            type="button"
            className="aerox-hero-arrow"
            onClick={goPrev}
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            type="button"
            className="aerox-hero-arrow"
            onClick={goNext}
            aria-label="Next slide"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}

const ROUND_CATEGORIES = [
  {
    key: 'T-Shirts',
    label: 'T-Shirts',
    filter: { main: 'clothing', sub: 'T-Shirts' },
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 10c1.6 2.8 4.2 4.2 7 4.2s5.4-1.4 7-4.2l8 4-3.2 8.2-4.8-2v18.8H17V20.2l-4.8 2L9 14l8-4z" />
      </svg>
    )
  },
  {
    key: 'Shirts',
    label: 'Shirts',
    filter: { main: 'clothing', sub: 'Shirts' },
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 9l6 4 6-4 7 4 4 8-5 2-2-4v20H14V19l-2 4-5-2 4-8 7-4z" />
        <path d="M24 13v26" />
        <path d="M18 9l3 7 3-3 3 3 3-7" />
      </svg>
    )
  },
  {
    key: 'Jackets',
    label: 'Jackets',
    filter: { main: 'clothing', sub: 'Jackets' },
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 9h12l7 4 4 14-5 2-2-9v19H14V20l-2 9-5-2 4-14 7-4z" />
        <path d="M24 9v30" />
        <path d="M18 9l2 8 4-3 4 3 2-8" />
        <path d="M17 28h4M27 28h4" />
      </svg>
    )
  },
  {
    key: 'Pants',
    label: 'Pants',
    filter: { main: 'clothing', sub: 'Pants' },
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 9h18l2 30h-8l-3-18-3 18h-8L15 9z" />
        <path d="M15 14h18" />
        <path d="M24 9v5" />
      </svg>
    )
  },
  {
    key: 'Shoes',
    label: 'Shoes',
    filter: { main: 'shoes', sub: '' },
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 31c0-3 2-5 5-5h4l5-9 6 5c2.5 2 5.5 3 9 3h2c3 0 5 2 5 5v3H6v-2z" />
        <path d="M6 33h36" />
        <path d="M22 21l2.5 2M26 24l2.5 1.5" />
      </svg>
    )
  },
  {
    key: 'Accessories',
    label: 'Accessories',
    filter: { main: 'accessories', sub: '' },
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 27c0-7.7 6.3-14 14-14s14 6.3 14 14v2H10v-2z" />
        <path d="M10 29h28c2 0 4 1.3 4 3.5S40 35 37 35H15c-3 0-5-1.2-5-3v-3z" />
        <circle cx="24" cy="11.5" r="1.5" />
      </svg>
    )
  }
];

function CategoryIconRow({ onSelectCategory }) {
  return (
    <section
      id="categories-section"
      className="aerox-categories aerox-reveal"
      aria-label="Shop by category"
    >
      <div className="aerox-container">
        <div className="aerox-categories-track">
          {ROUND_CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              className="aerox-cat-item"
              onClick={() => onSelectCategory(cat.filter.main, cat.filter.sub)}
            >
              <span className="aerox-cat-circle">{cat.icon}</span>
              <span className="aerox-cat-name">{cat.label}</span>
              <span className="aerox-cat-link">
                Shop Now <span aria-hidden="true">→</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function BestSellersSection({
  products,
  loading,
  wishlist,
  onToggleWishlist,
  onOpenProduct,
  onViewAll,
  HeartIcon
}) {
  const featured = products.filter((p) => p.isFeatured);
  const displayProducts = (featured.length >= 4 ? featured : products).slice(0, 4);

  return (
    <section
      id="best-sellers"
      className="aerox-section aerox-reveal"
      aria-labelledby="best-sellers-heading"
    >
      <div className="aerox-container">
        <div className="aerox-section-header">
          <div>
            <span className="aerox-eyebrow">FEATURED PRODUCTS</span>
            <h2 id="best-sellers-heading" className="aerox-section-title">
              Best Sellers
            </h2>
          </div>
          <button type="button" className="aerox-text-link" onClick={onViewAll}>
            View All Products <span aria-hidden="true">→</span>
          </button>
        </div>

        {loading ? (
          <div className="aerox-loading-state">Loading products from database...</div>
        ) : displayProducts.length === 0 ? (
          <div className="aerox-loading-state">No products available right now.</div>
        ) : (
          <div className="aerox-bestsellers-grid">
            {displayProducts.map((product) => {
              const isWishlisted = wishlist.some((item) => item._id === product._id);

              return (
                <article key={product._id} className="aerox-home-card">
                  <div
                    className="aerox-home-card-media"
                    onClick={() => onOpenProduct(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenProduct(product);
                      }
                    }}
                  >
                    <ProductImage
                      src={product.images && product.images[0]}
                      alt={product.name}
                      className="aerox-home-card-img"
                      placeholderLabel={product.subCategory || 'Product'}
                      variant="light"
                    />

                    <button
                      type="button"
                      className="aerox-heart-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(product);
                      }}
                      aria-label={
                        isWishlisted
                          ? `Remove ${product.name} from wishlist`
                          : `Add ${product.name} to wishlist`
                      }
                      title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
                    >
                      <HeartIcon
                        filled={isWishlisted}
                        size="16px"
                        stroke={isWishlisted ? '#D1D1D1' : '#FAFAFA'}
                      />
                    </button>
                  </div>

                  <div className="aerox-home-card-body">
                    <h3
                      className="aerox-home-card-title"
                      onClick={() => onOpenProduct(product)}
                    >
                      {product.name}
                    </h3>

                    <div className="aerox-home-card-price-row">
                      <span className="aerox-home-card-price">
                        ₹{Number(product.price).toLocaleString('en-IN')}
                      </span>
                      {product.mrp && Number(product.mrp) > Number(product.price) && (
                        <span className="aerox-home-card-mrp">
                          ₹{Number(product.mrp).toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    <p className="aerox-home-card-meta">
                      {product.brand}
                      {product.subCategory ? ` · ${product.subCategory}` : ''}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function PromoBannersSection({ onSelectCategory }) {
  const classicImg = getLocalAsset('promo-classic', 'banner-classic', 'promo1');
  const arrivalsImg = getLocalAsset('promo-arrivals', 'banner-arrivals', 'promo2');

  return (
    <section className="aerox-promos aerox-reveal" aria-label="Featured banners">
      <div className="aerox-container">
        <div className="aerox-promos-grid">
          {/* Left Light Banner */}
          <div className="aerox-promo-card aerox-promo-card--light">
            <div className="aerox-promo-copy">
              <span className="aerox-promo-eyebrow">PREMIUM QUALITY</span>
              <h3 className="aerox-promo-title">
                Classic Styles
                <br />
                for Every Occasion
              </h3>
              <button
                type="button"
                className="aerox-btn-tan aerox-btn-sm"
                onClick={() => onSelectCategory('clothing', '')}
              >
                <span>Shop Collection</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="aerox-promo-visual">
              {classicImg ? (
                <img
                  src={classicImg}
                  alt="Classic Styles for Every Occasion"
                  className="aerox-promo-img"
                />
              ) : (
                <ProductImage
                  src=""
                  alt="Classic Styles banner placeholder"
                  placeholderLabel="src/assets/promo-classic.jpg"
                  variant="light"
                />
              )}
            </div>
          </div>

          {/* Right Dark Banner */}
          <div className="aerox-promo-card aerox-promo-card--dark">
            <div className="aerox-promo-copy">
              <span className="aerox-promo-eyebrow aerox-promo-eyebrow--light">
                STEP INTO STYLE
              </span>
              <h3 className="aerox-promo-title aerox-promo-title--white">
                New Arrivals
              </h3>
              <p className="aerox-promo-sub">Fresh looks. Modern vibes.</p>
              <button
                type="button"
                className="aerox-btn-outline-white aerox-btn-sm"
                onClick={() => onSelectCategory('shoes', '')}
              >
                <span>Shop Now</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="aerox-promo-visual">
              {arrivalsImg ? (
                <img
                  src={arrivalsImg}
                  alt="New Arrivals"
                  className="aerox-promo-img"
                />
              ) : (
                <ProductImage
                  src=""
                  alt="New Arrivals banner placeholder"
                  placeholderLabel="src/assets/promo-arrivals.jpg"
                  variant="dark"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const TRUST_ITEMS = [
  {
    title: 'Free Shipping',
    desc: 'Pan-India delivery',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="4" width="14" height="12" rx="1" />
        <path d="M15 8h4l4 4v4h-8V8z" />
        <circle cx="5.5" cy="18" r="2" />
        <circle cx="18.5" cy="18" r="2" />
      </svg>
    )
  },
  {
    title: 'Secure Payment',
    desc: '100% secure checkout',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    )
  },
  {
    title: 'Easy Returns',
    desc: 'Simple size exchange',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
        <path d="M3 21v-5h5" />
      </svg>
    )
  },
  {
    title: '24/7 Support',
    desc: "We're here to help",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
      </svg>
    )
  }
];

function TrustStripSection() {
  return (
    <section className="aerox-trust aerox-reveal" aria-label="Store assurances">
      <div className="aerox-container">
        <div className="aerox-trust-grid">
          {TRUST_ITEMS.map((item) => (
            <div key={item.title} className="aerox-trust-item">
              <div className="aerox-trust-icon">{item.icon}</div>
              <div>
                <h3 className="aerox-trust-title">{item.title}</h3>
                <p className="aerox-trust-desc">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomeShowcase({
  products,
  loading,
  wishlist,
  onToggleWishlist,
  onOpenProduct,
  onSelectCategory,
  HeartIcon
}) {
  useRevealOnScroll();

  return (
    <div className="aerox-home">
      <HeroSlider onSelectCategory={onSelectCategory} />
      <CategoryIconRow onSelectCategory={onSelectCategory} />
      <BestSellersSection
        products={products}
        loading={loading}
        wishlist={wishlist}
        onToggleWishlist={onToggleWishlist}
        onOpenProduct={onOpenProduct}
        onViewAll={() => onSelectCategory('all', '')}
        HeartIcon={HeartIcon}
      />
      <PromoBannersSection onSelectCategory={onSelectCategory} />
      <TrustStripSection />
    </div>
  );
} 