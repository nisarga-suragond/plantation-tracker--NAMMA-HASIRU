/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState, createContext, useContext } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db } from "./lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { UserProfile } from "./types";
import React from 'react';

// Pages (will create these)
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import AddPlant from "./pages/AddPlant";
import MapView from "./pages/MapView";
import Analytics from "./pages/Analytics";
import PlantDetail from "./pages/PlantDetail";
import Profile from "./pages/Profile";
import Layout from "./components/Layout";

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType>({ user: null, profile: null, loading: true });

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Fetch or create profile
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          // If first time user, wait a moment for updateProfile if it was just called in signup
          // or just use what we have from firebaseUser
          const newProfile: any = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || "Volunteer",
            email: firebaseUser.email,
            photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`,
            createdAt: serverTimestamp(),
            village: "Regional"
          };
          await setDoc(userDocRef, newProfile);
          // Set local profile after firestore write
          setProfile({
            ...newProfile,
            createdAt: new Date().toISOString() // Local approximation for state
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-forest-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-forest-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-forest-700 font-medium animate-pulse">Growing Namma Hasiru...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      <Router>
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route element={<Layout />}>
            <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/add" element={user ? <AddPlant /> : <Navigate to="/login" />} />
            <Route path="/map" element={user ? <MapView /> : <Navigate to="/login" />} />
            <Route path="/analytics" element={user ? <Analytics /> : <Navigate to="/login" />} />
            <Route path="/plant/:id" element={user ? <PlantDetail /> : <Navigate to="/login" />} />
            <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
          </Route>
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
