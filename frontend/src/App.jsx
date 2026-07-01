import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Spinner } from './components/common/UI';
import Landing from './pages/Landing';
import { Login, Register } from './pages/Auth';
import {
  BuyerDashboard, DemandesList, DemandeDetail,
  NewDemande, Messages, IAAssistant
} from './pages/buyer/BuyerPages';
import {
  SellerDashboard, Produits, SellerDemandes, SellerStats
} from './pages/seller/SellerPages';
import { AdminDashboard } from './pages/admin/AdminPages';
import './styles/index.css';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;
  if (!user)   return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'vendeur' ? '/seller' : '/buyer'} replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Acheteur */}
      <Route path="/buyer"                  element={<ProtectedRoute roles={['acheteur']}><BuyerDashboard /></ProtectedRoute>} />
      <Route path="/buyer/demandes"         element={<ProtectedRoute roles={['acheteur']}><DemandesList /></ProtectedRoute>} />
      <Route path="/buyer/demandes/new"     element={<ProtectedRoute roles={['acheteur']}><NewDemande /></ProtectedRoute>} />
      <Route path="/buyer/demandes/:id"     element={<ProtectedRoute roles={['acheteur']}><DemandeDetail /></ProtectedRoute>} />
      <Route path="/buyer/messages"         element={<ProtectedRoute roles={['acheteur']}><Messages /></ProtectedRoute>} />
      <Route path="/buyer/ia"               element={<ProtectedRoute roles={['acheteur']}><IAAssistant /></ProtectedRoute>} />

      {/* Vendeur */}
      <Route path="/seller"                 element={<ProtectedRoute roles={['vendeur']}><SellerDashboard /></ProtectedRoute>} />
      <Route path="/seller/produits"        element={<ProtectedRoute roles={['vendeur']}><Produits /></ProtectedRoute>} />
      <Route path="/seller/demandes"        element={<ProtectedRoute roles={['vendeur']}><SellerDemandes /></ProtectedRoute>} />
      <Route path="/seller/messages"        element={<ProtectedRoute roles={['vendeur']}><Messages /></ProtectedRoute>} />
      <Route path="/seller/stats"           element={<ProtectedRoute roles={['vendeur']}><SellerStats /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin"                  element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/*"               element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
