import { Outlet } from 'react-router-dom';
import { CartDrawer } from '../cart/CartDrawer';
import { AnnouncementBar } from './AnnouncementBar';
import { Footer } from './Footer';
import { Header } from './Header';

export function StorefrontLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#1A3763]">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
