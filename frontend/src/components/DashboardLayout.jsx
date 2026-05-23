import TopBar from './TopBar.jsx';
import Sidebar from './Sidebar.jsx';
import useAuthStore from '../store/authStore.js';
import buyerMenu from '../app/buyerMenu.js';
import sellerMenu from '../app/sellerMenu.js';
import adminMenu from '../app/adminMenu.js';

export default function DashboardLayout({ children }) {
  const user = useAuthStore((s) => s.user);
  let menu = buyerMenu;
  if (user?.role === 'seller') menu = sellerMenu;
  if (user?.role === 'admin') menu = adminMenu;

  return (
    <>
      <TopBar />
      <div className="dash-shell">
        <Sidebar items={menu} />
        <main className="dash-main">{children}</main>
      </div>
    </>
  );
}
