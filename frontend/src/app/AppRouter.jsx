import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

import Login from '../pages/auth/Login.jsx';
import Beranda from '../pages/Beranda.jsx';
import DetailProduk from '../pages/DetailProduk.jsx';
import Pembayaran from '../pages/buyer/Pembayaran.jsx';
import PembayaranGateway from '../pages/buyer/PembayaranGateway.jsx';
import PesananSaya from '../pages/buyer/PesananSaya.jsx';
import OrderDetail from '../pages/buyer/OrderDetail.jsx';
import FormulirRefund from '../pages/buyer/FormulirRefund.jsx';
import Profile from '../pages/buyer/Profile.jsx';
import Chat from '../pages/Chat.jsx';
import DashboardToko from '../pages/seller/DashboardToko.jsx';
import SellerPendingRefunds from '../pages/seller/PendingRefunds.jsx';
import SellerFinancial from '../pages/seller/FinancialReports.jsx';
import SellerSettings from '../pages/seller/Settings.jsx';
import PanelSengketa from '../pages/admin/PanelSengketa.jsx';
import DisputeDetail from '../pages/admin/DisputeDetail.jsx';
import AdminReports from '../pages/admin/Reports.jsx';
import AdminPendingRefunds from '../pages/admin/AdminPendingRefunds.jsx';
import AdminSettings from '../pages/admin/Settings.jsx';

export default function AppRouter() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Beranda />} />
      <Route path="/products/:id" element={<DetailProduk />} />
      <Route path="/login" element={<Login />} />

      {/* Buyer */}
      <Route path="/buyer/checkout/:productId" element={<ProtectedRoute roles={['buyer']}><Pembayaran /></ProtectedRoute>} />
      <Route path="/buyer/payment/:orderId" element={<ProtectedRoute roles={['buyer']}><PembayaranGateway /></ProtectedRoute>} />
      <Route path="/buyer/orders" element={<ProtectedRoute roles={['buyer']}><PesananSaya /></ProtectedRoute>} />
      <Route path="/buyer/orders/:id" element={<ProtectedRoute roles={['buyer']}><OrderDetail /></ProtectedRoute>} />
      <Route path="/buyer/orders/:id/refund" element={<ProtectedRoute roles={['buyer']}><FormulirRefund /></ProtectedRoute>} />
      <Route path="/buyer/profile" element={<ProtectedRoute roles={['buyer']}><Profile /></ProtectedRoute>} />
      <Route path="/buyer/chat" element={<ProtectedRoute roles={['buyer']}><Chat /></ProtectedRoute>} />
      <Route path="/buyer/chat/:id" element={<ProtectedRoute roles={['buyer']}><Chat /></ProtectedRoute>} />

      {/* Seller */}
      <Route path="/seller/dashboard" element={<ProtectedRoute roles={['seller']}><DashboardToko /></ProtectedRoute>} />
      <Route path="/seller/refunds" element={<ProtectedRoute roles={['seller']}><SellerPendingRefunds /></ProtectedRoute>} />
      <Route path="/seller/financial" element={<ProtectedRoute roles={['seller']}><SellerFinancial /></ProtectedRoute>} />
      <Route path="/seller/settings" element={<ProtectedRoute roles={['seller']}><SellerSettings /></ProtectedRoute>} />
      <Route path="/seller/chat" element={<ProtectedRoute roles={['seller']}><Chat /></ProtectedRoute>} />
      <Route path="/seller/chat/:id" element={<ProtectedRoute roles={['seller']}><Chat /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin/disputes" element={<ProtectedRoute roles={['admin']}><PanelSengketa /></ProtectedRoute>} />
      <Route path="/admin/disputes/:id" element={<ProtectedRoute roles={['admin']}><DisputeDetail /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute roles={['admin']}><AdminReports /></ProtectedRoute>} />
      <Route path="/admin/refunds" element={<ProtectedRoute roles={['admin']}><AdminPendingRefunds /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute roles={['admin']}><AdminSettings /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
