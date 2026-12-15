import { Navbar } from "./Navbar";
import { ActiveDealsBanner } from "./ActiveDealsBanner";
import { MobileBottomNav } from "./MobileBottomNav";
import { Footer } from "./Footer";
import { CartDrawer } from "../cart/CartDrawer";
import { FlyToCartLayer } from "../ui/FlyToCartLayer";
import { CustomCursor } from "../ui/CustomCursor";
function Layout({ children, hideFooter = false }) {
  return <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900 dark:bg-[#11100F] dark:text-stone-100">
      <div className="grain-overlay" aria-hidden="true" />
      <CustomCursor />
      <Navbar />
      <ActiveDealsBanner />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      {!hideFooter && <Footer />}
      <MobileBottomNav />
      <CartDrawer />
      <FlyToCartLayer />
    </div>;
}
export {
  Layout
};
