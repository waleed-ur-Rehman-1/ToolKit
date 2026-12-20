import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Footer, Header } from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import ToolPage from './pages/ToolPage.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import PageView from './pages/PageView.jsx';
import PageEdit from './pages/PageEdit.jsx';
import Board from './pages/Board.jsx';
import StaticPage from './pages/StaticPage.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location]);

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tool/:slug" element={<ToolPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/p/:slug" element={<PageView />} />
          <Route path="/edit/:slug" element={<PageEdit />} />
          <Route path="/board" element={<Board />} />
          <Route path="/blog" element={<StaticPage type="blog" />} />
          <Route path="/privacy" element={<StaticPage type="privacy" />} />
          <Route path="/terms" element={<StaticPage type="terms" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}