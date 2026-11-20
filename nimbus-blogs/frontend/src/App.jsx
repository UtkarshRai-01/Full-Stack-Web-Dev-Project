import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ChatBot from './components/ChatBot/ChatBot';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Posts from './pages/Posts';
import Auth from './pages/Auth';
import PostView from './pages/PostView';
import CreatePost from './pages/CreatePost';
import EditPost from './pages/EditPost';
import Profile from './pages/Profile';
import Bookmarks from './pages/Bookmarks';
import Following from './pages/Following';
import Guidelines from './pages/Guidelines';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Contact from './pages/Contact';
import AdminDashboard from './pages/AdminDashboard';
import AccountDeactivated from './pages/AccountDeactivated';
import PrivateRoute from './components/common/PrivateRoute';


function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="app">
          <Navbar />
          <main>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/post/:slug" element={<PostView />} />
              <Route path="/profile/:username" element={<Profile />} />
              <Route path="/guidelines" element={<Guidelines />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/account-deactivated" element={<AccountDeactivated />} />
              
              {/* Protected Routes */}
              <Route
                path="/posts"
                element={
                  <PrivateRoute>
                    <Posts />
                  </PrivateRoute>
                }
              />
              <Route
                path="/create"
                element={
                  <PrivateRoute>
                    <CreatePost />
                  </PrivateRoute>
                }
              />
              <Route
                path="/edit/:id"
                element={
                  <PrivateRoute>
                    <EditPost />
                  </PrivateRoute>
                }
              />
              <Route
                path="/bookmarks"
                element={
                  <PrivateRoute>
                    <Bookmarks />
                  </PrivateRoute>
                }
              />
              <Route
                path="/following"
                element={
                  <PrivateRoute>
                    <Following />
                  </PrivateRoute>
                }
              />
              
              {/* Admin Route - Protected */}
              <Route
                path="/admin"
                element={
                  <PrivateRoute>
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />
            </Routes>
          </main>
          <Footer />
          <ChatBot /> {/* chatbot will appear on all pages */}
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}


export default App;
