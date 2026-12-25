import { Outlet } from 'react-router-dom';
import Navbar from './Navbar/Navbar';

/**
 * Shared public layout wrapping the landing and authentication pages.
 */
export default function PublicLayout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
    </>
  );
}
