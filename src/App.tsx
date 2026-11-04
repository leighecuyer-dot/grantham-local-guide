import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { TownProvider } from "@/contexts/TownContext";
import Index from "./pages/Index";
import Categories from "./pages/Categories";
import Category from "./pages/Category";
import Business from "./pages/Business";
import AddListing from "./pages/AddListing";
import Contact from "./pages/Contact";
import About from "./pages/About";
import LocalGuides from "./pages/LocalGuides";
import Advertise from "./pages/Advertise";
import AdvertiseSuccess from "./pages/AdvertiseSuccess";
import AITools from "./pages/AITools";
import Portfolio from "./pages/Portfolio";
import Favorites from "./pages/Favorites";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import ClaimListing from "./pages/ClaimListing";
import Legal from "./pages/Legal";
import CookieBanner from "@/components/CookieBanner";
import ConsentScripts from "@/components/ConsentScripts";

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Redirect root to default town */}
        <Route path="/" element={<Navigate to="/grantham" replace />} />
        
        {/* Admin routes (outside town context) */}
        <Route path="/admin" element={<Admin />} />
        <Route path="/privacy" element={<Navigate to="/grantham/privacy" replace />} />
        <Route path="/cookies" element={<Navigate to="/grantham/cookies" replace />} />
        <Route path="/terms" element={<Navigate to="/grantham/terms" replace />} />

        {/* Redirect common mistaken admin URLs back to /admin */}
        <Route path="/:town/admin/*" element={<Navigate to="/admin" replace />} />
        <Route path="/:domain/:town/admin/*" element={<Navigate to="/admin" replace />} />
        
        {/* Town-based routes */}
        <Route path="/:town/*" element={
          <TownProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/category/:slug" element={<Category />} />
              <Route path="/business/:slug" element={<Business />} />
              <Route path="/add-listing" element={<AddListing />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<About />} />
              <Route path="/local-guides" element={<LocalGuides />} />
              <Route path="/advertise" element={<Advertise />} />
              <Route path="/advertise/success" element={<AdvertiseSuccess />} />
              <Route path="/ai-tools" element={<AITools />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/claim/:slug" element={<ClaimListing />} />
              <Route path="/privacy" element={<Legal kind="privacy" />} />
              <Route path="/cookies" element={<Legal kind="cookies" />} />
              <Route path="/terms" element={<Legal kind="terms" />} />
            </Routes>
          </TownProvider>
        } />
        
        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AnimatedRoutes />
        <CookieBanner />
        <ConsentScripts />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
