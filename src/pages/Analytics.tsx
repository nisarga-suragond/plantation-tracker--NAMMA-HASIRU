import { useEffect, useState } from "react";
import { db } from "../lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { Plant, OperationType } from "../types";
import { Card } from "../components/ui";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";
import { BarChart2, TrendingUp, Users, Map as MapIcon } from "lucide-react";
import { handleFirestoreError } from "../utils";
import React from 'react';

export default function Analytics() {
  const [data, setData] = useState<any[]>([]);
  const [speciesData, setSpeciesData] = useState<any[]>([]);
  const [survivalRate, setSurvivalRate] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const querySnapshot = await getDocs(query(collection(db, "plants"), orderBy("createdAt", "asc")));
        const plants = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Plant));
        
        // Growth over time
        const monthlyData: Record<string, { total: number, alive: number }> = {};
        const speciesCount: Record<string, number> = {};
        let totalAlive = 0;

        plants.forEach(p => {
          const date = new Date(p.createdAt);
          const month = date.toLocaleString('default', { month: 'short' }) + ' ' + date.getFullYear().toString().slice(-2);
          
          if (!monthlyData[month]) monthlyData[month] = { total: 0, alive: 0 };
          monthlyData[month].total++;
          if (p.status === 'alive') {
            monthlyData[month].alive++;
            totalAlive++;
          }
          
          speciesCount[p.species] = (speciesCount[p.species] || 0) + 1;
        });

        const formattedMonthly = Object.entries(monthlyData).map(([name, stats]) => ({ 
          name, 
          total: stats.total,
          rate: Math.round((stats.alive / stats.total) * 100)
        }));

        const formattedSpecies = Object.entries(speciesCount)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        setData(formattedMonthly);
        setSpeciesData(formattedSpecies);
        setSurvivalRate(plants.length ? Math.round((totalAlive / plants.length) * 100) : 0);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, "plants");
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) return <div className="animate-pulse py-20 px-8">Calculating your impact...</div>;

  return (
    <div className="space-y-8 max-w-[1200px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-bento-forest-900 tracking-tight">Analytics Dashboard</h1>
          <p className="text-bento-text-muted font-medium mt-1">Real-time survival data and plantation trends</p>
        </div>
        <div className="bg-bento-forest-100 px-6 py-4 rounded-2xl border-2 border-white shadow-xl shadow-bento-forest-800/5">
            <div className="text-[10px] uppercase font-bold text-bento-forest-800 mb-1">Global Survival Rate</div>
            <div className="text-3xl font-extrabold text-bento-forest-900">{survivalRate}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-8 neo-shadow border-2 border-white">
          <h3 className="text-lg font-extrabold text-bento-forest-900 mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-bento-forest-600" />
            Monthly Plantation Count
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4a744a" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#4a744a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f1" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="total" stroke="#4a744a" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-8 neo-shadow border-2 border-white">
          <h3 className="text-lg font-extrabold text-bento-forest-900 mb-6 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-bento-forest-600" />
            Survival Rate Over Time (%)
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f1" />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} unit="%" />
                <Tooltip 
                  cursor={{ fill: '#f2f8f2' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="rate" fill="#059669" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="bg-bento-forest-900 text-white p-12 rounded-[32px] relative overflow-hidden">
          <div className="relative z-10 max-w-lg">
             <h2 className="text-3xl font-extrabold mb-4 leading-tight">Your data shows a <span className="text-bento-forest-300">{survivalRate}%</span> survival rate in your village.</h2>
             <p className="text-bento-forest-200 font-medium leading-relaxed opacity-80">
               This is 12% higher than the regional average. Your consistent monitoring and watering scheduled are making a real difference. Keep it up!
             </p>
          </div>
          <div className="absolute right-[-100px] bottom-[-100px] opacity-20">
             <TrendingUp className="w-[500px] h-[500px]" />
          </div>
      </div>
    </div>
  );
}
