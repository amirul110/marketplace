import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

import Login from '../pages/auth/Login.jsx';
import Beranda from '../pages/Beranda.jsx';
import DetailProduk from '../pages/DetailProduk.jsx';
import Pembayaran from '../pages/buyer/Pembayaran.jsx';
import PesananSaya from '../pages/buyer/PesananSaya.jsx';
import OrderDetail from '../pages/buyer/OrderDetail.jsx';
import FormulirRefund from '../pages/buyer/FormulirRefund.jsx';
import DashboardToko from '../pages/seller/DashboardToko.jsx';
import PanelSengketa from '../pages/admin/PanelSengketa.jsx';
import DisputeDetail from '../pages/admin/DisputeDetail.jsx';

export default function AppRouter() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Beranda />} />
      <Route path="/products/:id" element={<DetailProduk />} />
      <Route path="/login" element={<Login />} />

      {/* Buyer */}
      <Route
        path="/buyer/checkout/:productId"
        element={
          <ProtectedRoute roles={['buyer']}><Pembayaran /></ProtectedRoute>
        }
      />
      <Route
        path="/buyer/orders"
        element={
          <ProtectedRoute roles={['buyer']}><PesananSaya /></ProtectedRoute>
        }
      />
      <Route
        path="/buyer/orders/:id"
        element={
          <ProtectedRoute roles={['buyer']}><OrderDetail /></ProtectedRoute>
        }
      />
      <Route
        path="/buyer/orders/:id/refund"
        element={
          <ProtectedRoute roles={['buyer']}><FormulirRefund /></ProtectedRoute>
        }
      />

      {/* Seller */}
      <Route
        path="/seller/dashboard"
        element={
          <ProtectedRoute roles={['seller']}><DashboardToko /></ProtectedRoute>
        }
      />
      <Route
        path="/seller/refunds"
        element={
          <ProtectedRoute roles={['seller']}><DashboardToko /></ProtectedRoute>
        }
      />

      {/* Admin */}
      <Route
        path="/admin/disputes"
        element={
          <ProtectedRoute roles={['admin']}><PanelSengketa /></ProtectedRoute>
        }
      />
      <Route
        path="/admin/disputes/:id"
        element={
          <ProtectedRoute roles={['admin']}><DisputeDetail /></ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
