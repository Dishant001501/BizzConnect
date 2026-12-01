
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./Components/Navbar.jsx";

import Home from "./Pages/Home.jsx";
import Explore from "./Pages/Explore.jsx";
import TopStartups from "./Pages/TopStartups.jsx";
import StartupProfile from "./Pages/StartupProfile.jsx";
import PRHub from "./Pages/PRHub.jsx";
import Problems from "./Pages/Problems.jsx";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />

        <Route path="/explore" element={<Explore />} />
        <Route path="/top-startups" element={<TopStartups />} />

        {/* REUSABLE STARTUP PROFILE PAGE */}
        <Route
          path="/startup/:source/:id"
          element={<StartupProfile />}
        />

        <Route path="/pr-hub" element={<PRHub />} />
        <Route path="/problems" element={<Problems />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
