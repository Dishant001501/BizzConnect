import { BrowserRouter, Routes, Route } from "react-router-dom";

// AUTH CONTEXT
import { AuthProvider } from "./Context/AuthContext.jsx";

// COMPONENTS
import Navbar from "./Components/Navbar.jsx";

// EXISTING PAGES
import Home from "./Pages/Home.jsx";
import Explore from "./Pages/Explore.jsx";
import TopStartups from "./Pages/TopStartups.jsx";
import StartupProfile from "./Pages/StartupProfile.jsx";
import PRHub from "./Pages/PRHub.jsx";
import Problems from "./Pages/Problems.jsx";

// BUSINESS PAGES
import ListYourBusiness from "./Pages/ListYourBusiness.jsx";

// AUTHENTICATION PAGES
import Login from "./Pages/Login.jsx";
import Register from "./Pages/Register.jsx";

// PASSWORD RECOVERY PAGES
import ForgotPassword from "./Pages/ForgotPassword.jsx";
import ResetPassword from "./Pages/ResetPassword.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Navbar />

        <Routes>

          {/* HOME */}
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />

          {/* EXPLORE */}
          <Route path="/explore" element={<Explore />} />

          {/* TOP STARTUPS */}
          <Route
            path="/top-startups"
            element={<TopStartups />}
          />

          {/* REUSABLE STARTUP PROFILE PAGE */}
          <Route
            path="/startup/:source/:id"
            element={<StartupProfile />}
          />

          {/* PR HUB */}
          <Route
            path="/pr-hub"
            element={<PRHub />}
          />

          {/* PROBLEMS */}
          <Route
            path="/problems"
            element={<Problems />}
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

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;