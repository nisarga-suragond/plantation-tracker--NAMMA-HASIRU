import { useEffect, useState } from "react";
import { db } from "../lib/firebase";
import { collection, query, where, getDocs, limit, orderBy } from "firebase/firestore";
import { useAuth } from "../App";
import { Plant, OperationType } from "../types";
import { Card, Button, cn } from "../components/ui";
import { Sprout, Activity, TrendingUp, MapPin, Calendar, ArrowRight, PlusCircle, BrainCircuit, Bell, CheckCircle2, History, Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Link } from "react-router-dom";
import { handleFirestoreError } from "../utils";
import { getPlantRecommendations, PlantRecommendation } from "../services/geminiService";
import React from 'react';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({ total: 0, alive: 0, dead: 0, needsCare: 0 });
  const [recentPlants, setRecentPlants] = useState<Plant[]>([]);
  const [reminders, setReminders] = useState<Plant[]>([]);
  const [recommendations, setRecommendations] = useState<PlantRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    async function fetchDashboardData() {
      try {
        const plantsRef = collection(db, "plants");
        const q = query(plantsRef, where("userId", "==", user.uid));
        const snapshot = await getDocs(q);
        
        const plants = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Plant));
        
        const counts = plants.reduce((acc, p) => {
          acc.total++;
          if (p.status === 'alive') acc.alive++;
          else if (p.status === 'dead') acc.dead++;
          else if (p.status === 'needs-care') acc.needsCare++;
          return acc;
        }, { total: 0, alive: 0, dead: 0, needsCare: 0 });

        setStats(counts);

        // Calculate reminders (90 days since lastMonitoringDate or createdAt)
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        
        const dueCheckups = plants.filter(p => {
          const lastDate = new Date(p.lastMonitoringDate || p.createdAt);
          return lastDate < ninetyDaysAgo && p.status !== 'dead';
        });
        setReminders(dueCheckups);

        // Fetch recent
        const recentQ = query(plantsRef, where("userId", "==", user.uid), orderBy("createdAt", "desc"), limit(5));
        const recentSnapshot = await getDocs(recentQ);
        setRecentPlants(recentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Plant)));

        // Get AI Recommendations
        if (profile?.village) {
          setAiLoading(true);
          const historySummary = plants.slice(0, 5).map(p => p.species).join(", ");
          const recs = await getPlantRecommendations(profile.village, historySummary);
          setRecommendations(recs);
          setAiLoading(false);
        }

      } catch (error) {
        handleFirestoreError(error, OperationType.GET, "plants");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [user, profile?.village]);

  const chartData = [
    { name: 'Alive', value: stats.alive, color: '#4a744a' },
    { name: 'Needs Care', value: stats.needsCare, color: '#f59e0b' },
    { name: 'Dead', value: stats.dead, color: '#ef4444' },
  ].filter(d => d.value > 0);

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="h-32 bg-forest-100 rounded-2xl w-full"></div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="h-24 bg-forest-100 rounded-2xl"></div>
      <div className="h-24 bg-forest-100 rounded-2xl"></div>
      <div className="h-24 bg-forest-100 rounded-2xl"></div>
    </div>
  </div>;

  return (
    <div className="space-y-8 max-w-[1200px] mx-auto">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-bento-forest-900 tracking-tight">Volunteer Dashboard</h1>
          <div className="text-sm text-bento-text-muted mt-1 font-medium">
            Tracking growth in {profile?.village || "Your Region"} • {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
          </div>
        </div>
        <div className="flex gap-4">
           <Link to="/add">
            <Button className="flex items-center gap-2">
              <PlusCircle className="w-5 h-5" />
              New Plantation
            </Button>
          </Link>
        </div>
      </header>

      {/* Bento Grid */}
      <div className="bento-grid">
        {/* Total Planted */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest font-extrabold text-bento-text-muted mb-2">Total Planted</div>
            <div className="text-3xl font-extrabold text-bento-forest-900">{stats.total.toLocaleString()}</div>
          </div>
          <div className="text-[13px] text-bento-forest-800 font-bold mt-4">
            <span className="text-bento-forest-700">↑ 12%</span> <span className="opacity-60">vs last month</span>
          </div>
        </Card>

        {/* Survival Rate */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest font-extrabold text-bento-text-muted mb-2">Survival Rate</div>
            <div className="text-3xl font-extrabold text-bento-forest-900">
              {stats.total ? Math.round((stats.alive / stats.total) * 100) : 0}%
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4 text-[13px] text-bento-forest-800 font-bold">
            <div className="w-2 h-2 rounded-full bg-bento-forest-700 animate-pulse"></div>
            Active Monitoring
          </div>
        </Card>

        {/* AI Insight */}
        <Card className="lg:col-span-2 bg-gradient-to-br from-bento-forest-50 to-white border-dashed border-bento-forest-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <BrainCircuit className="w-24 h-24 text-bento-forest-900" />
          </div>
          <div className="relative z-10 flex flex-col h-full">
            <div className="text-[11px] uppercase tracking-widest font-extrabold text-bento-forest-800 mb-3 flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-bento-forest-500 animate-pulse"></span>
              Gemini AI Recommendations
            </div>
            {aiLoading ? (
              <div className="flex-1 flex items-center justify-center py-6">
                <Loader2 className="w-6 h-6 animate-spin text-bento-forest-400" />
              </div>
            ) : recommendations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                {recommendations.map((rec, i) => (
                  <div key={i} className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-bento-forest-100 shadow-sm hover:shadow-md transition-all">
                    <div className="text-sm font-bold text-bento-forest-900 mb-1">{rec.species}</div>
                    <div className="text-[10px] text-bento-text-muted leading-tight mb-2">{rec.reason}</div>
                    <div className="flex items-center justify-between mt-auto pt-2 border-t border-bento-forest-50">
                      <span className="text-[10px] font-extrabold text-bento-forest-700">{rec.survivalProbability}% Survival</span>
                      <PlusCircle className="w-3 h-3 text-bento-forest-400" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-bento-text-muted italic py-6">
                Update your village in profile to get local planting insights.
              </div>
            )}
          </div>
        </Card>

        {/* Impact Map / Chart (Row Span) */}
        <Card className="lg:col-span-2 lg:row-span-2 flex flex-col">
          <div className="text-[11px] uppercase tracking-widest font-extrabold text-bento-text-muted mb-4">Survival Overview</div>
          <div className="flex-1 min-h-[250px]">
             {stats.total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-bento-forest-300 text-center px-4 py-20">
                <Sprout className="w-12 h-12 mb-2" />
                <p className="text-sm">No data available for survival charts yet.</p>
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-4 border-t border-bento-border pt-6 mt-4">
            <div className="text-center">
              <div className="text-lg font-extrabold text-bento-forest-900">{stats.alive}</div>
              <div className="text-[10px] uppercase font-bold text-bento-text-muted">Alive</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-extrabold text-bento-forest-900">{stats.needsCare}</div>
              <div className="text-[10px] uppercase font-bold text-bento-text-muted">Care</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-extrabold text-bento-forest-900">{(stats.total).toLocaleString()}</div>
              <div className="text-[10px] uppercase font-bold text-bento-text-muted">Total</div>
            </div>
          </div>
        </Card>

        {/* 90-Day Reminders */}
        <Card className="lg:col-span-2 lg:row-span-1 bg-amber-50/30 border-amber-200/50">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[11px] uppercase tracking-widest font-extrabold text-amber-800 flex items-center gap-2">
              <Bell className="w-3 h-3" />
              90-Day Monitoring Due
            </div>
            <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {reminders.length} Pending
            </span>
          </div>
          <div className="space-y-2 max-h-[120px] overflow-y-auto">
            {reminders.length > 0 ? reminders.map(plant => (
              <Link key={plant.id} to={`/plant/${plant.id}`} className="flex items-center justify-between p-2 rounded-lg bg-white border border-amber-100 hover:border-amber-300 transition-colors">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded bg-amber-100 flex items-center justify-center">
                     <History className="w-4 h-4 text-amber-600" />
                   </div>
                   <div className="text-[12px] font-bold text-amber-900">{plant.species}</div>
                </div>
                <Button size="sm" variant="ghost" className="h-7 text-[10px] font-bold text-amber-700 hover:bg-amber-50">
                  Update Now <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            )) : (
              <div className="text-sm text-bento-text-muted py-4 italic flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                All plants are currently monitored.
              </div>
            )}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2 lg:row-span-1">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[11px] uppercase tracking-widest font-extrabold text-bento-text-muted">Recent Activity</div>
            <Link to="/map" className="text-[11px] font-bold text-bento-forest-800 hover:underline">View All</Link>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto pr-2">
            {recentPlants.length > 0 ? recentPlants.map((plant) => (
              <Link key={plant.id} to={`/plant/${plant.id}`} className="flex items-center gap-3 p-3 rounded-[12px] bg-bento-bg/50 hover:bg-bento-forest-200/50 transition-all group">
                <img src={plant.imageUrl} className="w-11 h-11 rounded-lg object-cover grayscale group-hover:grayscale-0 transition-all" alt={plant.species} />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-bold text-bento-forest-900 truncate uppercase tracking-tight">{plant.species} • TAG #{plant.id.slice(-4).toUpperCase()}</div>
                  <div className="text-[11px] text-bento-text-muted font-medium truncate">
                    Status: {plant.status === 'alive' ? '90-day growth check photo needed' : 'Attention required near village pond'}
                  </div>
                </div>
                <div className={cn(
                  "text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ml-auto",
                  plant.status === 'alive' ? "bg-bento-forest-200 text-bento-forest-900" : 
                  plant.status === 'dead' ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-900"
                )}>
                  {plant.status}
                </div>
              </Link>
            )) : (
              <div className="h-full flex items-center justify-center text-bento-text-muted text-sm italic py-20">
                No recent activity recorded
              </div>
            )}
          </div>
        </Card>

        {/* Community Rank */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest font-extrabold text-bento-text-muted mb-2">Community Rank</div>
            <div className="text-2xl font-extrabold text-bento-forest-900">#4 Regionally</div>
          </div>
          <div className="text-[13px] text-bento-text-muted font-bold mt-4 italic">
            Top 5% in {profile?.village || "Karnataka"}
          </div>
        </Card>

        {/* Next Reminder */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest font-extrabold text-bento-text-muted mb-2">Next Reminder</div>
            <div className="text-2xl font-extrabold text-bento-forest-900">Aug 12</div>
          </div>
          <div className="text-[13px] text-bento-text-muted font-bold mt-4">
            12 active checks due
          </div>
        </Card>
      </div>
    </div>
  );
}
