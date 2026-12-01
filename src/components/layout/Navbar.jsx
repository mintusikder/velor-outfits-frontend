
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

import {
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
  ChevronDown,
  User,
  LogOut,
  LoaderCircle,
  LayoutDashboard,
  ShieldCheck,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShoppingCart,
} from "lucide-react";

import { useSession, signOut } from "@/lib/auth-client";

// ========================================
// CONFIG
// ========================================

const CART_STORAGE_KEY = "velor-cart";

const categoryLinks = [
  { label: "All Products", href: "/products" },
  { label: "Shirts", href: "/category/shirts" },
  { label: "Pants", href: "/category/pants" },
  { label: "T-Shirts", href: "/category/t-shirts" },
  { label: "Shorts", href: "/category/shorts" },
  { label: "Hoodies", href: "/category/hoodies" },
  { label: "Jackets", href: "/category/jackets" },
];

const links = [
  { label: "New Arrivals", href: "/#new-arrivals" },
  { label: "Collections", href: "/products" },
  { label: "About", href: "/#about" },
];

// ========================================
// ANIMATIONS
// ========================================

const menuVariants = {
  hidden: { opacity: 0, y: -12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      staggerChildren: 0.07,
      delayChildren: 0.08,
    },
  },
  exit: { opacity: 0, y: -8 },
};

const linkVariants = {
  hidden: { opacity: 0, x: -16 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3 },
  },
};

// ========================================
// CART HELPERS
// ========================================

function getCartSnapshot() {
  if (typeof window === "undefined") return null;

  try {
    return localStorage.getItem(CART_STORAGE_KEY);
  } catch (error) {
    console.error("Cart read error:", error);
    return null;
  }
}

function getServerCartSnapshot() {
  return null;
}

function parseCartItems(saved) {
  if (!saved) return [];

  try {
    const parsed = JSON.parse(saved);

    if (Array.isArray(parsed)) return parsed;

    if (Array.isArray(parsed?.items)) {
      return parsed.items;
    }

    return [];
  } catch (error) {
    console.error("Cart read error:", error);
    return [];
  }
}

function subscribeToCart(callback) {
  window.addEventListener("velor-cart-updated", callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener("velor-cart-updated", callback);
    window.removeEventListener("storage", callback);
  };
}

function saveCartItems(items) {
  if (typeof window === "undefined") return;

  try {
    const oldCart = localStorage.getItem(CART_STORAGE_KEY);
    const parsedOldCart = oldCart ? JSON.parse(oldCart) : [];

    const newCart = Array.isArray(parsedOldCart)
      ? items
      : parsedOldCart && typeof parsedOldCart === "object"
        ? { ...parsedOldCart, items }
        : items;

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(newCart)
    );

    window.dispatchEvent(
      new Event("velor-cart-updated")
    );
  } catch (error) {
    console.error("Cart save error:", error);
  }
}

function getItemId(item) {
  return String(
    item.productId ||
      item._id ||
      item.id ||
      item.slug ||
      item.cartItemKey ||
      ""
  );
}

function getItemKey(item) {
  return (
    item.cartItemKey ||
    [
      getItemId(item),
      item.size || item.selectedSize || item.variant?.size || "",
      item.color ||
        item.colorName ||
        item.selectedColor ||
        item.variant?.color ||
        "",
    ].join("-")
  );
}

function getItemName(item) {
  return (
    item.name ||
    item.title ||
    item.productName ||
    "Product"
  );
}

function getItemImage(item) {
  return (
    item.image ||
    item.imageUrl ||
    item.thumbnail ||
    item.thumbnailUrl ||
    item.images?.[0]?.url ||
    item.images?.[0] ||
    item.productImage ||
    ""
  );
}

function getItemPrice(item) {
  const salePrice = Number(item.salePrice);
  const price = Number(item.price || item.originalPrice || 0);

  if (salePrice > 0 && salePrice < price) {
    return salePrice;
  }

  return price;
}

function getItemQuantity(item) {
  return Math.max(
    1,
    Number(item.quantity ?? item.qty ?? 1)
  );
}

function getItemSize(item) {
  return (
    item.size ||
    item.selectedSize ||
    item.variant?.size ||
    ""
  );
}

function getItemColor(item) {
  return (
    item.color ||
    item.colorName ||
    item.selectedColor ||
    item.variant?.color ||
    ""
  );
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(price || 0));
}

// ========================================
// CART ITEM
// ========================================

function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  const quantity = getItemQuantity(item);
  const stock = Number(item.stock || 0);
  const itemPrice = getItemPrice(item);
  const image = getItemImage(item);

  const key = getItemKey(item);

  const canIncrease =
    !stock || quantity < stock;

  return (
    <div className="flex gap-3 border-b border-gray-100 py-4">

      {/* IMAGE */}

      <Link
        href={`/products/${item.slug || item.productId || item._id || ""}`}
        onClick={() => {}}
        className="h-[92px] w-[76px] shrink-0 overflow-hidden rounded-lg bg-gray-100"
      >
        {image ? (
          <img
            src={image}
            alt={getItemName(item)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-400">
            <ShoppingBag size={22} />
          </div>
        )}
      </Link>

      {/* DETAILS */}

      <div className="min-w-0 flex-1">

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="line-clamp-2 text-sm font-semibold text-[#171715]">
              {getItemName(item)}
            </p>

            {(getItemSize(item) || getItemColor(item)) && (
              <p className="mt-1 text-[11px] text-gray-500">
                {getItemSize(item) && (
                  <>Size: {getItemSize(item)}</>
                )}

                {getItemSize(item) && getItemColor(item) && (
                  <> · </>
                )}

                {getItemColor(item) && (
                  <>Color: {getItemColor(item)}</>
                )}
              </p>
            )}
          </div>

          {/* REMOVE */}

          <button
            type="button"
            onClick={() => onRemove(key)}
            aria-label="Remove product"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 size={15} />
          </button>
        </div>

        {/* PRICE */}

        <p className="mt-2 text-sm font-bold text-[#087BC1]">
          {formatPrice(itemPrice)}
        </p>

        {/* QUANTITY */}

        <div className="mt-2 flex items-center justify-between">

          <div className="flex h-8 items-center rounded-md border border-gray-200">

            <button
              type="button"
              onClick={() => onDecrease(key)}
              aria-label="Decrease quantity"
              className="flex h-8 w-8 items-center justify-center text-gray-600 transition hover:bg-gray-50"
            >
              <Minus size={13} />
            </button>

            <span className="min-w-[28px] text-center text-xs font-semibold">
              {quantity}
            </span>

            <button
              type="button"
              onClick={() => onIncrease(key)}
              disabled={!canIncrease}
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Plus size={13} />
            </button>
          </div>

          <p className="text-xs font-semibold text-gray-700">
            {formatPrice(itemPrice * quantity)}
          </p>
        </div>
      </div>
    </div>
  );
}

// ========================================
// NAVBAR
// ========================================

export default function Navbar() {
  const router = useRouter();

  const { data: session, isPending } = useSession();
  const user = session?.user;

  // ========================================
  // STATES
  // ========================================

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const cartSnapshot = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot
  );
  const cartItems = useMemo(
    () => parseCartItems(cartSnapshot),
    [cartSnapshot]
  );

  const [logoutLoading, setLogoutLoading] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // ========================================
  // REFS
  // ========================================

  const accountRef = useRef(null);
  const shopRef = useRef(null);
  const cartRef = useRef(null);

  // ========================================
  // DASHBOARD ROUTING
  // ========================================

  const dashboardPath =
    user?.role === "admin"
      ? "/admin"
      : "/dashboard";

  const closeMenus = useCallback(() => {
    setMenuOpen(false);
    setAccountOpen(false);
    setShopOpen(false);
  }, []);

  const handleDashboardClick = () => {
    if (isPending) return;

    if (!user) {
      closeMenus();
      router.push("/login");
      return;
    }

    closeMenus();
    router.push(dashboardPath);
  };

  // ========================================
  // CART SYNC
  // ========================================

  // ========================================
  // CART TOTALS
  // ========================================

  const cartCount = cartItems.reduce(
    (total, item) => total + getItemQuantity(item),
    0
  );

  const cartSubtotal = cartItems.reduce(
    (total, item) =>
      total +
      getItemPrice(item) * getItemQuantity(item),
    0
  );

  // ========================================
  // CART ACTIONS
  // ========================================

  const updateCart = useCallback((updatedItems) => {
    setCartItems(updatedItems);
    saveCartItems(updatedItems);
  }, []);

  const handleCartIncrease = useCallback(
    (itemKey) => {
      const updatedItems = cartItems.map((item) => {
        if (getItemKey(item) !== itemKey) return item;

        const quantity = getItemQuantity(item);
        const stock = Number(item.stock || 0);

        if (stock && quantity >= stock) {
          return item;
        }

        return {
          ...item,
          quantity: quantity + 1,
          qty: quantity + 1,
        };
      });

      updateCart(updatedItems);
    },
    [cartItems, updateCart]
  );

  const handleCartDecrease = useCallback(
    (itemKey) => {
      const updatedItems = cartItems
        .map((item) => {
          if (getItemKey(item) !== itemKey) return item;

          const quantity = getItemQuantity(item);

          return {
            ...item,
            quantity: quantity - 1,
            qty: quantity - 1,
          };
        })
        .filter((item) => getItemQuantity(item) > 0);

      updateCart(updatedItems);
    },
    [cartItems, updateCart]
  );

  const handleCartRemove = useCallback(
    (itemKey) => {
      const updatedItems = cartItems.filter(
        (item) => getItemKey(item) !== itemKey
      );

      updateCart(updatedItems);
    },
    [cartItems, updateCart]
  );

  // ========================================
  // ESCAPE KEY
  // ========================================

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeMenus();
        setCartOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [closeMenus]);

  // ========================================
  // CLICK OUTSIDE
  // ========================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }

      if (
        shopRef.current &&
        !shopRef.current.contains(event.target)
      ) {
        setShopOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // ========================================
  // BODY SCROLL LOCK
  // ========================================

  useEffect(() => {
    if (!menuOpen && !cartOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen, cartOpen]);

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      setLogoutError("");

      const result = await signOut();

      if (result?.error) {
        throw new Error(
          result.error.message || "Logout failed"
        );
      }

      closeMenus();
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);

      setLogoutError(
        error?.message ||
          "Unable to logout. Please try again."
      );
    } finally {
      setLogoutLoading(false);
    }
  };

  // ========================================
  // USER INITIALS
  // ========================================

  const userInitials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  // ========================================
  // RENDER
  // ========================================

  return (
    <>
      <nav className="relative z-50 border-b border-white/15 bg-[#087BC1] text-white">

        {/* MAIN NAVBAR */}

        <div className="relative mx-auto flex h-[64px] max-w-[1440px] items-center justify-between px-3 sm:h-[76px] sm:px-5 md:px-10">

          {/* DESKTOP NAV */}

          <div className="hidden items-center gap-7 lg:flex">

            {/* SHOP DROPDOWN */}

            <div ref={shopRef} className="relative">
              <div className="flex items-center gap-1">

                <Link
                  href="/products"
                  className="text-[11px] font-bold uppercase tracking-wider text-white/90 transition hover:text-[#FFE500]"
                >
                  Shop
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setShopOpen((prev) => !prev);
                    setAccountOpen(false);
                  }}
                  aria-label="Toggle shop categories"
                  aria-expanded={shopOpen}
                  className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-white/10 hover:text-[#FFE500]"
                >
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${
                      shopOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              <AnimatePresence>
                {shopOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full mt-3 w-56 overflow-hidden rounded-xl border border-gray-100 bg-white py-2 text-[#171715] shadow-xl"
                  >
                    {categoryLinks.map((category, index) => (
                      <Link
                        key={category.href}
                        href={category.href}
                        onClick={() => setShopOpen(false)}
                        className={`block px-4 py-3 text-xs transition hover:bg-gray-50 hover:text-[#087BC1] ${
                          index === 0
                            ? "font-bold"
                            : "font-medium"
                        }`}
                      >
                        {category.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* OTHER LINKS */}

            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[11px] font-bold uppercase tracking-wider text-white/90 transition hover:text-[#FFE500]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setAccountOpen(false);
              setShopOpen(false);
              setCartOpen(false);
            }}
            className="relative z-[60] flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition hover:bg-white/10 lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              {menuOpen ? (
                <motion.span
                  key="close"
                  initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                >
                  <X size={22} />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ opacity: 0, rotate: 90, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: -90, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu size={22} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* LOGO */}

          <Link
            href="/"
            onClick={closeMenus}
            className="absolute left-1/2 -translate-x-1/2 text-center"
          >
            <span className="block text-[22px] font-black tracking-[-0.08em] sm:text-2xl">
              VELOR
            </span>

            <span className="block text-[7px] font-semibold tracking-[0.42em] sm:text-[8px]">
              OUTFITS
            </span>
          </Link>

          {/* RIGHT SIDE */}

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">

            {/* SEARCH */}

            <button
              type="button"
              onClick={() => router.push("/products")}
              aria-label="Search products"
              className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 hover:text-[#FFE500]"
            >
              <Search size={18} />
            </button>

            {/* ACCOUNT */}

            <div
              ref={accountRef}
              className="relative flex items-center"
            >
              {isPending ? (
                <div className="flex h-9 w-9 items-center justify-center">
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                </div>
              ) : user ? (
                <>
                  {/* PROFILE BUTTON */}

                  <button
                    type="button"
                    onClick={handleDashboardClick}
                    aria-label="Go to your dashboard"
                    title={
                      user.role === "admin"
                        ? "Go to Admin Dashboard"
                        : "Go to User Dashboard"
                    }
                    className="flex items-center gap-1 rounded-full transition hover:text-[#FFE500] sm:gap-1.5"
                  >
                    <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-white/30 bg-white text-[11px] font-bold text-[#087BC1] sm:h-9 sm:w-9 sm:text-xs">
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={user.name || "User"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        userInitials
                      )}
                    </span>

                    <span className="hidden max-w-[100px] truncate text-xs font-semibold sm:block">
                      {user.name?.split(" ")[0]}
                    </span>
                  </button>

                  {/* ACCOUNT DROPDOWN TOGGLE */}

                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen((prev) => !prev);
                      setMenuOpen(false);
                      setShopOpen(false);
                      setCartOpen(false);
                    }}
                    aria-label="Open account menu"
                    aria-expanded={accountOpen}
                    className="ml-0.5 flex h-8 w-6 items-center justify-center rounded-full transition hover:bg-white/10 sm:ml-1"
                  >
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${
                        accountOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* ACCOUNT DROPDOWN */}

                  <AnimatePresence>
                    {accountOpen && (
                      <motion.div
                        initial={{
                          opacity: 0,
                          y: 8,
                          scale: 0.97,
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          scale: 1,
                        }}
                        exit={{
                          opacity: 0,
                          y: 8,
                          scale: 0.97,
                        }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-0 top-full mt-2 w-[min(280px,calc(100vw-16px))] overflow-hidden rounded-xl border border-gray-100 bg-white text-[#171715] shadow-xl sm:mt-3"
                      >
                        {/* USER INFO */}

                        <div className="border-b border-gray-100 px-4 py-3.5">
                          <p className="truncate text-sm font-semibold">
                            {user.name}
                          </p>

                          <p className="mt-1 truncate text-xs text-gray-500">
                            {user.email}
                          </p>

                          <span
                            className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${
                              user.role === "admin"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            {user.role === "admin" ? (
                              <ShieldCheck size={12} />
                            ) : (
                              <User size={12} />
                            )}

                            {user.role === "admin"
                              ? "Administrator"
                              : "Customer"}
                          </span>
                        </div>

                        {/* ACCOUNT LINKS */}

                        <div className="p-2">
                          <button
                            type="button"
                            onClick={handleDashboardClick}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-gray-50"
                          >
                            <LayoutDashboard
                              size={17}
                              className="text-gray-500"
                            />

                            {user.role === "admin"
                              ? "Admin Dashboard"
                              : "My Dashboard"}
                          </button>

                          <Link
                            href="/profile"
                            onClick={closeMenus}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-gray-50"
                          >
                            <User
                              size={17}
                              className="text-gray-500"
                            />
                            My Profile
                          </Link>

                          {user.role !== "admin" && (
                            <Link
                              href="/dashboard/orders"
                              onClick={closeMenus}
                              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-gray-50"
                            >
                              <ShoppingBag
                                size={17}
                                className="text-gray-500"
                              />
                              My Orders
                            </Link>
                          )}
                        </div>

                        {/* LOGOUT */}

                        <div className="border-t border-gray-100 p-2">
                          <button
                            type="button"
                            onClick={handleLogout}
                            disabled={logoutLoading}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                          >
                            {logoutLoading ? (
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <LogOut size={17} />
                            )}

                            {logoutLoading
                              ? "Logging out..."
                              : "Logout"}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                /* GUEST */

                <Link
                  href="/login"
                  onClick={closeMenus}
                  aria-label="Login"
                  className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 hover:text-[#FFE500]"
                >
                  <UserRound size={18} />
                </Link>
              )}
            </div>

            {/* ====================================
                SHOPPING BAG BUTTON
            ===================================== */}

            <button
              type="button"
              onClick={() => {
                setCartOpen(true);
                setMenuOpen(false);
                setAccountOpen(false);
                setShopOpen(false);
              }}
              aria-label={`Shopping bag, ${cartCount} items`}
              className="relative flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 hover:text-[#FFE500]"
            >
              <ShoppingBag size={18} />

              {/* CART COUNT BADGE */}

              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex min-h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#FFE500] px-1 text-[9px] font-black leading-none text-[#171715] ring-2 ring-[#087BC1]">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* LOGOUT ERROR */}

        {logoutError && (
          <div className="absolute right-3 top-full z-[70] mt-2 max-w-[calc(100vw-24px)] rounded-lg bg-red-600 px-4 py-2 text-xs text-white shadow-lg sm:right-4">
            {logoutError}
          </div>
        )}

        {/* MOBILE BACKDROP */}

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              key="menu-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-x-0 bottom-0 top-[64px] z-40 bg-black/30 backdrop-blur-[2px] sm:top-[76px] lg:hidden"
            />
          )}
        </AnimatePresence>

        {/* MOBILE MENU */}

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              key="mobile-menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                height: {
                  duration: 0.4,
                  ease: [0.22, 1, 0.36, 1],
                },
                opacity: { duration: 0.25 },
              }}
              className="absolute left-0 top-full z-50 w-full overflow-hidden lg:hidden"
            >
              <div className="border-t border-white/10 bg-[#075F99] px-4 pb-6 pt-5 shadow-2xl sm:px-6 sm:pb-8 sm:pt-6">

                {/* MENU HEADING */}

                <div className="mb-4 flex items-center justify-between sm:mb-6">
                  <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#FFE500] sm:text-[10px]">
                    Explore VELOR
                  </p>

                  <span className="text-[9px] tracking-widest text-white/50 sm:text-[10px]">
                    SHOP COLLECTIONS
                  </span>
                </div>

                {/* MOBILE NAV LINKS */}

                <motion.div
                  variants={menuVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="flex flex-col"
                >
                  <motion.div
                    variants={linkVariants}
                    className="border-b border-white/10"
                  >
                    <Link
                      href="/products"
                      onClick={closeMenus}
                      className="group flex items-center justify-between py-3.5 sm:py-4"
                    >
                      <span className="text-lg font-bold uppercase tracking-wide transition group-hover:text-[#FFE500] sm:text-xl">
                        Shop All Products
                      </span>

                      <span className="text-xs text-white/40 transition group-hover:translate-x-1 group-hover:text-[#FFE500]">
                        →
                      </span>
                    </Link>
                  </motion.div>

                  {categoryLinks
                    .filter(
                      (category) =>
                        category.href !== "/products"
                    )
                    .map((category) => (
                      <motion.div
                        key={category.href}
                        variants={linkVariants}
                        className="border-b border-white/10"
                      >
                        <Link
                          href={category.href}
                          onClick={closeMenus}
                          className="group flex items-center justify-between py-3 sm:py-3.5"
                        >
                          <span className="text-sm font-semibold uppercase tracking-wide transition group-hover:text-[#FFE500] sm:text-base">
                            {category.label}
                          </span>

                          <span className="text-xs text-white/40 transition group-hover:translate-x-1 group-hover:text-[#FFE500]">
                            →
                          </span>
                        </Link>
                      </motion.div>
                    ))}

                  {links.map((link) => (
                    <motion.div
                      key={link.label}
                      variants={linkVariants}
                      className="border-b border-white/10"
                    >
                      <Link
                        href={link.href}
                        onClick={closeMenus}
                        className="group flex items-center justify-between py-3.5 sm:py-4"
                      >
                        <span className="text-lg font-bold uppercase tracking-wide transition group-hover:text-[#FFE500] sm:text-xl">
                          {link.label}
                        </span>

                        <span className="text-xs text-white/40 transition group-hover:translate-x-1 group-hover:text-[#FFE500]">
                          →
                        </span>
                      </Link>
                    </motion.div>
                  ))}
                </motion.div>

                {/* MOBILE ACCOUNT */}

                <div className="mt-5 border-t border-white/10 pt-4 sm:mt-6 sm:pt-5">
                  {isPending ? (
                    <div className="flex items-center gap-2 text-sm text-white/70">
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                      />
                      Loading account...
                    </div>
                  ) : user ? (
                    <div className="space-y-2.5">

                      {/* USER INFO */}

                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-xs font-bold text-[#087BC1] sm:h-10 sm:w-10 sm:text-sm">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.name || "User"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            userInitials
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold sm:text-sm">
                            {user.name}
                          </p>

                          <p className="truncate text-[10px] text-white/60 sm:text-xs">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      {/* DASHBOARD */}

                      <button
                        type="button"
                        onClick={handleDashboardClick}
                        className="flex w-full items-center gap-2 py-2 text-xs transition hover:text-[#FFE500] sm:text-sm"
                      >
                        <LayoutDashboard size={15} />

                        {user.role === "admin"
                          ? "Admin Dashboard"
                          : "My Dashboard"}
                      </button>

                      {/* PROFILE */}

                      <Link
                        href="/profile"
                        onClick={closeMenus}
                        className="flex items-center gap-2 py-2 text-xs transition hover:text-[#FFE500] sm:text-sm"
                      >
                        <User size={15} />
                        My Profile
                      </Link>

                      {/* ORDERS */}

                      {user.role !== "admin" && (
                        <Link
                          href="/dashboard/orders"
                          onClick={closeMenus}
                          className="flex items-center gap-2 py-2 text-xs transition hover:text-[#FFE500] sm:text-sm"
                        >
                          <ShoppingBag size={15} />
                          My Orders
                        </Link>
                      )}

                      {/* LOGOUT */}

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={logoutLoading}
                        className="flex items-center gap-2 py-2 text-xs text-red-200 transition hover:text-white disabled:opacity-60 sm:text-sm"
                      >
                        {logoutLoading ? (
                          <LoaderCircle
                            size={15}
                            className="animate-spin"
                          />
                        ) : (
                          <LogOut size={15} />
                        )}

                        {logoutLoading
                          ? "Logging out..."
                          : "Logout"}
                      </button>
                    </div>
                  ) : (
                    /* GUEST */

                    <div className="flex gap-2.5 sm:gap-3">
                      <Link
                        href="/login"
                        onClick={closeMenus}
                        className="flex-1 rounded-lg border border-white/30 py-2.5 text-center text-xs font-semibold transition hover:bg-white/10 sm:py-3 sm:text-sm"
                      >
                        Login
                      </Link>

                      <Link
                        href="/register"
                        onClick={closeMenus}
                        className="flex-1 rounded-lg bg-[#FFE500] py-2.5 text-center text-xs font-semibold text-[#171715] transition hover:bg-yellow-300 sm:py-3 sm:text-sm"
                      >
                        Register
                      </Link>
                    </div>
                  )}
                </div>

                {/* BOTTOM TEXT */}

                <div className="mt-5 flex items-center justify-between sm:mt-6">
                  <p className="text-[8px] font-semibold uppercase tracking-[0.15em] text-white/40 sm:text-[9px] sm:tracking-[0.2em]">
                    Find your own style
                  </p>

                  <p className="text-[8px] font-semibold uppercase tracking-[0.15em] text-[#FFE500] sm:text-[9px] sm:tracking-[0.2em]">
                    VELOR OUTFITS
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ========================================
          CART DRAWER BACKDROP
      ======================================== */}

      <AnimatePresence>
        {cartOpen && (
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      {/* ========================================
          CART DRAWER
      ======================================== */}

      <AnimatePresence>
        {cartOpen && (
          <motion.aside
            ref={cartRef}
            key="cart-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 35,
            }}
            className="fixed right-0 top-0 z-[100] flex h-[100dvh] w-full max-w-[440px] flex-col bg-white text-[#171715] shadow-2xl"
          >

            {/* CART HEADER */}

            <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-gray-100 px-5 sm:px-6">

              <div className="flex items-center gap-2.5">
                <ShoppingBag
                  size={20}
                  className="text-[#087BC1]"
                />

                <div>
                  <h2 className="text-base font-bold">
                    Shopping Cart
                  </h2>

                  <p className="text-[10px] text-gray-500">
                    {cartCount} item{cartCount !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping cart"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-50 transition hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* CART CONTENT */}

            <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-6">

              {cartItems.length > 0 ? (
                <div className="divide-y divide-gray-100">

                  {cartItems.map((item, index) => (
                    <CartItem
                      key={getItemKey(item) || index}
                      item={item}
                      onIncrease={handleCartIncrease}
                      onDecrease={handleCartDecrease}
                      onRemove={handleCartRemove}
                    />
                  ))}
                </div>
              ) : (
                /* EMPTY CART */

                <div className="flex h-full min-h-[300px] flex-col items-center justify-center px-6 text-center">

                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#087BC1]/5">
                    <ShoppingCart
                      size={32}
                      className="text-[#087BC1]"
                    />
                  </div>

                  <h3 className="mt-5 text-lg font-bold">
                    Your cart is empty
                  </h3>

                  <p className="mt-2 max-w-[240px] text-sm leading-6 text-gray-500">
                    Looks like you haven&apos;t added anything to your cart yet.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      router.push("/products");
                    }}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#087BC1] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#075F99]"
                  >
                    Start Shopping
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </div>

            {/* CART FOOTER */}

            {cartItems.length > 0 && (
              <div className="shrink-0 border-t border-gray-100 bg-white px-5 pb-5 pt-4 sm:px-6 sm:pb-6">

                {/* SUBTOTAL */}

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">
                    Subtotal
                  </span>

                  <span className="text-lg font-bold">
                    {formatPrice(cartSubtotal)}
                  </span>
                </div>

                <p className="mt-1 text-[11px] text-gray-500">
                  Shipping and discounts calculated at checkout.
                </p>

                {/* CHECKOUT */}

                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    router.push("/checkout");
                  }}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#087BC1] py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#075F99]"
                >
                  Proceed to Checkout
                  <ArrowRight size={16} />
                </button>

                {/* VIEW CART */}

                {/* <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    router.push("/cart");
                  }}
                  className="mt-2.5 flex w-full items-center justify-center rounded-lg border border-gray-200 py-3 text-xs font-bold uppercase tracking-wider text-[#171715] transition hover:bg-gray-50"
                >
                  View Cart
                </button> */}

                {/* CONTINUE SHOPPING */}

                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="mt-3 w-full text-center text-xs font-medium text-gray-500 underline underline-offset-4 transition hover:text-[#087BC1]"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
