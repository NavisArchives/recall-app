import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { AuthGuard } from "@/components/AuthGuard";
import { LoginPage } from "@/pages/LoginPage";
import { ProfilesPage } from "@/pages/ProfilesPage";
import { Home } from "@/pages/Home";
import { Channel } from "@/pages/Channel";
import { Overview } from "@/pages/Overview";
import { Social } from "@/pages/Social";
import { Steps } from "@/pages/Steps";
import { AdminDashboard } from "@/pages/admin/AdminDashboard";
import { CreateAuthor } from "@/pages/CreateAuthor";
import { AdminUpload } from "@/pages/AdminUpload";
import { EditChannel } from "@/pages/admin/EditChannel";
import { ChannelsPage } from "@/pages/admin/ChannelsPage";
import { DeletedChannelsPage } from "@/pages/admin/DeletedChannelsPage";
import { ContributorsPage } from "@/pages/admin/ContributorsPage";
import { ContributorProfilePage } from "@/pages/admin/ContributorProfilePage";
import { ContributorEditPage } from "@/pages/admin/ContributorEditPage";
import { ChristineProfilePage } from "@/pages/admin/ChristineProfilePage";
import { ChristineEditPage } from "@/pages/admin/ChristineEditPage";
import { ObservationsPage } from "@/pages/admin/ObservationsPage";

/** The display needs a trusted machine, but nobody in particular signed in. */
function Display({ children }: { children: React.ReactNode }) {
  return <AuthGuard requireProfile={false}>{children}</AuthGuard>;
}

function App() {
  const { pathname } = useLocation();
  // Level 1 and level 2 are deliberately bare: no clock, no channel number,
  // nothing about who lives here before the machine is trusted.
  const chromeless = pathname === "/login" || pathname === "/profiles";

  // Management screens get a slightly brighter muted palette — they are flat
  // panels read up close, not photos read across a room.
  const adminContrast = pathname.startsWith("/admin") ? " admin-contrast" : "";

  return (
    <div className={`flex h-screen flex-col overflow-hidden${adminContrast}`}>
      {!chromeless && <Header />}

      <main className="min-h-0 flex-1 overflow-hidden">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/profiles" element={<ProfilesPage />} />

          {/* Public display — unchanged behaviour */}
          <Route path="/" element={<Display><Home /></Display>} />
          <Route path="/channel/:number" element={<Display><Channel /></Display>} />
          <Route path="/overview" element={<Display><Overview /></Display>} />
          <Route path="/social" element={<Display><Social /></Display>} />
          <Route path="/steps" element={<Display><Steps /></Display>} />

          {/* Management — one page, rendered by role */}
          <Route
            path="/admin"
            element={
              <AuthGuard allow={["admin", "co_author"]}>
                <AdminDashboard />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/create-entry"
            element={
              <AuthGuard allow={["admin", "co_author"]}>
                <AdminUpload />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/edit-channel/:id"
            element={
              <AuthGuard allow={["admin", "co_author"]}>
                <EditChannel />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/channels"
            element={
              <AuthGuard allow={["admin", "co_author"]}>
                <ChannelsPage />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/channels/deleted"
            element={
              <AuthGuard allow={["admin"]}>
                <DeletedChannelsPage />
              </AuthGuard>
            }
          />
          <Route path="/admin/archived" element={<Navigate to="/admin/channels/deleted" replace />} />
          <Route
            path="/admin/create-author"
            element={
              <AuthGuard allow={["admin"]}>
                <CreateAuthor />
              </AuthGuard>
            }
          />
          {/* People management is an admin's alone — it holds contact details */}
          <Route
            path="/admin/contributors"
            element={
              <AuthGuard allow={["admin"]}>
                <ContributorsPage />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/contributors/:id"
            element={
              <AuthGuard allow={["admin"]}>
                <ContributorProfilePage />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/contributors/:id/edit"
            element={
              <AuthGuard allow={["admin"]}>
                <ContributorEditPage />
              </AuthGuard>
            }
          />
          {/* Christine's profile: both roles may look, only an admin may edit */}
          <Route
            path="/admin/christine"
            element={
              <AuthGuard allow={["admin", "co_author"]}>
                <ChristineProfilePage />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/christine/edit"
            element={
              <AuthGuard allow={["admin"]}>
                <ChristineEditPage />
              </AuthGuard>
            }
          />
          <Route
            path="/admin/observations"
            element={
              <AuthGuard allow={["admin"]}>
                <ObservationsPage />
              </AuthGuard>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
