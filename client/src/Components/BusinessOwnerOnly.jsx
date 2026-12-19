import { useAuth } from "../Context/AuthContext.jsx";

function BusinessOwnerOnly({ children }) {
  const {
    loading,
    isAuthenticated,
    isBusinessOwner,
  } = useAuth();

  if (
    loading ||
    !isAuthenticated ||
    !isBusinessOwner
  ) {
    return null;
  }

  return <>{children}</>;
}

export default BusinessOwnerOnly;