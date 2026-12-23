import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ui/Primitives';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/auth/RouteGuards';

import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { BecomeSellerPage } from './pages/BecomeSellerPage';
import {
  CheckoutPage,
  PaymentCancelledPage,
  PaymentFailedPage,
  PaymentSuccessPage,
  SandboxCheckoutPage,
} from './pages/CheckoutAndPaymentPages';
import {
  AboutPage,
  AIFinderPage,
  ContactPage,
  CreatorProfilePage,
  NotFoundPage,
  PrivacyPage,
  TermsPage,
  UnauthorizedPage,
} from './pages/StaticPages';

import {
  BuyerOverviewPage,
  BuyerProfilePage,
  BuyerPurchasesPage,
  BuyerReviewsPage,
  BuyerWishlistPage,
} from './pages/dashboard/BuyerDashboardPages';
import {
  SellerAddProductPage,
  SellerEarningsPage,
  SellerOverviewPage,
  SellerProductsPage,
  SellerProfilePage,
  SellerReviewsPage,
  SellerSalesPage,
} from './pages/dashboard/SellerDashboardPages';
import {
  AdminCouponsPage,
  AdminOrdersPage,
  AdminOverviewPage,
  AdminPaymentsPage,
  AdminProductsPage,
  AdminReviewsPage,
  AdminSellersPage,
  AdminUsersPage,
} from './pages/dashboard/AdminDashboardPages';

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <BrowserRouter>
              <Routes>
                {/* Public & Protected Storefront Shell */}
                <Route element={<PublicLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="/explore" element={<ExplorePage />} />
                  <Route path="/products/:slug" element={<ProductDetailsPage />} />
                  <Route path="/creators/:sellerId" element={<CreatorProfilePage />} />
                  <Route path="/ai-finder" element={<AIFinderPage />} />
                  <Route path="/become-a-seller" element={<BecomeSellerPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/unauthorized" element={<UnauthorizedPage />} />

                  {/* Protected Storefront Routes */}
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
                          <h1 className="text-2xl font-bold text-slate-900 mb-6">Account Profile</h1>
                          <BuyerProfilePage />
                        </div>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/checkout"
                    element={
                      <ProtectedRoute>
                        <CheckoutPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/payment/sandbox"
                    element={
                      <ProtectedRoute>
                        <SandboxCheckoutPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/payment/success"
                    element={
                      <ProtectedRoute>
                        <PaymentSuccessPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/payment/failed"
                    element={
                      <ProtectedRoute>
                        <PaymentFailedPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/payment/cancelled"
                    element={
                      <ProtectedRoute>
                        <PaymentCancelledPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Buyer Dashboard */}
                <Route
                  path="/dashboard/buyer"
                  element={
                    <ProtectedRoute allowedRoles={['buyer', 'seller', 'admin']}>
                      <DashboardLayout section="buyer" />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<BuyerOverviewPage />} />
                  <Route path="purchases" element={<BuyerPurchasesPage />} />
                  <Route path="reviews" element={<BuyerReviewsPage />} />
                  <Route path="wishlist" element={<BuyerWishlistPage />} />
                  <Route path="profile" element={<BuyerProfilePage />} />
                </Route>

                {/* Seller Dashboard */}
                <Route
                  path="/dashboard/seller"
                  element={
                    <ProtectedRoute allowedRoles={['seller']}>
                      <DashboardLayout section="seller" />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<SellerOverviewPage />} />
                  <Route path="products" element={<SellerProductsPage />} />
                  <Route path="products/add" element={<SellerAddProductPage />} />
                  <Route path="sales" element={<SellerSalesPage />} />
                  <Route path="earnings" element={<SellerEarningsPage />} />
                  <Route path="reviews" element={<SellerReviewsPage />} />
                  <Route path="profile" element={<SellerProfilePage />} />
                </Route>

                {/* Admin Dashboard */}
                <Route
                  path="/dashboard/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <DashboardLayout section="admin" />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="sellers" element={<AdminSellersPage />} />
                  <Route path="products" element={<AdminProductsPage />} />
                  <Route path="orders" element={<AdminOrdersPage />} />
                  <Route path="payments" element={<AdminPaymentsPage />} />
                  <Route path="reviews" element={<AdminReviewsPage />} />
                  <Route path="coupons" element={<AdminCouponsPage />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
