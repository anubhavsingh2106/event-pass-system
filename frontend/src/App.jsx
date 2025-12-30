import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Home from "./pages/Home";
import Registration from "./components/Registration";
import Payment from "./components/Payment";
import Success from "./components/Success";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import { verifyAdminToken } from "./services/api";

function App() {
  const [bookingData, setBookingData] = useState(() => {
    // Persist booking data in sessionStorage
    const saved = sessionStorage.getItem("bookingData");
    return saved ? JSON.parse(saved) : null;
  });

  const [paymentData, setPaymentData] = useState(() => {
    const saved = sessionStorage.getItem("paymentData");
    return saved ? JSON.parse(saved) : null;
  });

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    checkAuthentication();
  }, []);

  useEffect(() => {
    // Save booking data to sessionStorage
    if (bookingData) {
      sessionStorage.setItem("bookingData", JSON.stringify(bookingData));
    }
  }, [bookingData]);

  useEffect(() => {
    // Save payment data to sessionStorage
    if (paymentData) {
      sessionStorage.setItem("paymentData", JSON.stringify(paymentData));
    }
  }, [paymentData]);

  const checkAuthentication = async () => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      try {
        await verifyAdminToken();
        setIsAdminAuthenticated(true);
      } catch (error) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        setIsAdminAuthenticated(false);
      }
    }
    setCheckingAuth(false);
  };

  const handleRegistrationComplete = (data) => {
    console.log("✅ Registration complete:", data);
    setBookingData(data);
  };

  const handlePaymentComplete = (data) => {
    console.log("✅ Payment complete:", data);
    setPaymentData(data);
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
  };

  const handleBackToHome = () => {
    setBookingData(null);
    setPaymentData(null);
    sessionStorage.removeItem("bookingData");
    sessionStorage.removeItem("paymentData");
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />

        <Route
          path="/register"
          element={
            <Registration
              onComplete={handleRegistrationComplete}
              onBack={handleBackToHome}
            />
          }
        />

        <Route
          path="/payment"
          element={
            bookingData ? (
              <Payment
                bookingData={bookingData}
                onComplete={handlePaymentComplete}
                onBack={() => window.history.back()}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/success"
          element={
            paymentData ? (
              <Success
                paymentData={paymentData}
                onBackToHome={handleBackToHome}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Secret Admin Route */}
        <Route
          path="/adminpg321"
          element={
            isAdminAuthenticated ? (
              <Navigate to="/adminpg321/dashboard" replace />
            ) : (
              <AdminLogin
                onLoginSuccess={handleAdminLoginSuccess}
                onBack={handleBackToHome}
              />
            )
          }
        />

        <Route
          path="/adminpg321/dashboard"
          element={
            isAdminAuthenticated ? (
              <AdminDashboard
                onBack={handleBackToHome}
                onLogout={handleAdminLogout}
              />
            ) : (
              <Navigate to="/adminpg321" replace />
            )
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
