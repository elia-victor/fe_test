import { FC, useState } from "react";
import { User, ChevronDown, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface NavbarProps {
  onToggleSidebar: () => void;
}

const Navbar: FC<NavbarProps> = ({ onToggleSidebar }) => {
  const [open, setOpen] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="h-16 bg-gray-100 border-b border-gray-300 flex items-center justify-between px-6 relative">
      <button
        onClick={onToggleSidebar}
        className="flex items-center space-x-2 text-gray-700 hover:text-gray-900"
      >
        <Menu size={22} />
      </button>

      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center space-x-2 text-gray-700 hover:text-gray-900"
        >
          <User size={20} />
          <ChevronDown size={16} />
        </button>

        {open && (
          <div className="absolute right-0 top-12 bg-white shadow-md rounded-md w-32 text-sm z-10">
            <button className="w-full text-left px-4 py-2 hover:bg-gray-100">
              Account
            </button>
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
