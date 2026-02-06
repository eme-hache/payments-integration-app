import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import CartDrawer from './components/cart/CartDrawer';
import TransactionPage from './pages/TransactionPage';
import { useAppSelector } from './hooks/useRedux';
import CheckoutPage from './pages/CheckoutPage';
import ProductsPage from './pages/ProductsPage';
import Layout from './components/layout/Layout';
import AuthPage from './pages/AuthPage';

const App: React.FC = () => {
  const user = useAppSelector(state => state.auth.user);

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={user ? <ProductsPage /> : <Navigate to="/auth" />} />
          <Route path="/auth" element={!user ? <AuthPage /> : <Navigate to="/" />} />
          <Route path="/transaction/:id" element={user ? <TransactionPage /> : <Navigate to="/auth" />} />
          <Route path="/checkout" element={user ? <CheckoutPage /> : <Navigate to="/auth" />} />
        </Routes>

        <CartDrawer />
      </Layout>
    </Router>
  );
};

export default App;
