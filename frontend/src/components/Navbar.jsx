import { FaSignOutAlt } from "react-icons/fa";
import { FaUserCircle } from "react-icons/fa";

const Navbar = () => {
  const user = localStorage.getItem("user") || "Admin";

  return (
    <div className="top-navbar">
      <span className="top-navbar-title">Vehicle Service Management System</span>
      <div className="d-flex align-items-center gap-3">
       <div className="d-flex align-items-center gap-2">
          <FaUserCircle
            size={40}
            color="#2563eb"
          />
          <strong>{user}</strong>
        </div>
        <button
          className="btn btn-outline-danger btn-sm"
          onClick={() => {
            localStorage.removeItem("user");
            window.location.href = "/login";
          }}
        >
          <FaSignOutAlt className="me-1" /> Logout
        </button>
      </div>
    </div>
  );
};

export default Navbar;
