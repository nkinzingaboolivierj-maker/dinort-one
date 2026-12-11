import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

/**
 * Shell stays synchronous and server-free so both server *and* client pages can
 * render inside it. User identity is fetched by the Topbar itself via /api/auth/session,
 * which keeps this component safe to import from a "use client" file.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-canvas overflow-x-clip">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main id="main" className="mx-auto w-full max-w-shell flex-1 px-5 pb-24 pt-7 sm:px-8 sm:pt-9 lg:pb-12">
          {children}
        </main>
      </div>
    </div>
  );
}
