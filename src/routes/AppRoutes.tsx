import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import SiteLayout from "@/features/marketing/components/SiteLayout";
import HomePage from "@/features/marketing/pages/HomePage";
import AboutPage from "@/features/marketing/pages/AboutPage";
import FeaturesPage from "@/features/marketing/pages/FeaturesPage";
import ContactPage from "@/features/marketing/pages/ContactPage";
import PrivacyPage from "@/features/marketing/pages/PrivacyPage";
import TermsPage from "@/features/marketing/pages/TermsPage";

// Visitors of the public website do not have to download the whole app.
const AppPages = lazy(() => import("./AppPages"));

// Guests come from a QR code, often on a slow connection. Each page is small.
const GUEST_PAGES = {
  "/t/:token": lazy(() => import("@/features/guest/pages/TablePage")),
  "/o/:token": lazy(() => import("@/features/guest/pages/OrderPage")),
  "/stay/:token": lazy(() => import("@/features/guest/pages/StayPage")),
  "/h/:token": lazy(() => import("@/features/guest/pages/HotelDoorPage")),
};

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<SiteLayout><HomePage /></SiteLayout>} />
      <Route path="/about" element={<SiteLayout><AboutPage /></SiteLayout>} />
      <Route path="/features" element={<SiteLayout><FeaturesPage /></SiteLayout>} />
      <Route path="/contact" element={<SiteLayout><ContactPage /></SiteLayout>} />
      <Route path="/privacy" element={<SiteLayout><PrivacyPage /></SiteLayout>} />
      <Route path="/terms" element={<SiteLayout><TermsPage /></SiteLayout>} />
      {Object.entries(GUEST_PAGES).map(([path, Page]) => (
        <Route
          key={path}
          path={path}
          element={
            <Suspense fallback={null}>
              <Page />
            </Suspense>
          }
        />
      ))}
      <Route
        path="*"
        element={
          <Suspense fallback={null}>
            <AppPages />
          </Suspense>
        }
      />
    </Routes>
  );
}
