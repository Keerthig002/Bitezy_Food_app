import { Route, Routes } from 'react-router-dom';
import CustomerLayout from './layouts/CustomerLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './layouts/AdminLayout';
import DeliveryLayout from './layouts/DeliveryLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import Home from './pages/Home';
import Explore from './pages/Explore';
import RestaurantDetail from './pages/RestaurantDetail';
import Login from './pages/Login';
import StaffLogin from './pages/StaffLogin';
import { ForgotPassword, ResetPassword } from './pages/Password';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import { Addresses, Profile } from './pages/Account';
import AdminDashboard from './pages/admin/Dashboard';
import { AdminCategories, AdminCoupons, AdminFoods, AdminRestaurants } from './pages/admin/Catalog';
import AdminOrders from './pages/admin/Orders';
import { AdminCustomers, AdminDelivery } from './pages/admin/People';
import DeliveryDashboard from './pages/delivery/Dashboard';
import { Empty } from './components/ui';

export default function App() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route index element={<Home />} />
        <Route path="restaurants" element={<Explore />} />
        <Route path="restaurants/:id" element={<RestaurantDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Login mode="register" />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route element={<ProtectedRoute roles={['CUSTOMER']} />}>
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order-success/:id" element={<OrderSuccess />} />
        </Route>
        <Route path="*" element={<Empty icon="🧭" title="Page not found" />} />
      </Route>

      <Route element={<ProtectedRoute roles={['CUSTOMER']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="account" element={<Profile />} />
          <Route path="account/addresses" element={<Addresses />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
        </Route>
      </Route>

      <Route path="admin/login" element={<StaffLogin kind="admin" />} />
      <Route path="admin" element={<ProtectedRoute roles={['ADMIN']} loginPath="/admin/login" />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="restaurants" element={<AdminRestaurants />} />
          <Route path="foods" element={<AdminFoods />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="delivery" element={<AdminDelivery />} />
          <Route path="customers" element={<AdminCustomers />} />
        </Route>
      </Route>

      <Route path="delivery/login" element={<StaffLogin kind="delivery" />} />
      <Route path="delivery" element={<ProtectedRoute roles={['DELIVERY']} loginPath="/delivery/login" />}>
        <Route element={<DeliveryLayout />}><Route index element={<DeliveryDashboard />} /></Route>
      </Route>
    </Routes>
  );
}
