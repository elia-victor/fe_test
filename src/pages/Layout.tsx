import { FC, ReactNode, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

interface LayoutProps {
  children: ReactNode;
}

const Layout: FC<LayoutProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar collapsed={isCollapsed} />
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <Navbar onToggleSidebar={() => setIsCollapsed(!isCollapsed)} />
        <main className="flex-1 p-6 overflow-y-auto w-full">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
