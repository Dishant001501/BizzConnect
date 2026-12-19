
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import { AuthProvider } from "./Context/AuthContext.jsx";

import Navbar from "./Components/Navbar.jsx";
import PageTransition from "./Components/PageTransition.jsx";

// Main pages

import Home from "./Pages/Home.jsx";
import Explore from "./Pages/Explore.jsx";
import TopStartups from "./Pages/TopStartups.jsx";
import StartupProfile from "./Pages/StartupProfile.jsx";
import Problems from "./Pages/Problems.jsx";

// PR Hub pages

import PRHub from "./Pages/PRHub.jsx";
import PublishArticle from "./Pages/PublishArticle.jsx";
import BlogDetails from "./Pages/BlogDetails.jsx";

// Business and information pages

import AboutUs from "./Pages/AboutUs.jsx";
import ContactUs from "./Pages/ContactUs.jsx";
import ListYourBusiness from "./Pages/ListYourBusiness.jsx";

// Authentication pages

import Login from "./Pages/Login.jsx";
import Register from "./Pages/Register.jsx";
import ForgotPassword from "./Pages/ForgotPassword.jsx";
import ResetPassword from "./Pages/ResetPassword.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Navbar />

        <PageTransition>
          <Routes>

            {/* Main pages */}

            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/explore" element={<Explore />} />

            <Route
              path="/top-startups"
              element={<TopStartups />}
            />

            <Route
              path="/startup/:source/:id"
              element={<StartupProfile />}
            />

            <Route path="/problems" element={<Problems />} />

            {/* PR Hub */}

            <Route path="/pr-hub" element={<PRHub />} />

            <Route
              path="/pr-hub/publish"
              element={<PublishArticle />}
            />

            <Route
              path="/pr-hub/:slug"
              element={<BlogDetails />}
            />

            {/* Business and information */}

            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<ContactUs />} />

            <Route
              path="/list-your-business"
              element={<ListYourBusiness />}
            />

            {/* Authentication */}

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/forgot-password"
              element={<ForgotPassword />}
            />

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
