import { useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const MainLayout = ({ children }) => {
  const { pathname } = useLocation();

  if (pathname === "/login" || pathname === "/") {
    return <>{children}</>;
  }

  return (
    <div className="app-wrapper">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <div className="page-body">
          {children}
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
