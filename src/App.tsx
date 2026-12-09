import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminLayout } from './components/admin/AdminLayout';
import { StorefrontLayout } from './components/layout/StorefrontLayout';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AccountPage } from './pages/account/AccountPage';
import { AdminAddProductPage } from './pages/admin/AdminAddProductPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminEditProductPage } from './pages/admin/AdminEditProductPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AboutPage } from './pages/storefront/AboutPage';
import { CartPage } from './pages/storefront/CartPage';
import { CheckoutPage } from './pages/storefront/CheckoutPage';
import { ContactPage } from './pages/storefront/ContactPage';
import { HomePage } from './pages/storefront/HomePage';
import { LoginPage } from './pages/storefront/LoginPage';
import { OrderSuccessPage } from './pages/storefront/OrderSuccessPage';
import { PolicyPage } from './pages/storefront/PolicyPage';
import { ProductDetailPage } from './pages/storefront/ProductDetailPage';
import { RegisterPage } from './pages/storefront/RegisterPage';
import { ShopPage } from './pages/storefront/ShopPage';
import { WishlistPage } from './pages/storefront/WishlistPage';
import { ProtectedAdminRoute } from './routes/ProtectedAdminRoute';
import { ProtectedCustomerRoute } from './routes/ProtectedCustomerRoute';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <p className="text-xs uppercase tracking-[0.2em] text-[#5A6B84] mb-2">404</p>
      <h1 className="font-serif text-4xl text-[#1A3763] mb-4">Page Not Found</h1>
      <p className="text-sm text-[#5A6B84] mb-8">
        The page you requested could not be found in our jewellery collection.
      </p>
      <Link
        to="/"
        className="inline-block px-7 py-3.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.16em]"
      >
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <AdminAuthProvider>
          <WishlistProvider>
            <CartProvider>
              <Toaster
                position="bottom-right"
                toastOptions={{
                  duration: 3500,
                  style: {
                    background: '#1A3763',
                    color: '#F7F9FC',
                    borderRadius: '0px',
                    border: '1px solid rgba(216, 193, 154, 0.4)',
                    fontSize: '13px',
                    padding: '12px 16px',
                  },
                }}
              />

              <Routes>
                {/* Storefront Routes */}
                <Route element={<StorefrontLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/policies/:slug" element={<PolicyPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/order-success" element={<OrderSuccessPage />} />

                  {/* Protected Customer Routes */}
                  <Route element={<ProtectedCustomerRoute />}>
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/account" element={<AccountPage />} />
                  </Route>

                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route element={<ProtectedAdminRoute />}>
                  <Route element={<AdminLayout />}>
                    <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                    <Route path="/admin/products" element={<AdminProductsPage />} />
                    <Route path="/admin/products/add" element={<AdminAddProductPage />} />
                    <Route path="/admin/products/:id" element={<AdminEditProductPage />} />
                    <Route path="/admin/orders" element={<AdminOrdersPage />} />
                  </Route>
                </Route>
              </Routes>
            </CartProvider>
          </WishlistProvider>
        </AdminAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
