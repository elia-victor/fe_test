import { FC, useState } from "react";
import { Home, FileText, Layers, ChevronRight, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom"; // ✅

interface SidebarProps {
  collapsed: boolean;
}

interface MenuItem {
  name: string;
  icon: JSX.Element;
  path?: string;
  children?: { name: string; path: string }[]; // ✅ updated
}

const menu: MenuItem[] = [
  { name: "Dashboard", icon: <Home size={18} />, path: "/dashboard" },
  {
    name: "Laporan Lalin",
    icon: <FileText size={18} />,
    children: [
      { name: "Laporan Per Hari", path: "/report/days" },
    ],
  },
  { name: "Master Gerbang", icon: <Layers size={18} />, path: "/gate" },
];

const Sidebar: FC<SidebarProps> = ({ collapsed }) => {
  const [active, setActive] = useState<string>("Dashboard");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleToggle = (menuName: string) => {
    setOpenMenu((prev) => (prev === menuName ? null : menuName));
  };

  return (
    <div
      className={`${
        collapsed ? "w-16" : "w-64"
      } bg-gray-900 text-gray-200 flex flex-col transition-all duration-300`}
    >
      {/* Logo */}
      <div className="flex items-center justify-center h-16 border-b border-gray-700">
        <img
          src="/src/assets/logo.png"
          alt="App Logo"
          className={`${
            !collapsed
              ? "w-24 h-10 object-contain rounded-md"
              : "w-10 h-10 object-cover rounded-full"
          }`}
        />
      </div>

      {/* Menu List */}
      <div className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menu.map((item) => (
          <div key={item.name}>
            <button
              onClick={() => {
                if (item.children) handleToggle(item.name);
                else {
                  setActive(item.name);
                  navigate(item.path!);
                }
              }}
              className={`flex items-center p-2 rounded-md hover:bg-gray-800 ${
                active === item.name && "bg-gray-800"
              } ${!collapsed && "w-full"}`}
            >
              <div className="flex items-center">
                {item.icon}
                {!collapsed && <span className="ml-3">{item.name}</span>}
              </div>

              {!collapsed && item.children && (
                <div className="ml-auto text-gray-400">
                  {openMenu === item.name ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}
                </div>
              )}
            </button>

            {/* Children */}
            {!collapsed && item.children && (
              <div
                className={`ml-8 mt-1 space-y-1 text-sm text-gray-400 transition-all duration-300 ${
                  openMenu === item.name
                    ? "max-h-40 opacity-100"
                    : "max-h-0 opacity-0 overflow-hidden"
                }`}
              >
                {item.children.map((child) => (
                  <button
                    key={child.name}
                    onClick={() => {
                      setActive(child.name);
                      navigate(child.path);
                    }}
                    className={`block w-full text-left px-2 py-1 rounded hover:text-gray-200 ${
                      active === child.name ? "text-white" : ""
                    }`}
                  >
                    {child.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
