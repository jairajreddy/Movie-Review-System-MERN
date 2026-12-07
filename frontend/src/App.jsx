import React from "react";
import { BrowserRouter as Router, Link, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import NavBar from "./components/NavBar";
import Home from "./pages/Home";
import MoviePage from "./pages/MoviePage";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import Dashboard from "./pages/Dashboard";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";
import ReviewsPage from "./pages/ReviewsPage";
import AdminDashboard from "./pages/AdminDashboard";
import "./styles/app.css";
import { useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

const RequireAuth = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="page-loading">Checking your session…</p>;
  if (!user) return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  return <Outlet />;
};

const RequireAdmin = () => {
  const { user, loading } = useAuth();
  if (loading) return <p className="page-loading">Checking your session…</p>;
  if (!user) return <Navigate to="/signin" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

const NotFound = () => (
  <section className="page-title">
    <p className="eyebrow">404</p>
    <h1>Page not found</h1>
    <Link to="/">Return to movies</Link>
  </section>
);

function App() {
  return (
    <ThemeProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <NavBar />
          <main className="app-container">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/movies/:id" element={<MoviePage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/signup" element={<SignUp />} />
              <Route element={<RequireAuth />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/bookings" element={<MyBookings />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
              <Route element={<RequireAdmin />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
