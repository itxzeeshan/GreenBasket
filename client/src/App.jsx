import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifyOtp";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import VendorHome from "./pages/VendorHome.jsx";
import VendorLayout from "./layouts/VendorLayout.jsx";
import OpenShop from "./pages/vendor/OpenShop.jsx";
import StoreSettings from "./pages/vendor/StoreSettings.jsx";
const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      {/* Guard: only logged-in vendors pass. It renders <Outlet /> for children */}
      <Route element={<ProtectedRoute roles={["vendor"]} />}>
        {/* Layout: header + nav shared by all /vendor pages */}
        <Route path="/vendor" element={<VendorLayout />}>
          <Route index element={<VendorHome />} />
          <Route path="open-shop" element={<OpenShop />} />
          <Route path="settings" element={<StoreSettings />} />
          <Route path="products" element={<h2>Products in Chapter 12</h2>} />
        </Route>
      </Route>
    </Routes>
  );
};

export default App;
