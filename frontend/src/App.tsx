import { Routes, Route, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { RequireRole } from "@/components/RequireRole";
import { CAN_MANAGE_PEOPLE, CAN_WRITE_CONTENT } from "@/lib/SessionContext";
import { SignIn } from "@/pages/SignIn";
import { Home } from "@/pages/Home";
import { Channel } from "@/pages/Channel";
import { Overview } from "@/pages/Overview";
import { Social } from "@/pages/Social";
import { Steps } from "@/pages/Steps";
import { Admin } from "@/pages/Admin";
import { CreateAuthor } from "@/pages/CreateAuthor";
import { AdminUpload } from "@/pages/AdminUpload";

const ALL_ROLES = ["viewer", "contributor", "admin"] as const;

function App() {
  const { pathname } = useLocation();
  const isSignIn = pathname === "/sign-in";

  return (
    // Fixed to the viewport: the screen never scrolls as a whole, like a TV.
    // Only individual regions (a gallery, a long list) scroll internally.
    <div className="flex h-screen flex-col overflow-hidden">
      {!isSignIn && <Header />}

      <main className="min-h-0 flex-1 overflow-hidden">
        <Routes>
          <Route path="/sign-in" element={<SignIn />} />

          {/* The display — everyone who is signed in may look. */}
          <Route
            path="/"
            element={
              <RequireRole allow={[...ALL_ROLES]}>
                <Home />
              </RequireRole>
            }
          />
          <Route
            path="/channel/:number"
            element={
              <RequireRole allow={[...ALL_ROLES]}>
                <Channel />
              </RequireRole>
            }
          />
          <Route
            path="/overview"
            element={
              <RequireRole allow={[...ALL_ROLES]}>
                <Overview />
              </RequireRole>
            }
          />
          <Route
            path="/social"
            element={
              <RequireRole allow={[...ALL_ROLES]}>
                <Social />
              </RequireRole>
            }
          />
          <Route
            path="/steps"
            element={
              <RequireRole allow={[...ALL_ROLES]}>
                <Steps />
              </RequireRole>
            }
          />

          {/* Management — never reachable by the viewer. */}
          <Route
            path="/admin"
            element={
              <RequireRole allow={CAN_WRITE_CONTENT}>
                <Admin />
              </RequireRole>
            }
          />
          <Route
            path="/admin/create-entry"
            element={
              <RequireRole allow={CAN_WRITE_CONTENT}>
                <AdminUpload />
              </RequireRole>
            }
          />
          <Route
            path="/admin/create-author"
            element={
              <RequireRole allow={CAN_MANAGE_PEOPLE}>
                <CreateAuthor />
              </RequireRole>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
