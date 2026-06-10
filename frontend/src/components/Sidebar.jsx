import { Link, useLocation } from "react-router-dom";
import {
  FaTachometerAlt,
  FaCogs,
  FaCar,
  FaExclamationTriangle,
  FaWrench,
  FaFileInvoiceDollar,
  FaMoneyBillWave,
} from "react-icons/fa";

const NAV_ITEMS = [
  { to: "/dashboard",    icon: <FaTachometerAlt />,       label: "Dashboard"    },
  { to: "/components",   icon: <FaCogs />,                label: "Components"   },
  { to: "/vehicles",     icon: <FaCar />,                 label: "Vehicles"     },
  { to: "/issues",       icon: <FaExclamationTriangle />, label: "Issues"       },
  { to: "/repair-items", icon: <FaWrench />,              label: "Repair Items" },
  { to: "/invoices",     icon: <FaFileInvoiceDollar />,   label: "Invoices"     },
  { to: "/revenue",      icon: <FaMoneyBillWave />,       label: "Revenue"      },
];

const Sidebar = () => {
  const { pathname } = useLocation();

  return (
    <aside className="vsms-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <FaCar />
        </div>
        <span className="sidebar-brand-title">VSMS</span>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ to, icon, label }) => (
          <Link
            key={to}
            to={to}
            className={`sidebar-link${pathname === to ? " active" : ""}`}
          >
            {icon}
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
