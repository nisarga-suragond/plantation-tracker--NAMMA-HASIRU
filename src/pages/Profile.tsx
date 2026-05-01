import { useState } from "react";
import { auth, db } from "../lib/firebase";
import { updateDoc, doc } from "firebase/firestore";
import { updateProfile, signOut } from "firebase/auth";
import { useAuth } from "../App";
import { Card, Button, Input } from "../components/ui";
import { User, MapPin, Mail, LogOut, Loader2, Camera, ShieldCheck, Award } from "lucide-react";
import { useNavigate } from "react-router-dom";
import React from 'react';

export default function Profile() {
  const { profile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || "");
  const [village, setVillage] = useState(profile?.village || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    setMessage("");
    try {
      // Update Firebase Auth
      await updateProfile(auth.currentUser, { displayName });
      
      // Update Firestore
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        displayName,
        village,
        updatedAt: new Date().toISOString()
      });

      setMessage("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      setMessage("Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-bento-forest-900 tracking-tight">Your Profile</h1>
        <Button variant="ghost" onClick={handleLogout} className="text-red-600 hover:bg-red-50 font-bold gap-2">
            <LogOut className="w-4 h-4" /> Logout
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <Card className="md:col-span-1 flex flex-col items-center text-center p-8 bg-bento-forest-900 text-white relative overflow-hidden">
           <div className="relative z-10">
              <div className="relative mb-6">
                <img 
                  src={profile?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=leaf"} 
                  className="w-24 h-24 rounded-full border-4 border-white/20 mx-auto" 
                  alt="Avatar"
                />
                <button className="absolute bottom-0 right-0 p-2 bg-bento-forest-700 rounded-full border-2 border-bento-forest-900 hover:bg-bento-forest-600 transition-colors">
                  <Camera className="w-4 h-4 text-white" />
                </button>
              </div>
              <h2 className="text-xl font-bold truncate">{profile?.displayName || "Volunteer"}</h2>
              <p className="text-[10px] uppercase font-bold text-bento-forest-400 tracking-widest mt-1">Village: {profile?.village || "Regional"}</p>
              
              <div className="mt-8 pt-8 border-t border-white/10 flex flex-col gap-4">
                 <div className="flex items-center gap-3 text-left">
                    <ShieldCheck className="w-5 h-5 text-bento-forest-300" />
                    <div>
                      <div className="text-[10px] uppercase font-bold opacity-60">Status</div>
                      <div className="text-xs font-bold font-mono">Verified Citizen</div>
                    </div>
                 </div>
                 <div className="flex items-center gap-3 text-left">
                    <Award className="w-5 h-5 text-amber-400" />
                    <div>
                      <div className="text-[10px] uppercase font-bold opacity-60">Level</div>
                      <div className="text-xs font-bold font-mono">Elite Planter</div>
                    </div>
                 </div>
              </div>
           </div>
           {/* Decorative elements */}
           <div className="absolute top-[-20px] left-[-20px] w-16 h-16 bg-bento-forest-800 rounded-full opacity-50 blur-xl"></div>
           <div className="absolute bottom-[-40px] right-[-40px] w-32 h-32 bg-bento-forest-700/50 rounded-full border border-white/5"></div>
        </Card>

        {/* Edit Form */}
        <Card className="md:col-span-2 p-8">
           <form onSubmit={handleUpdate} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-extrabold text-bento-text-muted tracking-widest pl-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bento-text-muted" />
                    <Input 
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="pl-10 h-12"
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-extrabold text-bento-text-muted tracking-widest pl-1">Village / Region</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bento-text-muted" />
                    <Input 
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      className="pl-10 h-12"
                      placeholder="e.g. Melukote, Hassan"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5 opacity-50 cursor-not-allowed">
                  <label className="text-[10px] uppercase font-extrabold text-bento-text-muted tracking-widest pl-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bento-text-muted" />
                    <Input 
                      value={profile?.email || ""}
                      readOnly
                      className="pl-10 h-12 bg-bento-bg"
                    />
                  </div>
                </div>
              </div>

              {message && (
                <div className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  {message}
                </div>
              )}

              <Button type="submit" disabled={loading} className="w-full h-12 bg-bento-forest-900 hover:bg-bento-forest-950 text-white font-extrabold rounded-xl transition-all shadow-lg hover:shadow-bento-forest-900/20">
                {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Save Changes"}
              </Button>
           </form>
        </Card>
      </div>
    </div>
  );
}
