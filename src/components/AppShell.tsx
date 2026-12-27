import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

import { Sidebar, Topbar } from "@/components/layout";
import BottomNav from "@/components/layout/BottomNav";

type Props = {
  children: ReactNode;
};

export default function AppShell({ children }: Props) {
  // Remember where the phone menu was opened, so any link also closes it.
  const { key } = useLocation();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const menuOpen = openedAt === key;

  return (
    <div className={`cybrez-app-shell ${menuOpen ? "is-menu-open" : ""}`}>
      <Sidebar />

      <div className="cybrez-main">
        <Topbar />

        <main className="cybrez-content">{children}</main>
      </div>

      <BottomNav
        menuOpen={menuOpen}
        onToggleMenu={() => setOpenedAt(menuOpen ? null : key)}
      />
    </div>
  );
}
