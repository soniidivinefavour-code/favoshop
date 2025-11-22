import React, { useState, useEffect } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";
import ProductDetails from "./components/ProductDetails";
import Checkout from "./components/Checkout";
import LimitedEdition from "./components/LimitedEdition";
import Accessory from "./components/Accessory";
import Contact from "./components/Contact";
import SearchResults from "./components/SearchResults";

function App() {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Load products from Firestore in real-time
  useEffect(() => {
    setLoadingProducts(true);
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const firebaseProducts = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            title: data.name || "Untitled Product",
            description: data.description || "No description available",
            price: typeof data.price === "number" ? data.price : 0,
            frontImage: data.imageUrl || "/images/placeholder.png",
            backImage: data.imageUrl || "/images/placeholder.png",
            createdAt: data.createdAt || null,
          };
        });
        setProducts(firebaseProducts);
        setLoadingProducts(false);
      },
      (error) => {
        console.error("Error loading products from Firestore:", error);
        setLoadingProducts(false);
      }
    );

    return unsubscribe;
  }, []);

  const totalPrice = cart.reduce((sum, id) => {
    const product = products.find((p) => p.id === id);
    return sum + (product ? product.price : 0);
  }, 0);

  const toggleCart = () => setIsCartOpen(!isCartOpen);
  const closeCart = () => setIsCartOpen(false);

  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    // navigate to search route with query param
    navigate(`/search?q=${encodeURIComponent(q)}`);
    // keep the term in input for UX, or clear if you prefer
    // setSearchTerm("");
  }

  useEffect(() => {
    document.body.style.overflow = isCartOpen ? "hidden" : "auto";
  }, [isCartOpen]);

  // Persist cart to localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cart');
      if (saved) setCart(JSON.parse(saved));
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(cart));
    } catch (e) {
      // ignore
    }
  }, [cart]);

  const addToCart = (id) => setCart((prev) => [...prev, id]);

  const removeOneFromCart = (id) => {
    setCart((prev) => {
      const i = prev.indexOf(id);
      if (i === -1) return prev;
      const copy = [...prev];
      copy.splice(i, 1);
      return copy;
    });
  };

  const removeAllFromCart = (id) => setCart((prev) => prev.filter((x) => x !== id));

  function getCartItems() {
    const counts = cart.reduce((acc, id) => {
      acc[id] = (acc[id] || 0) + 1;
      return acc;
    }, {});
    return Object.keys(counts).map((k) => {
      const id = Number(k);
      const product = products.find((p) => p.id === id);
      return { id, product, quantity: counts[k] };
    });
  }

  // 👇 Handle scroll for logo shrinking
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 font-sans relative">
      {/* HEADER */}
      <header
        className={`sticky top-0 z-[60] transition-all duration-300 backdrop-blur-md border-b ${
          scrolled
            ? "bg-white/20 shadow-md border-white/20 py-2"
            : "bg-white/40 shadow-sm border-white/10 py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 transition-all duration-300">
          <div className="flex items-center gap-8 md:gap-10 ml-4 md:ml-16">
            {/* Logo */}
            <Link to="/" className="flex items-center transition-all duration-300">
              <img
                src="/logo.png"
                alt="Dfavv Logo"
                className={`select-none transition-all duration-300 ${
                  scrolled ? "h-auto w-10" : "h-auto w-12"
                }`}
              />
            </Link>

            {/* Navigation */}
            <nav
              className={`hidden md:flex items-center gap-6 font-semibold text-gray-800 transition-all duration-300 ${
                scrolled ? "text-sm gap-5" : "text-base gap-6"
              }`}
            >
                {[
                  { name: "Home", to: "/" },
                  { name: "Limited Edition", to: "/limited" },
                  { name: "Accessory", to: "/accessory" },
                  { name: "Contact", to: "/contact" },
                ].map((item) => (
                  <Link
                    key={item.name}
                    to={item.to}
                    className="relative group transition hover:text-yellow-600"
                  >
                    {item.name}
                    <span className="absolute left-0 -bottom-1 w-0 h-0.5 bg-yellow-600 transition-all duration-300 group-hover:w-full"></span>
                  </Link>
                ))}
            </nav>
          </div>

          {/* Icons / Search */}
          <div className="hidden sm:block relative mr-4">
            <form onSubmit={handleSearchSubmit} className="flex items-center">
              <input
                type="search"
                aria-label="Search products"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 border rounded-l-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-yellow-600 text-white rounded-r-md font-semibold hover:bg-yellow-500"
              >
                Search
              </button>
            </form>

            {/* Live suggestions for desktop */}
            {searchTerm.length >= 2 && (
              <div className="absolute left-0 mt-2 w-full bg-white border rounded shadow z-40">
                {products
                  .filter((p) => (p.title + ' ' + (p.description||'')).toLowerCase().includes(searchTerm.toLowerCase()))
                  .slice(0, 6)
                  .map((p) => (
                    <div
                      key={p.id}
                      onClick={() => navigate(`/product/${p.id}`)}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                    >
                      {p.title}
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Mobile search icon (opens modal) */}
          <div className="flex items-center gap-6 text-gray-800">
            <button
              className="hover:text-yellow-600 transition text-xl sm:hidden"
              onClick={() => setShowMobileSearch(true)}
              aria-label="Open search"
            >
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>

            <button
              className="hover:text-yellow-600 transition relative text-xl"
              onClick={toggleCart}
              aria-label="Toggle cart"
            >
              <i className="fa-solid fa-bag-shopping"></i>
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-yellow-600 text-white text-xs rounded-full px-1.5 py-0.5">
                  {cart.length}
                </span>
              )}
            </button>

            <button className="hover:text-yellow-600 transition text-xl">
              <i className="fa-solid fa-user"></i>
            </button>
          </div>
        </div>
      </header>

      <Routes>
  <Route
    path="/"
    element={
      <>
        <Hero />
        <ProductGrid products={products} addToCart={addToCart} cart={cart} />
      </>
    }
  />
  <Route
    path="/product/:id"
    element={<ProductDetails products={products} addToCart={addToCart} />}
  />
  <Route
    path="/checkout"
    element={<Checkout cart={cart} products={products} totalPrice={totalPrice} />}
  />
<Route
  path="/limited"
  element={<LimitedEdition products={products} addToCart={addToCart} cart={cart} />}
/>

  <Route path="/accessory" element={<Accessory />} />
  <Route path="/contact" element={<Contact />} />
  <Route path="/search" element={<SearchResults products={products} addToCart={addToCart} />} />
</Routes>

      {/* Mobile search modal */}
      {showMobileSearch && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:hidden">
          <div className="w-full max-w-md bg-white rounded shadow p-4">
            <form
              onSubmit={(e) => {
                handleSearchSubmit(e);
                setShowMobileSearch(false);
              }}
              className="flex gap-2"
            >
              <input
                autoFocus
                type="search"
                aria-label="Search products"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 px-3 py-2 border rounded"
              />
              <button type="submit" className="px-3 py-2 bg-yellow-600 text-white rounded">Search</button>
              <button
                type="button"
                onClick={() => setShowMobileSearch(false)}
                className="px-3 py-2 border rounded"
              >
                Close
              </button>
            </form>
            {/* Suggestions (mobile) */}
            {searchTerm.length >= 2 && (
              <div className="mt-3">
                {products
                  .filter((p) => (p.title + ' ' + (p.description||'')).toLowerCase().includes(searchTerm.toLowerCase()))
                  .slice(0,5)
                  .map((p) => (
                    <div
                      key={p.id}
                      onClick={() => { setShowMobileSearch(false); navigate(`/product/${p.id}`); }}
                      className="py-2 px-3 hover:bg-gray-100 rounded cursor-pointer"
                    >
                      {p.title}
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CART SIDEBAR */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[380px] bg-white border-l border-gray-300 z-[70] transform transition-transform duration-500 ease-in-out flex flex-col shadow-lg ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Shopping Cart"
      >
        <div className="flex justify-between items-center p-5 border-b">
          <h2 className="text-xl font-semibold">Your Cart</h2>
          <button
            onClick={closeCart}
            className="text-gray-600 hover:text-yellow-600 transition text-2xl"
            aria-label="Close cart"
          >
            &times;
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {getCartItems().length === 0 ? (
            <p className="text-gray-500 text-center mt-10">Your cart is empty.</p>
          ) : (
            <ul className="space-y-5">
              {getCartItems().map(({ id, product, quantity }) => {
                if (!product) return null;
                return (
                  <li key={id} className="flex items-center gap-4">
                    <img
                      src={product.frontImage}
                      alt={product.title}
                      className="w-20 h-20 rounded-lg object-contain border p-2 bg-gray-50"
                    />
                    <div className="flex-1">
                      <h4 className="text-md font-semibold">{product.title}</h4>
                      <p className="text-yellow-600 font-semibold">${product.price}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => removeOneFromCart(id)}
                          className="px-2 py-1 border rounded"
                          aria-label={`Decrease quantity of ${product.title}`}
                        >
                          -
                        </button>
                        <span className="px-2">{quantity}</span>
                        <button
                          onClick={() => addToCart(id)}
                          className="px-2 py-1 border rounded"
                          aria-label={`Increase quantity of ${product.title}`}
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeAllFromCart(id)}
                          className="ml-3 text-sm text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t p-5 bg-white">
          <div className="flex justify-between text-gray-900 font-semibold mb-4 text-lg">
            <span>Total</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
          <button
            className="w-full bg-yellow-600 text-white py-3 rounded-lg font-semibold hover:bg-yellow-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => {
              closeCart();
              navigate("/checkout");
            }}
            disabled={cart.length === 0}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>

      {/* OVERLAY */}
      {isCartOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-[60] transition-opacity"
          onClick={closeCart}
          aria-hidden="true"
        ></div>
      )}
    </div>
  );
}

// HERO SECTION
const Hero = () => (
  <section className="flex flex-col md:flex-row items-center max-w-7xl mx-auto my-20 px-6 md:px-16">
    <div className="md:w-1/2 flex flex-col justify-center space-y-6 pr-10">
      <h1 className="font-playfair text-5xl font-bold leading-tight tracking-wide">
        Timeless Style, <br />
        <span className="text-yellow-600">Effortless Elegance</span>
      </h1>
      <p className="text-gray-700 text-lg leading-relaxed max-w-lg">
        Discover a curated collection inspired by simplicity and sophistication.
      </p>
      <button className="w-max px-10 py-3 bg-yellow-600 text-white rounded-full font-semibold hover:bg-yellow-500 transition">
        Explore Collection
      </button>
    </div>
    <div className="md:w-1/2 mt-10 md:mt-0 flex justify-center">
      <img
        src="/images/hero.png"
        alt="Fashion model"
        className="rounded-xl max-w-full h-auto object-cover shadow-lg"
        style={{ maxHeight: "450px" }}
      />
    </div>
  </section>
);



function ProductGrid({ products, addToCart, cart }) {
  const navigate = useNavigate();
  const [hoveredId, setHoveredId] = useState(null);

  if (!products || products.length === 0) {
    return (
      <section className="py-20 bg-gray-50 text-gray-900">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-12 text-yellow-600 tracking-wide">
            Featured T-Shirts
          </h2>
          <p className="text-gray-600 text-lg">Loading products...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-gray-50 text-gray-900">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <h2 className="text-3xl font-bold mb-12 text-yellow-600 tracking-wide">
          Featured T-Shirts
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10">
          {products.map((product) => (
            <div
              key={product.id}
              className="cursor-pointer rounded-xl shadow-md bg-white p-5 transition hover:shadow-xl relative"
              onClick={() => navigate(`/product/${product.id}`)}
              onMouseEnter={() => setHoveredId(product.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {/* Limited Edition Ribbon */}
              {product.id === 2 && (
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/product/${product.id}`);
                  }}
                  className="absolute top-0 left-0 overflow-hidden w-36 h-10 rounded-br-xl cursor-pointer z-20"
                  title="Explore Limited Edition"
                >
                  <div
                    className="
                      bg-gradient-to-r from-pink-600 via-blue-600 to-purple-700
                      text-white
                      font-semibold
                      text-sm
                      uppercase
                      flex
                      items-center
                      justify-center
                      h-full
                      shadow-lg
                      transform
                      hover:scale-105
                      transition
                      duration-300
                      relative
                    "
                  >
                    {/* Left angled part of ribbon */}
                    <svg
                      className="absolute left-0 top-0 h-full w-4 text-purple-900"
                      fill="currentColor"
                      viewBox="0 0 10 40"
                      preserveAspectRatio="none"
                    >
                      <polygon points="0,0 10,0 0,40" />
                    </svg>
                    Limited Edition
                  </div>
                </div>
              )}

              <div className="relative w-full h-80 rounded-2xl overflow-hidden border border-yellow-300 flex items-center justify-center bg-white p-6 z-10">
                <img
                  src={hoveredId === product.id ? product.backImage : product.frontImage}
                  alt={product.title}
                  className="max-w-full max-h-full object-contain transition-all duration-500"
                />
              </div>
              <div className="mt-6 text-left px-2">
                <h3 className="text-xl font-semibold">{product.title}</h3>
                <p className="text-yellow-600 font-semibold">${product.price}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(product.id);
                }}
                className="mt-4 w-full bg-yellow-600 text-white py-3 rounded-lg font-semibold hover:bg-yellow-500 transition"
              >
                <i className="fa-solid fa-cart-plus mr-2" aria-hidden="true"></i>
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}




export default App;
