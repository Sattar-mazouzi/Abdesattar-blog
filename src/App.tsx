import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useTheme } from './hooks/useTheme';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { BlogPage } from './pages/BlogPage';
import { TutorialsPage } from './pages/TutorialsPage';
import { NewsPage } from './pages/NewsPage';
import { PostReaderPage } from './pages/PostReaderPage';
import { AboutPage } from './pages/AboutPage';

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <HashRouter>
      <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#0F172A] transition-colors duration-150 dark:bg-[#0B0F19] dark:text-[#F8FAFC]">
        <Navbar theme={theme} onToggleTheme={toggleTheme} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<PostReaderPage />} />
            <Route path="/tutorials" element={<TutorialsPage />} />
            <Route path="/tutorials/:slug" element={<PostReaderPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/post/:slug" element={<PostReaderPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  );
}
