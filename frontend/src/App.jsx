import React from 'react';
import { TrainProvider } from './context/Context';
import Home from "./pages/Home"
import Search from "./pages/Search"
import Login from "./pages/Login"
import ProfileSetup from "./pages/ProfileSetup"
import Dashboard from "./pages/Dashboard"
import UserProfile from "./pages/UserProfile"
import ChatPage from "./pages/ChatPage"
import FriendsPage from "./pages/FriendsPage"
import NotFound from "./pages/NotFound"
import ProtectedRoute from "./components/routing/ProtectedRoute"
import { Routes, Route, Navigate } from "react-router-dom";


function App() {
  return (
    <TrainProvider>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home/>}/>
          <Route path="/search" element={<Search/>}/>
          <Route path="/results" element={<Navigate to="/search" replace />}/>
          <Route path="/login" element={<Login/>}/>
          <Route path="/profile-setup" element={<ProtectedRoute><ProfileSetup/></ProtectedRoute>}/>
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/>
          <Route path="/friends" element={<ProtectedRoute><FriendsPage/></ProtectedRoute>}/>
          <Route path="/user-profile/:userId" element={<ProtectedRoute><UserProfile/></ProtectedRoute>}/>
          <Route path="/chat/:userId" element={<ProtectedRoute><ChatPage/></ProtectedRoute>}/>
          <Route path="*" element={<NotFound/>}/>
        </Routes>
      </div>
    </TrainProvider>
  );
}

export default App;
