import { BrowserRouter, Route, Routes } from "react-router-dom";
import Footer from "./components/Footer";
import Header from "./components/Header";
import AlertModal from "./Pages/Alert";
import Detail from "./Pages/Detail";
import FormPage from "./Pages/FormPage";
import Homepage from "./Pages/Homepage";
import PrivacyPolicy from "./Pages/PrivacyPolicy";
import StoryList from "./Pages/StoryListPage";
import TopPage from "./Pages/TopPage";
import {
  formPageUri,
  storyListUri,
  topPageUri,
  formPageType,
  formPageStorySlug,
} from "./utils/contentFilterHelper";
import { socket, SocketContext } from "./utils/socket";

const App = () => {
  // Only add form route if not redirecting to story
  const shouldAddFormRoute = formPageType !== "story" || !formPageStorySlug;

  return (
    <SocketContext.Provider value={socket}>
      <BrowserRouter>
        <Header />
        <AlertModal />
        <div id="main" className="page-width">
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path={topPageUri} element={<TopPage />} />
            {shouldAddFormRoute && (
              <Route path={formPageUri} element={<FormPage />} />
            )}
            <Route path="/forms/:slug" element={<FormPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/story/:slug" element={<Detail />} />
            <Route path={storyListUri} element={<StoryList />} />
          </Routes>
        </div>
        <Footer />
      </BrowserRouter>
    </SocketContext.Provider>
  );
};
export default App;
