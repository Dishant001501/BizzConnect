import { useLocation } from "react-router-dom";
import "../Styles/PageTransition.css";

function PageTransition({ children }) {
  const location = useLocation();

  const isHomePage =
    location.pathname === "/" ||
    location.pathname === "/home";

  return (
    <div
      key={location.pathname}
      className={
        isHomePage
          ? "page-transition-container"
          : "page-transition-container page-enter"
      }
    >
      {children}
    </div>
  );
}

export default PageTransition;