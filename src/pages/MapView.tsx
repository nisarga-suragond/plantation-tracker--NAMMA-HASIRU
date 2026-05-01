import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { db } from "../lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { Plant, OperationType } from "../types";
import { Card, cn } from "../components/ui";
import { Sprout, MapPin, Calendar, Activity } from "lucide-react";
import L from "leaflet";
import { handleFirestoreError } from "../utils";
import React from 'react';

// Fix Leaflet marker icons using CDN
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Green Icon for plants
const GreenIcon = L.divIcon({
  className: "custom-div-icon",
  html: `<div style="background-color: #4a744a; width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 2px solid white; display: flex; align-items: center; justify-content: center;">
          <div style="transform: rotate(45deg); color: white; margin-top: -2px;">🌱</div>
        </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

export default function MapView() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [filteredPlants, setFilteredPlants] = useState<Plant[]>([]);
  const [filter, setFilter] = useState<'all' | 'alive' | 'dead'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAllPlants() {
      try {
        const querySnapshot = await getDocs(collection(db, "plants"));
        const plantsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Plant));
        setPlants(plantsData);
        setFilteredPlants(plantsData);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, "plants");
      } finally {
        setLoading(false);
      }
    }
    fetchAllPlants();
  }, []);

  useEffect(() => {
    if (filter === 'all') {
      setFilteredPlants(plants);
    } else {
      setFilteredPlants(plants.filter(p => p.status === filter));
    }
  }, [filter, plants]);

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-serif text-forest-950">Plantation Map</h1>
          <p className="text-forest-500 font-medium italic">Showing location of all trackable trees</p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl shadow-sm border border-forest-100">
           <button 
            onClick={() => setFilter('all')}
            className={cn("px-3 py-1.5 text-xs font-bold rounded-lg transition-all", filter === 'all' ? "bg-forest-600 text-white shadow-md" : "text-forest-500 hover:bg-forest-50")}
           >All</button>
           <button 
            onClick={() => setFilter('alive')}
            className={cn("px-3 py-1.5 text-xs font-bold rounded-lg transition-all", filter === 'alive' ? "bg-green-600 text-white shadow-md" : "text-forest-500 hover:bg-forest-50")}
           >Alive</button>
           <button 
            onClick={() => setFilter('dead')}
            className={cn("px-3 py-1.5 text-xs font-bold rounded-lg transition-all", filter === 'dead' ? "bg-red-600 text-white shadow-md" : "text-forest-500 hover:bg-forest-50")}
           >Dead</button>
        </div>
      </div>

      <Card className="flex-1 p-0 overflow-hidden border-4 border-white shadow-xl relative z-10">
        <MapContainer 
          center={[12.9716, 77.5946]} 
          zoom={12} 
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {filteredPlants.map((plant) => (
            <Marker 
                key={plant.id} 
                position={[plant.location.latitude, plant.location.longitude]}
                icon={GreenIcon}
            >
              <Popup className="plant-popup">
                <div className="w-48 p-1">
                  <img src={plant.imageUrl} className="w-full h-24 object-cover rounded-lg mb-2" alt={plant.species} />
                  <h3 className="font-bold text-forest-900 flex items-center gap-2">
                    <Sprout className="w-4 h-4 text-forest-600" />
                    {plant.species}
                  </h3>
                  <div className="flex flex-col gap-1 mt-2 text-xs text-forest-500">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3" />
                      <span>{plant.location.latitude.toFixed(4)}, {plant.location.longitude.toFixed(4)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3 h-3" />
                      <span>Planted: {new Date(plant.createdAt).toLocaleDateString()}</span>
                    </div>
                     <div className="flex items-center gap-2">
                      <Activity className="w-3 h-3" />
                      <span className="capitalize font-bold text-forest-700">{plant.status}</span>
                    </div>
                  </div>
                  <a 
                    href={`/plant/${plant.id}`} 
                    className="block mt-3 text-center py-2 bg-forest-600 text-white font-bold rounded-lg hover:bg-forest-700 transition-colors"
                  >
                    View Details
                  </a>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </Card>
    </div>
  );
}
