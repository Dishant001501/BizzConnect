import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

// ==========================================
// AUTH CONTEXT
// ==========================================

import { AuthProvider } from "./Context/AuthContext.jsx";

// ==========================================
// COMPONENTS
// ==========================================

import Navbar from "./Components/Navbar.jsx";
import PageTransition from "./Components/PageTransition.jsx";

// ==========================================
// EXISTING PAGES
// ==========================================

import Home from "./Pages/Home.jsx";
import Explore from "./Pages/Explore.jsx";
import TopStartups from "./Pages/TopStartups.jsx";
import StartupProfile from "./Pages/StartupProfile.jsx";
import PRHub from "./Pages/PRHub.jsx";
import PublishArticle from "./Pages/PublishArticle.jsx";
import Problems from "./Pages/Problems.jsx";

// ==========================================
// ABOUT AND CONTACT PAGES
// ==========================================

import AboutUs from "./Pages/AboutUs.jsx";
import ContactUs from "./Pages/ContactUs.jsx";

// ==========================================
// BUSINESS PAGES
// ==========================================

import ListYourBusiness from "./Pages/ListYourBusiness.jsx";

// ==========================================
// AUTHENTICATION PAGES
// ==========================================

import Login from "./Pages/Login.jsx";
import Register from "./Pages/Register.jsx";

// ==========================================
// PASSWORD RECOVERY PAGES
// ==========================================

import ForgotPassword from "./Pages/ForgotPassword.jsx";
import ResetPassword from "./Pages/ResetPassword.jsx";

// ==========================================
// MAIN APP
// ==========================================

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        {/* NAVBAR - OUTSIDE PAGE ANIMATION */}

        <Navbar />

        {/* GLOBAL PAGE TRANSITION */}

        <PageTransition>

          <Routes>

            {/* HOME */}

            <Route
              path="/"
              element={<Home />}
            />

            <Route
              path="/home"
              element={<Home />}
            />

            {/* EXPLORE */}

            <Route
              path="/explore"
              element={<Explore />}
            />

            {/* TOP STARTUPS */}

            <Route
              path="/top-startups"
              element={<TopStartups />}
            />

            {/* STARTUP PROFILE */}

            <Route
              path="/startup/:source/:id"
              element={<StartupProfile />}
            />

            {/* PR HUB */}

            <Route
              path="/pr-hub"
              element={<PRHub />}
            />

            <Route
              path="/pr-hub/publish"
              element={<PublishArticle />}
            />

            {/* PROBLEMS */}

            <Route
              path="/problems"
              element={<Problems />}
            />

            {/* ABOUT US */}

            <Route
              path="/about"
              element={<AboutUs />}
            />

            {/* CONTACT US */}

            <Route
              path="/contact"
              element={<ContactUs />}
            />

            {/* LIST YOUR BUSINESS */}

            <Route
              path="/list-your-business"
              element={<ListYourBusiness />}
            />

            {/* AUTHENTICATION */}

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />

            {/* FORGOT PASSWORD */}

            <Route
              path="/forgot-password"
              element={<ForgotPassword />}
            />

            {/* RESET PASSWORD */}

            <Route
              path="/reset-password"
              element={<ResetPassword />}
            />

          </Routes>

        </PageTransition>

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;