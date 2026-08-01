import { Routes, Route } from "react-router-dom";
import { Header } from "@/components/Header";
import { AdminOverlay } from "@/components/AdminOverlay";
import { Home } from "@/pages/Home";
import { Channel } from "@/pages/Channel";
import { Overview } from "@/pages/Overview";
import { Social } from "@/pages/Social";
import { Steps } from "@/pages/Steps";
import { Admin } from "@/pages/Admin";
import { CreateAuthor } from "@/pages/CreateAuthor";
import { AdminUpload } from "@/pages/AdminUpload";

function App() {
  return (
    // Fixed to the viewport: the screen never scrolls as a whole, like a TV.
    // Only individual regions (a gallery, a long list) scroll internally.
    <div className="flex h-screen flex-col overflow-hidden">
      <Header />

      <main className="min-h-0 flex-1 overflow-hidden">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/channel/:number" element={<Channel />} />
          <Route path="/overview" element={<Overview />} />
          <Route path="/social" element={<Social />} />
          <Route path="/steps" element={<Steps />} />
          <Route
            path="/admin"
            element={
              <AdminOverlay>
                <Admin />
              </AdminOverlay>
            }
          />
          <Route
            path="/admin/create-author"
            element={
              <AdminOverlay>
                <CreateAuthor />
              </AdminOverlay>
            }
          />
          <Route
            path="/admin/create-entry"
            element={
              <AdminOverlay>
                <AdminUpload />
              </AdminOverlay>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
