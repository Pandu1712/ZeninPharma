import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './services/queryClient.js';
import { STAFF_ROLES, useAuthStore } from './store/useAuthStore.js';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import Layout from './components/layout/Layout.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import CartPage from './pages/CartPage.jsx';
import WishlistPage from './pages/WishlistPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import OrderTrackingPage from './pages/OrderTrackingPage.jsx';
import QualityPage from './pages/QualityPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import FaqPage from './pages/FaqPage.jsx';
import PolicyPage from './pages/PolicyPage.jsx';
import AccountPage from './pages/AccountPage.jsx';
import CustomerDashboardPage from './pages/CustomerDashboardPage.jsx';
import CustomerOrdersPage from './pages/CustomerOrdersPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import AdminProductsPage from './pages/AdminProductsPage.jsx';
import AdminOrdersPage from './pages/AdminOrdersPage.jsx';
import AdminInventoryPage from './pages/AdminInventoryPage.jsx';
import AdminModulePage from './pages/AdminModulePage.jsx';

function AppRoutes() {
  const fetchMe = useAuthStore((s) => s.fetchMe);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  return (
    <Routes>
      {/* 18 Customer Storefront Pages */}
      <Route path="/" element={<Layout><HomePage /></Layout>} />
      <Route path="/about" element={<Layout><AboutPage /></Layout>} />
      <Route path="/products" element={<Layout><ProductsPage mode="all" /></Layout>} />
      <Route path="/catalogue" element={<Layout><ProductsPage mode="all" /></Layout>} />
      <Route path="/categories" element={<Layout><CategoriesPage /></Layout>} />
      <Route path="/categories/:slug" element={<Layout><ProductsPage mode="category" /></Layout>} />
      <Route path="/products/:slug" element={<Layout><ProductDetailPage /></Layout>} />
      <Route path="/search" element={<Layout><ProductsPage mode="search" /></Layout>} />
      <Route path="/cart" element={<Layout><CartPage /></Layout>} />
      <Route path="/wishlist" element={<Layout><WishlistPage /></Layout>} />
      <Route
        path="/checkout"
        element={
          <Layout>
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          </Layout>
        }
      />
      <Route path="/account" element={<Layout><AccountPage /></Layout>} />
      <Route
        path="/orders"
        element={
          <Layout>
            <ProtectedRoute>
              <CustomerOrdersPage />
            </ProtectedRoute>
          </Layout>
        }
      />
      <Route path="/track-order" element={<Layout><OrderTrackingPage /></Layout>} />
      <Route path="/quality" element={<Layout><QualityPage /></Layout>} />
      <Route path="/contact" element={<Layout><ContactPage /></Layout>} />
      <Route path="/faq" element={<Layout><FaqPage /></Layout>} />
      <Route path="/privacy-policy" element={<Layout><PolicyPage type="privacy" /></Layout>} />
      <Route path="/terms" element={<Layout><PolicyPage type="terms" /></Layout>} />
      <Route path="/shipping-policy" element={<Layout><PolicyPage type="shipping" /></Layout>} />
      <Route path="/return-policy" element={<Layout><PolicyPage type="returns" /></Layout>} />
      <Route path="/refund-policy" element={<Layout><PolicyPage type="refunds" /></Layout>} />
      <Route path="/cancellation-policy" element={<Layout><PolicyPage type="cancellation" /></Layout>} />
      <Route path="/grievance" element={<Layout><PolicyPage type="grievance" /></Layout>} />

      {/* Customer Account Sub-routes */}
      <Route
        path="/dashboard"
        element={
          <Layout>
            <ProtectedRoute>
              <CustomerDashboardPage section="profile" />
            </ProtectedRoute>
          </Layout>
        }
      />
      <Route
        path="/dashboard/addresses"
        element={
          <Layout>
            <ProtectedRoute>
              <CustomerDashboardPage section="addresses" />
            </ProtectedRoute>
          </Layout>
        }
      />
      <Route
        path="/dashboard/orders"
        element={
          <Layout>
            <ProtectedRoute>
              <CustomerOrdersPage />
            </ProtectedRoute>
          </Layout>
        }
      />
      <Route
        path="/dashboard/sessions"
        element={
          <Layout>
            <ProtectedRoute>
              <CustomerDashboardPage section="sessions" />
            </ProtectedRoute>
          </Layout>
        }
      />

      {/* Admin Portal Routes */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminDashboardPage section="Dashboard" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/products"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminProductsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="categories" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/brands"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="brands" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/inventory"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminInventoryPage mode="inventory" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/batches"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminInventoryPage mode="batches" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/expiry"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminInventoryPage mode="expiry" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/orders"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminOrdersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/customers"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="customers" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/prescriptions"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="prescriptions" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/payments"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="payments" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/refunds"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="refunds" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/shipping"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="shipping" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/coupons"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="coupons" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reviews"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="reviews" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/banners"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="banners" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="reports" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminDashboardPage section="Analytics" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/staff"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="staff" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings/website"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="settings-website" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings/seo"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="settings-seo" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings/privacy"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="settings-privacy" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/audit-logs"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo="/admin/login">
            <AdminModulePage module="audit-logs" />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, search]);

  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ScrollToTop />
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
