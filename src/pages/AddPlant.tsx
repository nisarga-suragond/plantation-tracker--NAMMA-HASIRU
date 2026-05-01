import { useState, useRef, useEffect } from "react";
import { db, auth } from "../lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { Button, Input, Card, cn } from "../components/ui";
import { Camera, MapPin, Loader2, Sprout, Wand2, ArrowLeft } from "lucide-react";
import { Plant, OperationType } from "../types";
import { handleFirestoreError } from "../utils";
import { ai, MODELS } from "../lib/gemini";
import { Type } from "@google/genai";
import React from 'react';

export default function AddPlant() {
  const [species, setSpecies] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchLocation();
  }, []);

  const fetchLocation = () => {
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocLoading(false);
      },
      (err) => {
        console.error(err);
        setLocLoading(false);
      }
    );
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getAiSuggestion = async () => {
    if (!image) return;
    setAiLoading(true);
    try {
      const base64Data = image.split(",")[1];
      const response = await ai.models.generateContent({
        model: MODELS.flash,
        contents: [
          {
            parts: [
              { text: "Identify the plant species in this image and suggest 3 best matching common names. Return in JSON array format." },
              { inlineData: { mimeType: "image/jpeg", data: base64Data } }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });
      
      const suggestions = JSON.parse(response.text || "[]");
      setAiSuggestions(suggestions);
      if (suggestions.length > 0) setSpecies(suggestions[0]);
    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image || !location || !species) return;

    setLoading(true);
    try {
      const plantData: Omit<Plant, 'id'> = {
        userId: auth.currentUser!.uid,
        species,
        imageUrl: image, // In production, upload to Firebase Storage first
        location: {
          latitude: location.lat,
          longitude: location.lng,
        },
        status: 'alive',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastMonitoringDate: new Date().toISOString(),
      };

      await addDoc(collection(db, "plants"), plantData);
      navigate("/");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "plants");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-bento-forest-200 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-bento-forest-800" />
        </button>
        <h1 className="text-3xl font-extrabold text-bento-forest-900 tracking-tight">Add New Plant</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-0 overflow-hidden border-dashed border-2 bg-white">
          {image ? (
            <div className="relative group">
              <img src={image} className="w-full aspect-video object-cover" alt="Preview" />
              <div className="absolute inset-0 bg-bento-forest-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button variant="secondary" type="button" onClick={() => fileInputRef.current?.click()}>
                  Change Photo
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-video flex flex-col items-center justify-center gap-4 hover:bg-bento-bg transition-colors p-8"
            >
              <div className="p-6 bg-bento-forest-200 rounded-full shadow-sm">
                <Camera className="w-10 h-10 text-bento-forest-900" />
              </div>
              <p className="text-bento-forest-900 font-extrabold tracking-tight uppercase">Capture or Upload Photo</p>
              <p className="text-xs text-bento-text-muted font-medium">Clear photo helps us track better</p>
            </button>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageChange} 
            accept="image/*" 
            capture="environment" 
            className="hidden" 
          />
        </Card>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-extrabold text-bento-text-muted uppercase tracking-widest">Plant Species</label>
              {image && (
                <button 
                  type="button"
                  onClick={getAiSuggestion}
                  disabled={aiLoading}
                  className="text-xs font-bold text-bento-forest-800 flex items-center gap-1 hover:underline disabled:opacity-50"
                >
                  {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                  AI Identification
                </button>
              )}
            </div>
            <Input 
              placeholder="e.g. Neem, Banyan, Mango" 
              value={species} 
              onChange={(e) => setSpecies(e.target.value)} 
              required 
              className="py-4"
            />
            
            {aiSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {aiSuggestions.map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpecies(s)}
                    className={cn(
                      "text-xs px-3 py-1 rounded-full border transition-all font-bold uppercase tracking-tight",
                      species === s 
                        ? "bg-bento-forest-800 text-white border-bento-forest-800" 
                        : "bg-white text-bento-forest-800 border-bento-border hover:border-bento-forest-800"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Card className="flex items-center justify-between p-5 bg-bento-forest-200/50 border-bento-border border">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-bento-forest-200 rounded-lg">
                <MapPin className="text-bento-forest-900 w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold text-bento-text-muted uppercase tracking-widest">GPS Location</p>
                <p className="text-sm font-bold text-bento-forest-900">
                  {locLoading ? "Fetching location..." : location ? `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}` : "Location error"}
                </p>
              </div>
            </div>
            <Button variant="ghost" size="sm" type="button" onClick={fetchLocation} disabled={locLoading} className="font-extrabold">
              {locLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refresh"}
            </Button>
          </Card>
        </div>

        <div className="pt-4">
          <Button 
            type="submit" 
            size="lg"
            className="w-full flex items-center justify-center gap-3" 
            disabled={loading || !image || !location || !species}
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Recording...
              </>
            ) : (
              <>
                <Sprout className="w-6 h-6" />
                Confirm Plantation
              </>
            )}
          </Button>
          <p className="text-center text-[10px] text-bento-text-muted mt-4 font-bold uppercase tracking-widest">
            Visible on regional map after verification
          </p>
        </div>
      </form>
    </div>
  );
}
