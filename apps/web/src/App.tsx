import { Routes, Route, Navigate } from "react-router-dom";
import { isTenantSite } from "./lib/api";
import { PlatformLayout } from "./layouts/PlatformLayout";
import { TenantLayout } from "./layouts/TenantLayout";
import { LandingPage } from "./pages/platform/LandingPage";
import { RegisterPage } from "./pages/platform/RegisterPage";
import { LoginPage } from "./pages/platform/LoginPage";
import { DashboardPage } from "./pages/owner/DashboardPage";
import { WebsitePage } from "./pages/owner/WebsitePage";
import { ServicesPage } from "./pages/owner/ServicesPage";
import { BookingsPage } from "./pages/owner/BookingsPage";
import { OnboardingPage } from "./pages/owner/OnboardingPage";
import { DataOwnershipPage } from "./pages/owner/DataOwnershipPage";
import { PublicHomePage } from "./pages/tenant/PublicHomePage";
import { ClientLoginPage } from "./pages/tenant/ClientLoginPage";
import { ClientRegisterPage } from "./pages/tenant/ClientRegisterPage";
import { BookServicePage } from "./pages/tenant/BookServicePage";
import { ClientPortalPage } from "./pages/tenant/ClientPortalPage";

export function App() {
  const tenantMode = isTenantSite();

  if (tenantMode) {
    return (
      <Routes>
        <Route element={<TenantLayout />}>
          <Route index element={<PublicHomePage />} />
          <Route path="login" element={<ClientLoginPage />} />
          <Route path="register" element={<ClientRegisterPage />} />
          <Route path="book" element={<BookServicePage />} />
          <Route path="portal" element={<ClientPortalPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<PlatformLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="onboarding" element={<OnboardingPage />} />
        <Route path="website" element={<WebsitePage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="data" element={<DataOwnershipPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
