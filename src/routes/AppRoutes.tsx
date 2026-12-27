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

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<SiteLayout><HomePage /></SiteLayout>} />
      <Route path="/about" element={<SiteLayout><AboutPage /></SiteLayout>} />
      <Route path="/features" element={<SiteLayout><FeaturesPage /></SiteLayout>} />
      <Route path="/contact" element={<SiteLayout><ContactPage /></SiteLayout>} />
      <Route path="/privacy" element={<SiteLayout><PrivacyPage /></SiteLayout>} />
      <Route path="/terms" element={<SiteLayout><TermsPage /></SiteLayout>} />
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
