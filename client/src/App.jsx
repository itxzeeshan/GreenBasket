import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifyOtp";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import VendorHomeStub from "./pages/VendorHomeStub.jsx";
const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      <Route
        path="/vendor"
        element={
          <ProtectedRoute roles={["vendor"]}>
            <VendorHomeStub />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default App;
