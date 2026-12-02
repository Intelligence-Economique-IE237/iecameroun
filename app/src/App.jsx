import { useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigationType,
  useLocation,
} from "react-router-dom";
import PageContainer from "./pages/PageContainer";
import Evenements from "./pages/Evenements";
import Evenement from "./pages/Evenement";
import Actualites from "./pages/Actualites";
import Actualite from "./pages/Actualite";
import Publications from "./pages/Publications";
import MentionsLegales from "./pages/MentionsLegales";
import Confidentialite from "./pages/Confidentialite";

function App() {
  const action = useNavigationType();
  const location = useLocation();
  const pathname = location.pathname;

  useEffect(() => {
    if (action !== "POP") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [action, pathname]);

  useEffect(() => {
    let title = "";
    let metaDescription = "";

    switch (pathname) {
      case "/":
        title = "";
        metaDescription = "";
        break;
    }

    if (title) {
      document.title = title;
    }

    if (metaDescription) {
      const metaDescriptionTag = document.querySelector(
        'head > meta[name="description"]',
      );
      if (metaDescriptionTag) {
        metaDescriptionTag.content = metaDescription;
      }
    }
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<PageContainer />} />
      <Route path="/evenements" element={<Evenements />} />
      <Route path="/evenements/:slug" element={<Evenement />} />
      <Route path="/publications" element={<Publications />} />
      <Route path="/actualites" element={<Actualites />} />
      <Route path="/actualites/:slug" element={<Actualite />} />
      <Route path="/mentions-legales" element={<MentionsLegales />} />
      <Route path="/politique-de-confidentialite" element={<Confidentialite />} />
      {/* Ancienne adresse de la page MOPIET */}
      <Route path="/mopiet-2026" element={<Navigate to="/evenements/mopiet-2026" replace />} />
    </Routes>
  );
}
export default App;
