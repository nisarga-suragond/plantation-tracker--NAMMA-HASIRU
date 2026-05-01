import { useState } from "react";
import { auth, db } from "../lib/firebase";
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail } from "firebase/auth";
import { Button, Input, Card } from "../components/ui";
import { Sprout, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import React from 'react';

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setError("");
    setMessage("");
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate("/");
    } catch (err: any) {
      setError(mapAuthError(err.code));
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setError("Please enter your email address to reset your password.");
      return;
    }
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("A password reset link has been sent to your email.");
    } catch (err: any) {
      setError(mapAuthError(err.code));
    } finally {
      setLoading(false);
    }
  };

  const mapAuthError = (code: string) => {
    switch (code) {
      case "auth/operation-not-allowed":
        return "Email/Password sign-in is not enabled. Please check your Firebase settings.";
      case "auth/invalid-email":
        return "The email address you entered is not valid.";
      case "auth/invalid-credential":
      case "auth/user-not-found":
      case "auth/wrong-password":
        return "The email or password you entered is incorrect. If you haven't registered yet, please use the 'Register here' link below.";
      case "auth/email-already-in-use":
        return "An account with this email already exists. Please login instead.";
      case "auth/weak-password":
        return "Security error: Your password must be at least 6 characters long.";
      case "auth/network-request-failed":
        return "Connection failed. Please check your internet and try again.";
      case "auth/too-many-requests":
        return "Too many failed attempts. Please try again later for security.";
      default:
        return "We encountered a problem signing you in. Please try again.";
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (isRegister) {
      if (!username.trim()) {
        setError("Please provide your name so we can identify you.");
        return;
      }
      if (password.length < 6) {
        setError("For your security, passwords must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("The passwords you entered do not match.");
        return;
      }
    }
    
    setLoading(true);
    try {
      if (isRegister) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: username });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate("/");
    } catch (err: any) {
      console.error("Firebase Auth Error:", err.code);
      setError(mapAuthError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bento-bg flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-2xl">
        <div className="flex flex-col items-center gap-4 mb-10">
          <div className="w-16 h-16 bg-bento-forest-800 rounded-[22px] flex items-center justify-center shadow-xl shadow-bento-forest-800/20 rotate-3">
            <Sprout className="text-white w-10 h-10" />
          </div>
        <div className="text-center">
            <h1 className="text-3xl font-extrabold text-bento-forest-900 tracking-tighter uppercase mb-1">Namma Hasiru</h1>
            <p className="text-[10px] text-bento-text-muted font-extrabold tracking-widest uppercase">Smart Growth Tracking</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-xs font-bold mb-6 border-l-4 border-red-500 flex items-center gap-3 animate-in fade-in slide-in-from-top-1 duration-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="bg-green-50 text-green-700 p-4 rounded-xl text-xs font-bold mb-6 border-l-4 border-green-500 flex items-center gap-3 animate-in fade-in slide-in-from-top-1 duration-200">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <p>{message}</p>
          </div>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-4">
          {isRegister && (
            <div>
              <label className="text-[10px] font-extrabold text-bento-text-muted uppercase tracking-widest mb-1.5 block px-1">Your Full Name</label>
              <Input 
                type="text" 
                placeholder="e.g. Rahul Sharma" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                autoComplete="name"
                required
              />
            </div>
          )}
          <div>
            <label className="text-[10px] font-extrabold text-bento-text-muted uppercase tracking-widest mb-1.5 block px-1">Email Address</label>
            <Input 
              type="email" 
              placeholder="voulunteer@nammahasiru.in" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              autoComplete="email"
              required
            />
          </div>
          <div>
            <div className="flex items-center justify-between px-1 mb-1.5">
              <label className="text-[10px] font-extrabold text-bento-text-muted uppercase tracking-widest block">Secure Password</label>
              {!isRegister && (
                <button 
                  type="button" 
                  onClick={handleResetPassword}
                  className="text-[10px] font-extrabold text-bento-forest-700 hover:text-bento-forest-900 uppercase tracking-widest"
                >
                  Forgot?
                </button>
              )}
            </div>
            <Input 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
            />
          </div>
          {isRegister && (
            <div>
              <label className="text-[10px] font-extrabold text-bento-text-muted uppercase tracking-widest mb-1.5 block px-1">Confirm Password</label>
              <Input 
                type="password" 
                placeholder="Re-enter password" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                autoComplete="new-password"
                required
              />
            </div>
          )}
          <Button type="submit" size="lg" className="w-full mt-4 bg-bento-forest-800 hover:bg-bento-forest-900 transition-colors" disabled={loading}>
            {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : isRegister ? "Create My Account" : "Access Platform"}
          </Button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center px-1">
            <span className="w-full border-t border-bento-border"></span>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-extrabold tracking-widest">
            <span className="bg-white px-4 text-bento-text-muted">Or continue with</span>
          </div>
        </div>

        <Button 
          variant="outline" 
          className="w-full flex items-center justify-center gap-3 border-bento-border text-bento-forest-900"
          onClick={handleGoogleLogin}
        >
          <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
          Google
        </Button>

        <p className="mt-10 text-center text-[13px] text-bento-text-muted font-medium">
          {isRegister ? "Have an account?" : "No account yet?"}{" "}
          <button 
            type="button"
            onClick={() => { setIsRegister(!isRegister); setError(""); setMessage(""); }} 
            className="text-bento-forest-800 font-extrabold hover:underline"
          >
            {isRegister ? "Login here" : "Register here"}
          </button>
        </p>
      </Card>
    </div>
  );
}
