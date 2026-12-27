import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Heart,
  Menu,
  Pause,
  Play,
  Plus,
  ShoppingBag,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import SilkWeaveCanvas from './SilkWeaveCanvas.jsx';
import {
  BRIDAL_CARDS,
  DEVOTION_SECTION,
  HERO_SLIDES,
  LEFT_MUSE_COLUMN,
  LOOK_HOTSPOTS,
  MUSE_REELS,
  NAV_ITEMS,
  PRICING_SECTION,
  RACK_CATEGORIES,
  RACK_ITEMS,
  RIGHT_MUSE_COLUMN,
  SECTION_COPY,
  SEER_VARISAI_DATA,
  SILK_CARDS,
  SITE_CONFIG,
  SIX_MOODS,
  STYLED_LOOKS,
  TICKER_ITEMS,
} from './data/catalog.js';

const fmtINR = (n) => '₹' + Number(n).toLocaleString('en-IN');

function LotusCrest() {
  return (
    <svg width="24" height="14" viewBox="0 0 36 20" fill="none" aria-hidden="true">
      <path d="M18 2C14.5 7 14 12.5 18 17C22 12.5 21.5 7 18 2Z" stroke="#E5BE6A" strokeWidth="1.4" />
      <path d="M18 17C12.5 15 9 11 7 6C11.5 6.8 15 10.5 18 17Z" stroke="#E5BE6A" strokeWidth="1.3" />
      <path d="M18 17C23.5 15 27 11 29 6C24.5 6.8 21 10.5 18 17Z" stroke="#E5BE6A" strokeWidth="1.3" />
      <path d="M18 17C10.5 17 5.5 15 2 11.5C6.5 10.8 12.2 13 18 17Z" stroke="#E5BE6A" strokeWidth="1.1" />
      <path d="M18 17C25.5 17 30.5 15 34 11.5C29.5 10.8 23.8 13 18 17Z" stroke="#E5BE6A" strokeWidth="1.1" />
    </svg>
  );
}

function GopuramArch({ mood }) {
  const clipId = `arch-${mood.id}`;
  return (
    <a href="#rack" className="gopuram-card" aria-label={mood.title}>
      <div className="gopuram-frame">
        <svg viewBox="0 0 220 320" className="gopuram-svg" aria-hidden="true">
          <defs>
            <clipPath id={clipId}>
              <path d="M110 26 C110 42 88 58 64 76 C34 98 16 122 16 154 L16 306 L204 306 L204 154 C204 122 186 98 156 76 C132 58 110 42 110 26 Z" />
            </clipPath>
          </defs>
          {/* Subtle inner drop base */}
          <rect x="14" y="150" width="192" height="158" rx="4" fill="#f3eee6" opacity="0.6" />
          {/* Image inside temple arch */}
          <image
            href={mood.img}
            x="10"
            y="22"
            width="200"
            height="290"
            preserveAspectRatio="xMidYMin slice"
            clipPath={`url(#${clipId})`}
          />
          {/* Temple gold border + gopuram finial */}
          <path
            d="M110 26 C110 42 88 58 64 76 C34 98 16 122 16 154 L16 306 L204 306 L204 154 C204 122 186 98 156 76 C132 58 110 42 110 26 Z"
            fill="none"
            stroke="#C9963B"
            strokeWidth="2.4"
          />
          <line x1="110" y1="6" x2="110" y2="26" stroke="#C9963B" strokeWidth="2.4" />
          <circle cx="110" cy="7" r="3" fill="#D8A74A" />
          <circle cx="110" cy="18" r="4.5" fill="#C9963B" />
          <path d="M101 26 Q110 21 119 26" fill="none" stroke="#C9963B" strokeWidth="2" />
        </svg>
      </div>
      <span className="gopuram-label">{mood.title}</span>
    </a>
  );
}

function SilkTiltCard({ card, idx, liked, onToggleLike, onAdd }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const arcOffset = idx - Math.floor(SILK_CARDS.length / 2);
  const baseRot = arcOffset * 3.8;
  const baseY = Math.abs(arcOffset) * 14;

  function onMove(e) {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: -py * 16, ry: px * 16 });
  }

  return (
    <article
      className="silk-card"
      style={{
        background: card.bg,
        color: card.text,
        transform: `translateY(${baseY}px) rotate(${baseRot}deg) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <div className="silk-card-title">{card.title}</div>
      <img src={card.img} alt={card.title} className="silk-card-model" loading="lazy" decoding="async" />
      <button
        type="button"
        className={`silk-card-heart ${liked ? 'liked' : ''}`}
        aria-label={`Save ${card.title}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleLike(card.id, { id: card.id, name: card.title, price: card.price, img: card.img });
        }}
      >
        <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
      </button>
      <span className="silk-card-price">{fmtINR(card.price)}</span>
      <button
        type="button"
        className="silk-card-add"
        aria-label={`Add ${card.title} to bag`}
        onClick={(e) => {
          e.stopPropagation();
          onAdd({ id: card.id, name: card.title, price: card.price, img: card.img });
        }}
      >
        <Plus size={18} />
      </button>
    </article>
  );
}

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Shopping state
  const [bag, setBag] = useState([]);
  const [wishlist, setWishlist] = useState({});
  const [bagOpen, setBagOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);
  const [storeBooked, setStoreBooked] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [storeMeta, setStoreMeta] = useState({
    brand: SITE_CONFIG.brand,
    subBrand: SITE_CONFIG.subBrand,
    phone: SITE_CONFIG.flagship.phone,
  });
  const [rackCatalog, setRackCatalog] = useState(RACK_ITEMS);
  const [newRackItem, setNewRackItem] = useState({ name: '', price: '', cat: 'sarees' });
  const [toast, setToast] = useState('');

  // Curtain reveal & hero slides
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [curtainVisible, setCurtainVisible] = useState(true);
  const [heroIdx, setHeroIdx] = useState(0);

  // Seer Varisai (Three silks, one weave)
  const [selectedWeaveIds, setSelectedWeaveIds] = useState(['sv-1', 'sv-3', 'sv-4']);
  const [focusedWeaveId, setFocusedWeaveId] = useState('sv-4');
  const [weaveSavedMsg, setWeaveSavedMsg] = useState('');
  const [showHotspots, setShowHotspots] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState(null);

  // Try the Look carousel
  const [lookIdx, setLookIdx] = useState(6); // Default: 7 of 8 · Ivory Elephant
  const lookDragStart = useRef(null);

  // The Rack
  const [rackCat, setRackCat] = useState('sarees');
  const [hoveredHanger, setHoveredHanger] = useState(RACK_ITEMS[0]);
  const [activeRackId, setActiveRackId] = useState(null);
  const [rackSide, setRackSide] = useState('front');
  const [rackSize, setRackSize] = useState('');
  const [showAvail, setShowAvail] = useState(false);

  // Muse Film
  const [soundOn, setSoundOn] = useState(false);

  // Muse Reels
  const [reelIdx, setReelIdx] = useState(3); // Default: REEL 04 · Pachai Pattu
  const [reelPaused, setReelPaused] = useState(false);
  const [reelProg, setReelProg] = useState(18);
  const [reelModal, setReelModal] = useState(null);

  // Bridal Carousel
  const [bridalIdx, setBridalIdx] = useState(3); // Default: Manjal Kalyanam Pattu

  const toastTimer = useRef(null);
  function showToast(msg) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2500);
  }

  useEffect(() => {
    const t1 = setTimeout(() => setCurtainOpen(true), 120);
    const t2 = setTimeout(() => setCurtainVisible(false), 750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    const checkVisible = () => {
      const vh = window.innerHeight || 900;
      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh - 20) {
          el.classList.add('in-view');
        }
      });
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01 }
    );
    els.forEach((el) => io.observe(el));
    checkVisible();
    window.addEventListener('scroll', checkVisible, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', checkVisible);
    };
  }, []);

  useEffect(() => {
    if (HERO_SLIDES.length <= 1) return;
    const t = setInterval(() => {
      setHeroIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const ids = NAV_ITEMS.map((item) => item.id);
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= 240 && r.bottom >= 240) {
          setActiveNav(id);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Auto-advance Muse Reels progress bar
  useEffect(() => {
    if (reelPaused || reelModal) return;
    const t = setInterval(() => {
      setReelProg((p) => {
        if (p >= 100) {
          setReelIdx((i) => (i + 1) % MUSE_REELS.length);
          return 0;
        }
        return p + 1.6;
      });
    }, 100);
    return () => clearInterval(t);
  }, [reelPaused, reelModal]);

  // Bag / Wishlist helpers
  function addToBag(item) {
    setBag((prev) => {
      const idx = prev.findIndex((p) => p.id === item.id);
      if (idx >= 0) {
        return prev.map((p, i) => (i === idx ? { ...p, qty: p.qty + 1 } : p));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    showToast(`Added ${item.name} to bag`);
  }

  function updateQty(id, delta) {
    setBag((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, qty: p.qty + delta } : p))
        .filter((p) => p.qty > 0)
    );
  }

  function toggleLike(id, item) {
    setWishlist((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
        showToast('Removed from wishlist');
      } else {
        next[id] = item;
        showToast(`Saved ${item.name} to wishlist`);
      }
      return next;
    });
  }

  const totalBagCount = bag.reduce((s, p) => s + p.qty, 0);
  const totalBagPrice = bag.reduce((s, p) => s + p.price * p.qty, 0);
  const wishItems = Object.values(wishlist);

  // Try the Look computed pieces
  const currentLook = STYLED_LOOKS[lookIdx];
  const lookPieces = useMemo(() => {
    const l = currentLook;
    return [
      { id: `${l.id}-saree`, brand: `${SITE_CONFIG.brand} · SAREE`, name: l.saree.name, price: l.saree.price, img: l.saree.img },
      { id: `${l.id}-blouse`, brand: `${SITE_CONFIG.brand} · BLOUSE`, name: l.blouse.name, price: l.blouse.price, img: l.blouse.img },
      ...l.jewelry.map((j) => ({ id: `${l.id}-${j.key}`, ...j })),
    ];
  }, [currentLook]);

  const bundleRaw = lookPieces.reduce((s, p) => s + p.price, 0);
  const bundleFinal = Math.round(bundleRaw * 0.9);

  function addFullLook() {
    lookPieces.forEach((p) => {
      setBag((prev) => {
        const idx = prev.findIndex((x) => x.id === p.id);
        if (idx >= 0) return prev.map((x, i) => (i === idx ? { ...x, qty: x.qty + 1 } : x));
        return [...prev, { ...p, qty: 1 }];
      });
    });
    showToast(`Full ${currentLook.name} look (6 pieces · 10% off) added to bag`);
    setBagOpen(true);
  }

  // Rack computed
  const filteredRack = useMemo(
    () => rackCatalog.filter((it) => it.cats.includes(rackCat)),
    [rackCat, rackCatalog]
  );
  const activeRackItem = activeRackId ? rackCatalog.find((x) => x.id === activeRackId) : null;

  function stepRackItem(delta) {
    if (!activeRackItem) return;
    const idx = filteredRack.findIndex((x) => x.id === activeRackItem.id);
    const nextIdx = (idx + delta + filteredRack.length) % filteredRack.length;
    setActiveRackId(filteredRack[nextIdx].id);
    setRackSide('front');
    setRackSize('');
    setShowAvail(false);
  }

  const tickerContent = [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS];
  const activeHero = HERO_SLIDES[heroIdx] || HERO_SLIDES[0];

  // Seer Varisai bundle helpers
  const romanNumerals = ['I', 'II', 'III'];
  const selectedWeaveSilks = selectedWeaveIds
    .map((id) => SEER_VARISAI_DATA.silks.find((s) => s.id === id))
    .filter(Boolean);
  const focusedWeaveSilk =
    SEER_VARISAI_DATA.silks.find((s) => s.id === focusedWeaveId) ||
    selectedWeaveSilks[selectedWeaveSilks.length - 1] ||
    SEER_VARISAI_DATA.silks[0];
  const weaveRawTotal = selectedWeaveSilks.reduce((sum, s) => sum + s.price, 0);
  const weaveDiscountTotal = Math.round(weaveRawTotal * (1 - SEER_VARISAI_DATA.discountRate));

  function toggleWeaveSilk(silkId) {
    setWeaveSavedMsg('');
    setFocusedWeaveId(silkId);
    setSelectedWeaveIds((prev) => {
      if (prev.includes(silkId)) {
        return prev.filter((id) => id !== silkId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), silkId];
      }
      return [...prev, silkId];
    });
  }

  function addWeaveBundleToBag() {
    if (selectedWeaveSilks.length === 0) return;
    const savedAmt = weaveRawTotal - weaveDiscountTotal;
    const bundleName = `Seer Varisai (${selectedWeaveSilks.map((s) => s.name).join(' + ')})`;
    addToBag({
      id: `weave-${selectedWeaveSilks.map((s) => s.id).join('-')}`,
      name: bundleName,
      price: weaveDiscountTotal,
      img: selectedWeaveSilks[0].img,
    });
    setWeaveSavedMsg(`Woven and in your bag. You saved ${fmtINR(savedAmt)}.`);
    setSelectedWeaveIds([]);
  }

  return (
    <div className="nool-app">
      {curtainVisible && (
        <div className={`curtain-overlay ${curtainOpen ? 'open' : ''}`} aria-hidden="true">
          <div className="curtain-drape">
            <div className="curtain-brand">
              <LotusCrest />
              <span>{SITE_CONFIG.brand}</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Glass Pill Navbar */}
      <header className="nool-nav-wrap w-full ">
        <nav className={`nool-nav flex justify-center ${scrolled ? 'scrolled' : ''}`} aria-label="Main navigation">
          <a href="#home" className="nool-logo ">
            <LotusCrest />
            <span className="nool-logo-word">{storeMeta.brand}</span>
            <span className="nool-logo-sub">{storeMeta.subBrand}</span>
          </a>

          <div className="nool-nav-links">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={activeNav === item.id ? 'active' : ''}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="nool-nav-actions">
            <button type="button" className="icon-pill-btn" aria-label="Wishlist" onClick={() => setWishOpen(true)}>
              <Heart size={16} />
              {wishItems.length > 0 && <span className="pill-badge">{wishItems.length}</span>}
            </button>
            <button type="button" className="icon-pill-btn" aria-label="Shopping bag" onClick={() => setBagOpen(true)}>
              <ShoppingBag size={16} />
              {totalBagCount > 0 && <span className="pill-badge">{totalBagCount}</span>}
            </button>
            <button type="button" className="visit-store-btn" onClick={() => { setStoreBooked(false); setStoreOpen(true); }}>
              <span>Visit the Store</span>
              <span className="arrow-disc"><ArrowRight size={15} /></span>
            </button>
            <button
              type="button"
              className={`nool-burger ${mobileOpen ? 'open' : ''}`}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        <div className={`nool-mobile-menu ${mobileOpen ? 'open' : ''}`} aria-hidden={!mobileOpen}>
          {NAV_ITEMS.map((item, idx) => (
            <a
              key={item.id}
              href={item.href}
              style={{ transitionDelay: mobileOpen ? `${idx * 35}ms` : '0ms' }}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            style={{ transitionDelay: mobileOpen ? `${NAV_ITEMS.length * 35}ms` : '0ms' }}
            onClick={() => { setMobileOpen(false); setStoreOpen(true); }}
          >
            {SITE_CONFIG.visitButtonLabel} →
          </button>
        </div>
      </header>

      <main>
        {/* 1. HERO SHOWROOM */}
        <section className="nool-hero" id="home">
          <img
            src={activeHero.img}
            alt={activeHero.alt}
            className="nool-hero-bg"
            fetchPriority="high"
            decoding="async"
          />
          <div className="nool-hero-scrim" aria-hidden="true" />

          <div className="nool-hero-content hero-animate" key={activeHero.id}>
            <div className="hero-badge-pill">
              <span className="hero-badge-dot" />
              {activeHero.badge}
            </div>
            <h1>{activeHero.title}</h1>
            <p>{activeHero.subtitle}</p>
            <div className="hero-cta-row">
              <a href={activeHero.primaryCta.href} className="btn-maroon-pill">
                <span>{activeHero.primaryCta.label}</span>
                <span className="arrow-disc"><ArrowUpRight size={16} /></span>
              </a>
              <a href={activeHero.secondaryCta.href} className="btn-ivory-pill">
                <span>{activeHero.secondaryCta.label}</span>
                <span className="arrow-disc"><ArrowUpRight size={16} /></span>
              </a>
            </div>
          </div>

          <div className="hero-slide-dots" aria-label="Hero slides">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={`hero-slide-dot ${idx === heroIdx ? 'active' : ''}`}
                aria-label={`Show slide ${idx + 1}: ${s.title}`}
                onClick={() => setHeroIdx(idx)}
              />
            ))}
          </div>

          <div className="nool-ticker" aria-label="Showroom highlights">
            <div className="nool-ticker-track">
              {tickerContent.map((it, i) => (
                <React.Fragment key={i}>
                  <span>
                    <strong>{it.label}</strong>
                    {it.desc}
                  </span>
                  <span className="nool-diamond">◆</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>

        {/* 2. SIX MOODS (TEMPLE ARCHES) */}
        <section className="moods-section" id="moods">
          <div className="moods-container">
            <div className="moods-head" data-reveal>
              <div>
                <div className="eyebrow">{SECTION_COPY.moods.eyebrow}</div>
                <h2>
                  {SECTION_COPY.moods.titleStart}
                  <span className="gradient-text">{SECTION_COPY.moods.titleAccent}</span>
                </h2>
              </div>
              <p>{SECTION_COPY.moods.subtitle}</p>
            </div>
            <div className="moods-grid">
              {SIX_MOODS.map((m) => (
                <GopuramArch key={m.id} mood={m} />
              ))}
            </div>
          </div>
        </section>

        {/* 3. TRY THE LOOK */}
        <section className="look-section" id="try-look">
          <div className="look-layout">
            <div className="look-stage-col">
              <div className="eyebrow">STYLED HEAD TO TOE</div>
              <h2>
                Try the <span>Look.</span>
              </h2>
              <p className="look-sub">Eight looks, styled head to toe. Tap a look to see the pieces.</p>

              <div
                className="look-carousel"
                onPointerDown={(e) => { lookDragStart.current = e.clientX; }}
                onPointerUp={(e) => {
                  if (lookDragStart.current === null) return;
                  const dx = e.clientX - lookDragStart.current;
                  if (dx > 45) setLookIdx((i) => (i - 1 + STYLED_LOOKS.length) % STYLED_LOOKS.length);
                  else if (dx < -45) setLookIdx((i) => (i + 1) % STYLED_LOOKS.length);
                  lookDragStart.current = null;
                }}
              >
                {STYLED_LOOKS.map((look, i) => {
                  let d = i - lookIdx;
                  const half = STYLED_LOOKS.length / 2;
                  if (d > half) d -= STYLED_LOOKS.length;
                  if (d < -half) d += STYLED_LOOKS.length;
                  const abs = Math.abs(d);
                  if (abs > 3) return null;
                  const tx = d * 215;
                  const scale = d === 0 ? 1.05 : Math.max(0.68, 0.9 - abs * 0.1);
                  const blur = d === 0 ? 0 : abs === 1 ? 0.6 : 4;
                  const opacity = d === 0 ? 1 : abs === 1 ? 0.92 : abs === 2 ? 0.65 : 0.35;
                  return (
                    <div
                      key={look.id}
                      role="button"
                      tabIndex={0}
                      className="look-model"
                      aria-label={`View ${look.name} look`}
                      style={{
                        transform: `translateX(${tx}px) scale(${scale})`,
                        filter: blur ? `blur(${blur}px)` : 'none',
                        opacity,
                        zIndex: 10 - abs,
                      }}
                      onClick={() => setLookIdx(i)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setLookIdx(i); }}
                    >
                      <img src={look.img} alt={look.name} />
                      {d === 0 && (
                        <button
                          type="button"
                          className={`look-view-toggle ${showHotspots ? 'active' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowHotspots((v) => !v);
                            setActiveHotspot(null);
                          }}
                        >
                          {showHotspots ? 'Hide' : 'View'}
                        </button>
                      )}
                      {d === 0 && showHotspots && LOOK_HOTSPOTS.map((spot) => {
                        const piece = lookPieces[spot.idx];
                        const isSpotActive = activeHotspot === spot.idx;
                        return (
                          <button
                            key={spot.num}
                            type="button"
                            className={`look-hotspot-pin ${isSpotActive ? 'active' : ''}`}
                            style={{ left: spot.x, top: spot.y }}
                            aria-label={piece ? `${piece.name} ${fmtINR(piece.price)}` : `Piece ${spot.num}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveHotspot(isSpotActive ? null : spot.idx);
                            }}
                          >
                            {spot.num}
                            {isSpotActive && piece && (
                              <span className="look-hotspot-tip">
                                {piece.name}
                                <strong>{fmtINR(piece.price)}</strong>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              <div className="look-footer-bar">
                <div className="look-progress-wrap">
                  <button
                    type="button"
                    className="circle-arrow-btn"
                    aria-label="Previous look"
                    onClick={() => setLookIdx((i) => (i - 1 + STYLED_LOOKS.length) % STYLED_LOOKS.length)}
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <div className="look-seg-bar">
                    {STYLED_LOOKS.map((l, i) => (
                      <span key={l.id} className={`look-seg ${i === lookIdx ? 'active' : ''}`} />
                    ))}
                  </div>
                  <span className="look-counter-text">
                    {lookIdx + 1} of {STYLED_LOOKS.length} · {currentLook.name}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className="look-hint">• Scroll or drag</span>
                  <button
                    type="button"
                    className="circle-arrow-btn"
                    aria-label="Next look"
                    onClick={() => setLookIdx((i) => (i + 1) % STYLED_LOOKS.length)}
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Right panel: In this look */}
            <aside className="look-panel" aria-label="In this look">
              <div className="look-panel-head">In this look</div>
              <div className="look-items">
                {lookPieces.map((piece, idx) => {
                  const isLiked = Boolean(wishlist[piece.id]);
                  return (
                    <div key={piece.id} className="look-item-row">
                      <div className="look-item-thumb">
                        <img src={piece.img} alt={piece.name} />
                        <span className="look-item-num">{idx + 1}</span>
                      </div>
                      <div className="look-item-info">
                        <small>{piece.brand}</small>
                        <strong>{piece.name}</strong>
                        <span>{fmtINR(piece.price)}</span>
                      </div>
                      <div className="look-item-btns">
                        <button
                          type="button"
                          className={`tiny-icon-btn ${isLiked ? 'liked' : ''}`}
                          aria-label={`Wishlist ${piece.name}`}
                          onClick={() => toggleLike(piece.id, piece)}
                        >
                          <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          className="tiny-icon-btn"
                          aria-label={`Add ${piece.name}`}
                          onClick={() => addToBag(piece)}
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bundle-box">
                <div className="bundle-top">
                  <div>
                    <strong>Complete the look</strong>
                    <small>Bundle all 6 pieces · save 10%</small>
                  </div>
                  <div className="bundle-prices">
                    <s>{fmtINR(bundleRaw)}</s>
                    <span>{fmtINR(bundleFinal)}</span>
                  </div>
                </div>
                <div className="bundle-cta-row">
                  <button type="button" className="bundle-cta-btn" onClick={addFullLook}>
                    <span>Add full look to bag</span>
                    <span className="arrow-disc"><ShoppingBag size={15} /></span>
                  </button>
                  <button
                    type="button"
                    className="circle-arrow-btn"
                    aria-label="Save full look"
                    onClick={() =>
                      toggleLike(currentLook.id, {
                        id: currentLook.id,
                        name: `${currentLook.name} Full Look`,
                        price: bundleFinal,
                        img: currentLook.img,
                      })
                    }
                  >
                    <Heart size={15} fill={wishlist[currentLook.id] ? '#c21d38' : 'none'} color={wishlist[currentLook.id] ? '#c21d38' : 'currentColor'} />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Maroon divider ticker */}
        <div className="nool-ticker" aria-hidden="true">
          <div className="nool-ticker-track">
            {tickerContent.map((it, i) => (
              <React.Fragment key={i}>
                <span>
                  <strong>{it.label}</strong>
                  {it.desc}
                </span>
                <span className="nool-diamond">◆</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* 4. PICK A SILK */}
        <section className="pick-section" id="pick-silk">
          <div className="pick-head">
            <h2>
              {SECTION_COPY.pickSilk.titleStart}
              <span>{SECTION_COPY.pickSilk.titleAccent}</span>
            </h2>
            <p>{SECTION_COPY.pickSilk.subtitle}</p>
          </div>
          <div className="silk-arc-track">
            {SILK_CARDS.map((card, i) => (
              <SilkTiltCard
                key={card.id}
                card={card}
                idx={i}
                liked={Boolean(wishlist[card.id])}
                onToggleLike={toggleLike}
                onAdd={addToBag}
              />
            ))}
          </div>
        </section>

        {/* 5. THE RACK */}
        <section className="rack-section" id="rack">
          <div className="rack-header">
            <div className="eyebrow centered">{SECTION_COPY.rack.eyebrow}</div>
            <h2>
              {SECTION_COPY.rack.titleStart}
              <span className="gradient-text">{SECTION_COPY.rack.titleAccent}</span>
            </h2>
          </div>

          <div className="rack-chips" role="tablist" aria-label="Filter collection">
            {RACK_CATEGORIES.map((cat) => {
              const count = RACK_ITEMS.filter((x) => x.cats.includes(cat.id)).length;
              return (
                <button
                  type="button"
                  key={cat.id}
                  className={`rack-chip ${rackCat === cat.id ? 'active' : ''}`}
                  onClick={() => {
                    setRackCat(cat.id);
                    const first = RACK_ITEMS.find((x) => x.cats.includes(cat.id));
                    if (first) setHoveredHanger(first);
                  }}
                >
                  <span>{cat.label}</span>
                  <span className="chip-count">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="rail-stage">
            <div className="chrome-rod" aria-hidden="true" />
            <div className="hangers-row">
              {filteredRack.map((item, idx) => (
                <button
                  type="button"
                  key={`${rackCat}-${item.id}`}
                  className="hanger-item"
                  style={{ animationDelay: `${idx * 45}ms` }}
                  aria-label={`Inspect ${item.name}`}
                  onMouseEnter={() => setHoveredHanger(item)}
                  onFocus={() => setHoveredHanger(item)}
                  onClick={() => {
                    setActiveRackId(item.id);
                    setRackSide('front');
                    setRackSize('');
                    setShowAvail(false);
                  }}
                >
                  <img src={item.img} alt={item.name} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
            <div className="hanger-caption">
              {hoveredHanger ? (
                <>
                  {hoveredHanger.name}
                  <span>· {fmtINR(hoveredHanger.price)}.00</span>
                </>
              ) : null}
            </div>
          </div>

          <div className="rack-foot-meta">
            <span>{SECTION_COPY.rack.footerLeft} · {filteredRack.length} PIECES</span>
            <span>{SECTION_COPY.rack.footerRight}</span>
          </div>
        </section>

        {/* 6B. DRAPED IN DEVOTION. WORN IN LIGHT. */}
        <section className="devotion-section" id="devotion">
          <div className="devotion-head" data-reveal>
            <div>
              <div className="eyebrow">{DEVOTION_SECTION.eyebrow}</div>
              <h2>
                {DEVOTION_SECTION.titleStart}
                <span className="gradient-text">{DEVOTION_SECTION.titleAccent}</span>
              </h2>
            </div>
          </div>

          <div className="devotion-rail">
            {DEVOTION_SECTION.cards.map((card) => (
              <article className="devotion-card" key={card.id}>
                <img src={card.img} alt={card.name} loading="lazy" />
                <div className="devotion-card-scrim" aria-hidden="true" />
                <span className="devotion-num">{card.num}</span>
                <div className="devotion-card-body">
                  <div className="devotion-cat">{card.category}</div>
                  <h3>{card.name}</h3>
                  <p>{card.desc}</p>
                  <div className="devotion-card-foot">
                    <span className="devotion-price">{fmtINR(card.price)}</span>
                    <button
                      type="button"
                      className="devotion-add-btn"
                      onClick={() => addToBag(card)}
                    >
                      ADD TO CART <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="devotion-marquee" aria-hidden="true">
            <div className="devotion-marquee-track">
              {[...DEVOTION_SECTION.marqueeItems, ...DEVOTION_SECTION.marqueeItems, ...DEVOTION_SECTION.marqueeItems].map(
                (text, i) => (
                  <React.Fragment key={i}>
                    <span>{text}</span>
                    <span>✦</span>
                  </React.Fragment>
                )
              )}
            </div>
          </div>

          <div className="devotion-actions">
            <button type="button" className="btn-maroon-pill" onClick={() => setBagOpen(true)}>
              <span>View cart · {totalBagCount}</span>
              <span className="arrow-disc"><ShoppingBag size={14} /></span>
            </button>
            <a href={DEVOTION_SECTION.secondaryCta.href} className="btn-ivory-pill">
              <span>{DEVOTION_SECTION.secondaryCta.label}</span>
              <span className="arrow-disc"><ArrowUpRight size={14} /></span>
            </a>
          </div>
        </section>

        {/* 7. THE MUSE FILM */}
        <section className="muse-film-section" id="muse-film">
          <div className="muse-film-grid">
            <div className="scroll-col-wrap" aria-hidden="true">
              <div className="scroll-col-track up">
                {[...LEFT_MUSE_COLUMN, ...LEFT_MUSE_COLUMN].map((src, i) => (
                  <img src={src} alt="" key={i} />
                ))}
              </div>
            </div>

            <div className="muse-film-center">
              <div className="eyebrow centered">{SECTION_COPY.museFilm.eyebrow}</div>
              <h2>
                {SECTION_COPY.museFilm.titleStart}
                <span className="gradient-text">{SECTION_COPY.museFilm.titleAccent}</span>
              </h2>
              <div className="gold-frame-box">
                <span className="corner-bracket cb-tl" />
                <span className="corner-bracket cb-tr" />
                <span className="corner-bracket cb-bl" />
                <span className="corner-bracket cb-br" />
                <div className="film-viewport">
                  <img
                    src={SECTION_COPY.museFilm.posterImg}
                    alt={SECTION_COPY.museFilm.posterAlt}
                  />
                  <button
                    type="button"
                    className="sound-pill"
                    onClick={() => {
                      setSoundOn((s) => !s);
                      showToast(soundOn ? 'Ambient sound muted' : 'Playing temple tanpura ambiance (visual preview)');
                    }}
                  >
                    <span className={`eq-bars ${soundOn ? 'playing' : ''}`}>
                      <i /><i /><i />
                    </span>
                    {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
                    <span>{soundOn ? 'SOUND ON' : 'SOUND OFF'}</span>
                  </button>
                </div>
              </div>

              <a href="#rack" className="btn-maroon-pill">
                <span>Purchase the Collection</span>
                <span className="arrow-disc"><ArrowUpRight size={16} /></span>
              </a>
            </div>

            <div className="scroll-col-wrap" aria-hidden="true">
              <div className="scroll-col-track down">
                {[...RIGHT_MUSE_COLUMN, ...RIGHT_MUSE_COLUMN].map((src, i) => (
                  <img src={src} alt="" key={i} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8. THE MUSE REELS (3D CURVED ARC) */}
        <section className="reels-section" id="reels">
          <div className="reels-head">
            <div>
              <div className="eyebrow">{SECTION_COPY.reels.eyebrow}</div>
              <h2>
                {SECTION_COPY.reels.titleStart}
                <span className="gradient-text">{SECTION_COPY.reels.titleAccent}</span>
              </h2>
            </div>
            <div className="reels-head-right">
              <p>{SECTION_COPY.reels.subtitle}</p>
              <div className="reels-controls">
                <button
                  type="button"
                  className="circle-arrow-btn"
                  aria-label="Previous reel"
                  onClick={() => { setReelIdx((i) => (i - 1 + MUSE_REELS.length) % MUSE_REELS.length); setReelProg(0); }}
                >
                  <ArrowLeft size={15} />
                </button>
                <button
                  type="button"
                  className="reels-pause-btn"
                  aria-label={reelPaused ? 'Play reels' : 'Pause reels'}
                  onClick={() => setReelPaused((p) => !p)}
                >
                  {reelPaused ? <Play size={14} /> : <Pause size={14} />}
                </button>
                <button
                  type="button"
                  className="circle-arrow-btn"
                  aria-label="Next reel"
                  onClick={() => { setReelIdx((i) => (i + 1) % MUSE_REELS.length); setReelProg(0); }}
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>

          <div className="reels-stage">
            {MUSE_REELS.map((reel, i) => {
              let d = i - reelIdx;
              const half = Math.floor(MUSE_REELS.length / 2);
              if (d > half) d -= MUSE_REELS.length;
              if (d < -half) d += MUSE_REELS.length;
              const abs = Math.abs(d);
              const tx = d * 248;
              const rotY = -d * 18;
              const scale = d === 0 ? 1.04 : Math.max(0.76, 0.94 - abs * 0.1);
              const ty = abs * 14;
              return (
                <button
                  type="button"
                  key={reel.id}
                  className="reel-card"
                  style={{
                    transform: `translate3d(${tx}px, ${ty}px, ${-abs * 80}px) rotateY(${rotY}deg) scale(${scale})`,
                    opacity: abs > 2 ? 0 : 1 - abs * 0.14,
                    zIndex: 10 - abs,
                  }}
                  onClick={() => {
                    if (d === 0) setReelModal(reel);
                    else { setReelIdx(i); setReelProg(0); }
                  }}
                >
                  <img src={reel.img} alt={reel.title} />
                  <div className="reel-scrim" />
                  <div className="reel-top">
                    <span className="reel-rec">{reel.num}</span>
                    <span>{reel.duration}</span>
                  </div>
                  {d === 0 && (
                    <span className="reel-play-center" aria-hidden="true">
                      <Play size={22} fill="currentColor" />
                    </span>
                  )}
                  <div className="reel-bottom">
                    <small>{reel.fabric}</small>
                    <strong>{reel.title}</strong>
                    <span>{reel.location}</span>
                    {d === 0 && (
                      <div className="reel-prog">
                        <i style={{ width: `${reelProg}%` }} />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 9. THE BRIDAL COLLECTION */}
        <section className="bridal-section" id="bridal">
          <div className="eyebrow centered">FOR THE MUHURTHAM AND EVERY VOW AFTER</div>
          <h2>
            The Bridal <span>Collection</span>
          </h2>

          <div className="bridal-stage">
            {BRIDAL_CARDS.map((card, i) => {
              let d = i - bridalIdx;
              const half = Math.floor(BRIDAL_CARDS.length / 2);
              if (d > half) d -= BRIDAL_CARDS.length;
              if (d < -half) d += BRIDAL_CARDS.length;
              const abs = Math.abs(d);
              if (abs > 3) return null;
              const tx = d * 246;
              const ty = abs * abs * 14;
              const rot = d * 9;
              const scale = d === 0 ? 1.05 : Math.max(0.68, 0.92 - abs * 0.1);
              return (
                <button
                  type="button"
                  key={card.id}
                  className={`bridal-arch-card ${d === 0 ? 'is-center' : ''}`}
                  style={{
                    transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`,
                    opacity: d === 0 ? 1 : Math.max(0.32, 0.9 - abs * 0.2),
                    zIndex: 10 - abs,
                  }}
                  onClick={() => setBridalIdx(i)}
                  aria-label={card.name}
                >
                  <img src={card.img} alt={card.name} loading="lazy" decoding="async" />
                  {card.discount && <span className="bridal-discount">{card.discount}</span>}
                </button>
              );
            })}
          </div>

          <div className="bridal-meta">
            <h3>{BRIDAL_CARDS[bridalIdx].name}</h3>
            <p>{BRIDAL_CARDS[bridalIdx].meta}</p>
            <div className="bridal-price">{fmtINR(BRIDAL_CARDS[bridalIdx].price)}</div>
            <div className="bridal-actions">
              <button
                type="button"
                className="circle-arrow-btn"
                aria-label="Previous bridal saree"
                onClick={() => setBridalIdx((i) => (i - 1 + BRIDAL_CARDS.length) % BRIDAL_CARDS.length)}
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                className="bridal-cart-btn"
                onClick={() => addToBag(BRIDAL_CARDS[bridalIdx])}
              >
                Add to cart
              </button>
              <button
                type="button"
                className="circle-arrow-btn"
                aria-label="Save bridal saree"
                onClick={() => toggleLike(BRIDAL_CARDS[bridalIdx].id, BRIDAL_CARDS[bridalIdx])}
              >
                <Heart
                  size={15}
                  fill={wishlist[BRIDAL_CARDS[bridalIdx].id] ? '#c21d38' : 'none'}
                  color={wishlist[BRIDAL_CARDS[bridalIdx].id] ? '#c21d38' : 'currentColor'}
                />
              </button>
              <button
                type="button"
                className="circle-arrow-btn"
                aria-label="Next bridal saree"
                onClick={() => setBridalIdx((i) => (i + 1) % BRIDAL_CARDS.length)}
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* 10. THREE SILKS, ONE WEAVE (SEER VARISAI) */}
        {/* <section className="weave-section" id="weave">
          <div className="weave-inner">
            <div className="weave-top-bar">
              <span>{SEER_VARISAI_DATA.leftLabel}</span>
              <span>{selectedWeaveSilks.length} / 3 selected</span>
            </div>

            <div className="weave-head" data-reveal>
              {weaveSavedMsg && (
                <div className="weave-saved-pill">{weaveSavedMsg}</div>
              )}
              <div className="weave-eyebrow">{SEER_VARISAI_DATA.eyebrow}</div>
              <h2>
                {SEER_VARISAI_DATA.titleStart}
                <span>{SEER_VARISAI_DATA.titleAccent}</span>
              </h2>
            </div>

            <div className="weave-ribbon-stage" aria-hidden="true">
              <SilkWeaveCanvas silks={selectedWeaveSilks} />
            </div>

            <div className="weave-controls-grid">
              <div className="weave-slot-list">
                {romanNumerals.map((num, idx) => {
                  const silk = selectedWeaveSilks[idx];
                  return (
                    <div className="weave-slot-row" key={num}>
                      <span className="weave-roman">{num}</span>
                      {silk ? (
                        <>
                          <span className="weave-slot-name">{silk.name}</span>
                          <button
                            type="button"
                            className="weave-slot-remove"
                            aria-label={`Remove ${silk.name}`}
                            onClick={() => toggleWeaveSilk(silk.id)}
                          >
                            ×
                          </button>
                        </>
                      ) : (
                        <span className="weave-slot-name weave-slot-empty">Thread waiting</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="weave-center-picker">
                <div className="weave-center-label">{SEER_VARISAI_DATA.centerLabel}</div>
                <div className="weave-swatches">
                  {SEER_VARISAI_DATA.silks.map((silk) => {
                    const slotIdx = selectedWeaveIds.indexOf(silk.id);
                    const isSelected = slotIdx >= 0;
                    return (
                      <button
                        key={silk.id}
                        type="button"
                        className={`weave-swatch ${isSelected ? 'selected' : ''}`}
                        style={{ background: silk.swatchColor }}
                        aria-label={`${silk.name} ${fmtINR(silk.price)}`}
                        onClick={() => toggleWeaveSilk(silk.id)}
                      >
                        {isSelected ? romanNumerals[slotIdx] : ''}
                      </button>
                    );
                  })}
                </div>
                <div className="weave-active-meta">
                  <strong>{focusedWeaveSilk.name}</strong> · {fmtINR(focusedWeaveSilk.price)}
                </div>
              </div>

              <div className="weave-price-box">
                <div className="weave-price-numbers">
                  <span className="weave-old-price">{fmtINR(weaveRawTotal)}</span>
                  <span className="weave-new-price">{fmtINR(weaveDiscountTotal)}</span>
                </div>
                <button
                  type="button"
                  className="weave-cart-btn"
                  disabled={selectedWeaveSilks.length === 0}
                  onClick={addWeaveBundleToBag}
                >
                  <ShoppingBag size={16} />
                  <span>{SEER_VARISAI_DATA.ctaLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </section> */}
        {/* 11. STATIC PRICING FOR STORE BUYERS */}
        <section className="pricing-section" id="pricing">
          <div className="pricing-inner">
            <div className="pricing-head">
              <div className="eyebrow centered">{PRICING_SECTION.eyebrow}</div>
              <h2>
                {PRICING_SECTION.titleStart}
                <span>{PRICING_SECTION.titleAccent}</span>
              </h2>
              <p>{PRICING_SECTION.subtitle}</p>
            </div>
            <div className="pricing-grid">
              {PRICING_SECTION.plans.map((plan, idx) => (
                <article
                  key={plan.id}
                  className={`pricing-card ${idx === 1 ? 'featured' : ''}`}
                >
                  {plan.badge && <span className="pricing-badge">{plan.badge}</span>}
                  <h3>{plan.name}</h3>
                  <div className="pricing-price">{plan.price}</div>
                  <div className="pricing-period">{plan.period}</div>
                  <ul className="pricing-features">
                    {plan.features.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="bridal-cart-btn"
                    style={{ width: '100%' }}
                    onClick={() => {
                      setStoreBooked(false);
                      setStoreOpen(true);
                      showToast(`Selected ${plan.name} (${plan.price})`);
                    }}
                  >
                    {plan.cta}
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <div className="nool-footer-hero">
        <span className="nool-footer-hero-title">{SITE_CONFIG.footerHeadline}</span>
        <div className="nool-footer-hero-brand">
          <LotusCrest />
          <span className="nool-logo-word">{SITE_CONFIG.brand}</span>
          <span className="nool-logo-sub">{SITE_CONFIG.subBrand}</span>
        </div>
      </div>
      <footer className="nool-footer">
        <div className="nool-footer-grid">
          <div>
            <div className="nool-logo" style={{ alignItems: 'flex-start', marginBottom: 12 }}>
              <span className="nool-logo-word">{SITE_CONFIG.brand}</span>
              <span className="nool-logo-sub">{SITE_CONFIG.subBrand}</span>
            </div>
            <p>{SITE_CONFIG.tagline}</p>
          </div>
          <div>
            <h4>{SITE_CONFIG.flagship.title}</h4>
            <p>
              {SITE_CONFIG.flagship.addressLines[0]}
              <br />
              {SITE_CONFIG.flagship.addressLines[1]}
            </p>
            <p>{SITE_CONFIG.flagship.hours}</p>
          </div>
          <div>
            <h4>EXPLORE</h4>
            {NAV_ITEMS.map((item) => (
              <a key={item.id} href={item.href}>
                {item.label}
              </a>
            ))}
          </div>
          <div>
            <h4>CONNECT & VISIT</h4>
            <a href={SITE_CONFIG.instagramUrl} target="_blank" rel="noreferrer">
              Instagram · {SITE_CONFIG.handle}
            </a>
            <a href={SITE_CONFIG.threadsUrl} target="_blank" rel="noreferrer">
              Threads · {SITE_CONFIG.handle}
            </a>
            <a href={`tel:${SITE_CONFIG.flagship.phoneRaw}`}>
              Call · {SITE_CONFIG.flagship.phone}
            </a>
            <a href="#rack" onClick={(e) => { e.preventDefault(); setStoreOpen(true); }}>
              Book Store Visit
            </a>
            <a href="#admin" onClick={(e) => { e.preventDefault(); setAdminOpen(true); }}>
              Store Admin Panel
            </a>
          </div>
        </div>
        <div className="nool-footer-bottom">
          <span>{SITE_CONFIG.copyright}</span>
          <span>{SITE_CONFIG.credit}</span>
        </div>
      </footer>

      {/* 6. RACK DETAIL OVERLAY */}
      {activeRackItem && (
        <div className="rack-modal-backdrop" role="dialog" aria-modal="true" aria-label={activeRackItem.name}>
          <button type="button" className="rack-close-btn" onClick={() => setActiveRackId(null)}>
            CLOSE <X size={16} />
          </button>

          <div className="rack-detail-stage">
            <button type="button" className="circle-arrow-btn" aria-label="Previous piece" onClick={() => stepRackItem(-1)}>
              <ArrowLeft size={18} />
            </button>

            <div>
              <div className={`rack-detail-garment ${rackSide === 'back' ? 'is-back' : ''}`}>
                <img src={activeRackItem.img} alt={activeRackItem.name} />
              </div>

              <div className="rack-detail-info">
                <h3>{activeRackItem.name}</h3>
                <div className="rack-detail-price">{fmtINR(activeRackItem.price)}.00</div>

                <div className="fb-toggle">
                  <button type="button" className={rackSide === 'front' ? 'active' : ''} onClick={() => setRackSide('front')}>
                    FRONT
                  </button>
                  <button type="button" className={rackSide === 'back' ? 'active' : ''} onClick={() => setRackSide('back')}>
                    BACK
                  </button>
                </div>

                <div className="size-chips">
                  {['34', '36', '38', '40', '42'].map((sz) => (
                    <button
                      type="button"
                      key={sz}
                      className={`size-chip ${rackSize === sz ? 'active' : ''}`}
                      onClick={() => setRackSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                <div className="rack-buy-row">
                  <button
                    type="button"
                    className={`rack-select-btn ${rackSize ? 'ready' : ''}`}
                    onClick={() => {
                      if (!rackSize) {
                        showToast('Please select a blouse / tailoring size (34–42)');
                        return;
                      }
                      addToBag({
                        id: `${activeRackItem.id}-${rackSize}`,
                        name: `${activeRackItem.name} (Size ${rackSize})`,
                        price: activeRackItem.price,
                        img: activeRackItem.img,
                      });
                      setActiveRackId(null);
                    }}
                  >
                    {rackSize ? `ADD SIZE ${rackSize} TO BAG` : 'SELECT A SIZE'}
                  </button>
                  <button
                    type="button"
                    className="circle-arrow-btn"
                    aria-label="Save piece"
                    onClick={() => toggleLike(activeRackItem.id, activeRackItem)}
                  >
                    <Heart
                      size={16}
                      fill={wishlist[activeRackItem.id] ? '#c21d38' : 'none'}
                      color={wishlist[activeRackItem.id] ? '#c21d38' : 'currentColor'}
                    />
                  </button>
                </div>

                <button type="button" className="rack-avail-link" onClick={() => setShowAvail((v) => !v)}>
                  SEE AVAILABILITY
                </button>
                {showAvail && <div className="rack-avail-note">{activeRackItem.stock} · {activeRackItem.fabric}</div>}
              </div>
            </div>

            <button type="button" className="circle-arrow-btn" aria-label="Next piece" onClick={() => stepRackItem(1)}>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Shopping Bag Drawer */}
      {bagOpen && (
        <div className="drawer-backdrop" onClick={() => setBagOpen(false)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Shopping bag">
            <div className="drawer-head">
              <h3>Your Bag ({totalBagCount})</h3>
              <button type="button" className="circle-arrow-btn" onClick={() => setBagOpen(false)} aria-label="Close bag">
                <X size={16} />
              </button>
            </div>
            <div className="drawer-body">
              {bag.length === 0 ? (
                <p style={{ color: 'var(--muted)', textAlign: 'center', marginTop: 48 }}>
                  Your muslin bag is empty. Explore the rack or pick a silk drape.
                </p>
              ) : (
                bag.map((item) => (
                  <div key={item.id} className="drawer-item">
                    <img src={item.img} alt={item.name} loading="lazy" decoding="async" />
                    <div>
                      <strong>{item.name}</strong>
                      <small>{fmtINR(item.price)}</small>
                      <div className="qty-controls">
                        <button type="button" onClick={() => updateQty(item.id, -1)}>−</button>
                        <span>{item.qty}</span>
                        <button type="button" onClick={() => updateQty(item.id, 1)}>+</button>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="tiny-icon-btn"
                      onClick={() => updateQty(item.id, -item.qty)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>
            {bag.length > 0 && (
              <div className="drawer-foot">
                <div className="drawer-total">
                  <span>Subtotal</span>
                  <span>{fmtINR(totalBagPrice)}</span>
                </div>
                <button
                  type="button"
                  className="bundle-cta-btn"
                  style={{ width: '100%' }}
                  onClick={() => {
                    setBag([]);
                    setBagOpen(false);
                    showToast('Thank you! Demo order placed with complimentary zari pouch.');
                  }}
                >
                  <span>Proceed to Checkout</span>
                  <span className="arrow-disc"><ArrowRight size={15} /></span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Wishlist Drawer */}
      {wishOpen && (
        <div className="drawer-backdrop" onClick={() => setWishOpen(false)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Saved pieces">
            <div className="drawer-head">
              <h3>Saved Drapes ({wishItems.length})</h3>
              <button type="button" className="circle-arrow-btn" onClick={() => setWishOpen(false)} aria-label="Close wishlist">
                <X size={16} />
              </button>
            </div>
            <div className="drawer-body">
              {wishItems.length === 0 ? (
                <p style={{ color: 'var(--muted)', textAlign: 'center', marginTop: 48 }}>
                  Tap the heart on any silk or bridal drape to keep it here.
                </p>
              ) : (
                wishItems.map((it) => (
                  <div key={it.id} className="drawer-item">
                    <img src={it.img} alt={it.name} />
                    <div>
                      <strong>{it.name}</strong>
                      <small>{fmtINR(it.price)}</small>
                      <button
                        type="button"
                        className="rack-avail-link"
                        onClick={() => { addToBag(it); setWishOpen(false); setBagOpen(true); }}
                      >
                        MOVE TO BAG
                      </button>
                    </div>
                    <button type="button" className="tiny-icon-btn" onClick={() => toggleLike(it.id, it)} aria-label="Remove">
                      <X size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Visit the Store Modal */}
      {storeOpen && (
        <div className="modal-center-backdrop" onClick={() => setStoreOpen(false)}>
          <div className="store-modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <button
              type="button"
              className="circle-arrow-btn"
              style={{ position: 'absolute', top: 18, right: 18 }}
              onClick={() => setStoreOpen(false)}
              aria-label="Close modal"
            >
              <X size={16} />
            </button>
            <div className="eyebrow">{SECTION_COPY.storeModal.eyebrow}</div>
            <h3>{storeBooked ? SECTION_COPY.storeModal.confirmTitle : SECTION_COPY.storeModal.title}</h3>
            {storeBooked ? (
              <p>{SECTION_COPY.storeModal.confirmText}</p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStoreBooked(true);
                  showToast('Store visit appointment requested');
                }}
              >
                <p>{SECTION_COPY.storeModal.subtitle}</p>
                <input type="text" placeholder="Your full name" required />
                <input type="tel" placeholder="Phone number (+91 ...)" required />
                <input type="date" required />
                <button type="submit" className="bridal-cart-btn" style={{ width: '100%', marginTop: 6 }}>
                  Confirm Store Visit
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Reel Modal */}
      {reelModal && (
        <div className="modal-center-backdrop" onClick={() => setReelModal(null)}>
          <div className="reel-modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <img src={reelModal.img} alt={reelModal.title} />
            <div className="reel-scrim" />
            <button
              type="button"
              className="circle-arrow-btn"
              style={{ position: 'absolute', top: 16, right: 16, zIndex: 5 }}
              onClick={() => setReelModal(null)}
              aria-label="Close reel"
            >
              <X size={16} />
            </button>
            <div className="reel-top" style={{ paddingRight: 52 }}>
              <span className="reel-rec">{reelModal.num}</span>
              <span>{reelModal.duration}</span>
            </div>
            <div className="reel-bottom" style={{ paddingBottom: 12 }}>
              <small>{reelModal.fabric}</small>
              <strong style={{ fontSize: 26 }}>{reelModal.title}</strong>
              <span>{reelModal.location}</span>
              <p style={{ fontSize: 13, marginTop: 8, opacity: 0.92, lineHeight: 1.45 }}>
                “{reelModal.quote}”
              </p>
              {reelModal.instagramUrl && (
                <a
                  href={reelModal.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="bridal-cart-btn"
                  style={{ display: 'inline-flex', marginTop: 12, textDecoration: 'none' }}
                >
                  Watch Reel on Instagram ↗
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Store Admin Panel Modal */}
      {adminOpen && (
        <div className="modal-center-backdrop" onClick={() => setAdminOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Store Admin Panel">
            <button
              type="button"
              className="circle-arrow-btn"
              style={{ position: 'absolute', top: 18, right: 18 }}
              onClick={() => setAdminOpen(false)}
              aria-label="Close admin panel"
            >
              <X size={16} />
            </button>
            <div className="eyebrow">STORE ADMIN PANEL</div>
            <h3 style={{ margin: '6px 0 4px' }}>Manage Store & Catalog</h3>
            <div className="admin-form-grid">
              <input
                type="text"
                value={storeMeta.brand}
                placeholder="Store Brand Name"
                onChange={(e) => setStoreMeta((m) => ({ ...m, brand: e.target.value }))}
              />
              <input
                type="text"
                value={storeMeta.subBrand}
                placeholder="Store Tagline"
                onChange={(e) => setStoreMeta((m) => ({ ...m, subBrand: e.target.value }))}
              />
              <input
                type="text"
                value={storeMeta.phone}
                placeholder="Phone Number"
                onChange={(e) => setStoreMeta((m) => ({ ...m, phone: e.target.value }))}
              />
            </div>

            <h4 style={{ margin: '12px 0 8px' }}>Add Product to Rack</h4>
            <form
              className="admin-form-grid"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newRackItem.name || !newRackItem.price) return;
                const created = {
                  id: `rack-${Date.now()}`,
                  name: newRackItem.name.toUpperCase(),
                  price: Number(newRackItem.price),
                  cats: ['all', newRackItem.cat],
                  img: '/images/rack-saree-gold.webp',
                  fabric: 'Added via Store Admin',
                  note: 'Live catalog item added from Admin Panel.',
                  stock: 'In stock',
                };
                setRackCatalog((prev) => [created, ...prev]);
                setNewRackItem({ name: '', price: '', cat: 'sarees' });
                showToast(`Added ${created.name} to Rack`);
              }}
            >
              <input
                type="text"
                placeholder="Product Name (e.g. Bridal Banarasi Saree)"
                value={newRackItem.name}
                onChange={(e) => setNewRackItem((p) => ({ ...p, name: e.target.value }))}
                required
              />
              <input
                type="number"
                placeholder="Price (INR)"
                value={newRackItem.price}
                onChange={(e) => setNewRackItem((p) => ({ ...p, price: e.target.value }))}
                required
              />
              <button type="submit" className="bridal-cart-btn">Add Product</button>
            </form>

            <h4 style={{ margin: '12px 0 6px' }}>Rack Inventory ({rackCatalog.length})</h4>
            <div className="admin-items-list">
              {rackCatalog.map((item) => (
                <div key={item.id} className="admin-item-row">
                  <span><strong>{item.name}</strong> · {fmtINR(item.price)}</span>
                  <button
                    type="button"
                    className="tiny-icon-btn"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => {
                      setRackCatalog((prev) => prev.filter((x) => x.id !== item.id));
                      showToast(`Removed ${item.name}`);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {toast && <div className="nool-toast" role="status">{toast}</div>}
    </div>
  );
}
