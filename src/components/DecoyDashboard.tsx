"use client";

import React from "react";
import { BarChart3, CheckSquare, Clock, Settings, User } from "lucide-react";
import { useAppContext } from "@/context/AppContext";

export default function DecoyDashboard() {
  const { lockApp } = useAppContext();

  // A very boring, generic professional dashboard
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 text-blue-600 font-bold text-xl">
          <BarChart3 className="h-6 w-6" />
          <span>TaskFlow Pro</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-500">Welcome, User</div>
          <button 
            onClick={lockApp}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <User className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-semibold mb-6">Dashboard Overview</h1>
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { label: "Active Tasks", value: "12", icon: CheckSquare, color: "text-green-600", bg: "bg-green-100" },
            { label: "Hours Logged", value: "34.5", icon: Clock, color: "text-blue-600", bg: "bg-blue-100" },
            { label: "System Status", value: "Optimal", icon: Settings, color: "text-purple-600", bg: "bg-purple-100" }
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 flex items-center gap-4">
              <div className={`p-3 rounded-full ${stat.bg} ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm text-gray-500">{stat.label}</div>
                <div className="text-2xl font-semibold">{stat.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activity List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h2 className="font-semibold">Recent Activity</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {[
              "Updated Q3 presentation deck",
              "Weekly sync meeting with marketing",
              "Reviewed pending invoices",
              "System maintenance check completed",
              "Client onboarding document drafted"
            ].map((activity, i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors cursor-default">
                <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                <div className="text-sm">{activity}</div>
                <div className="ml-auto text-xs text-gray-400">
                  {i === 0 ? "Just now" : `${i * 2} hours ago`}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
