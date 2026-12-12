import { Outlet } from 'react-router-dom';
import Backdrop from './Backdrop';
import Footer from './Footer';

export default function Layout() {
  return (
    <>
      <Backdrop />
      <div className="site-content">
        <a href="#main" className="skip-link">Skip to content</a>
        <main id="main"><Outlet /></main>
        <Footer />
      </div>
    </>
  );
}
