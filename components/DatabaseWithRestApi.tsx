
"use client";

import React from "react";
import { motion } from "framer-motion";
import { Folder, HeartHandshakeIcon, SparklesIcon } from "lucide-react";
import { cn } from "../utils";

interface DatabaseWithRestApiProps {
  className?: string;
  circleText?: string;
  badgeTexts?: {
    first: string;
    second: string;
    third: string;
    fourth: string;
  };
  buttonTexts?: {
    first: string;
    second: string;
  };
  title?: string;
  lightColor?: string;
}

const DatabaseWithRestApi = ({
  className,
  circleText,
  badgeTexts,
  buttonTexts,
  title,
  lightColor,
}: DatabaseWithRestApiProps) => {
  return (
    <div
      className={cn(
        "relative flex h-[400px] w-full max-w-[500px] flex-col items-center select-none",
        className
      )}
    >
      {/* SVG Paths  */}
      <svg
        className="h-full sm:w-full text-emerald-500/20 dark:text-emerald-400/10"
        width="100%"
        height="100%"
        viewBox="0 0 200 100"
      >
        <g
          stroke="currentColor"
          fill="none"
          strokeWidth="0.6"
          strokeDasharray="100 100"
          pathLength="100"
        >
          <path d="M 31 10 v 15 q 0 5 5 5 h 59 q 5 0 5 5 v 10" />
          <path d="M 77 10 v 10 q 0 5 5 5 h 13 q 5 0 5 5 v 10" />
          <path d="M 124 10 v 10 q 0 5 -5 5 h -14 q -5 0 -5 5 v 10" />
          <path d="M 170 10 v 15 q 0 5 -5 5 h -60 q -5 0 -5 5 v 10" />
          {/* Animation For Path Starting */}
          <animate
            attributeName="stroke-dashoffset"
            from="100"
            to="0"
            dur="1.5s"
            fill="freeze"
            calcMode="spline"
            keySplines="0.25,0.1,0.5,1"
            keyTimes="0; 1"
          />
        </g>
        
        {/* Animated Data Packets (Blue Lights) */}
        <g mask="url(#db-mask-1)">
          <circle className="database db-light-1" cx="0" cy="0" r="10" fill="url(#db-blue-grad)">
            <animateMotion dur="3s" repeatCount="indefinite" path="M 31 10 v 15 q 0 5 5 5 h 59 q 5 0 5 5 v 10" />
          </circle>
        </g>
        <g mask="url(#db-mask-2)">
          <circle className="database db-light-2" cx="0" cy="0" r="10" fill="url(#db-blue-grad)">
            <animateMotion dur="2.5s" repeatCount="indefinite" path="M 77 10 v 10 q 0 5 5 5 h 13 q 5 0 5 5 v 10" />
          </circle>
        </g>
        <g mask="url(#db-mask-3)">
          <circle className="database db-light-3" cx="0" cy="0" r="10" fill="url(#db-blue-grad)">
            <animateMotion dur="4s" repeatCount="indefinite" path="M 124 10 v 10 q 0 5 -5 5 h -14 q -5 0 -5 5 v 10" />
          </circle>
        </g>
        <g mask="url(#db-mask-4)">
          <circle className="database db-light-4" cx="0" cy="0" r="10" fill="url(#db-blue-grad)">
            <animateMotion dur="3.5s" repeatCount="indefinite" path="M 170 10 v 15 q 0 5 -5 5 h -60 q -5 0 -5 5 v 10" />
          </circle>
        </g>

        {/* Floating Badges in SVG */}
        <g stroke="none" fill="none">
          {/* First Button */}
          <g>
            <rect fill="#10b981" x="14" y="5" width="34" height="10" rx="5" opacity="0.9"></rect>
            <DatabaseIcon x="18" y="7.5"></DatabaseIcon>
            <text x="28" y="12" fill="white" fontSize="5" fontWeight="900" letterSpacing="0.5">
              {badgeTexts?.first || "GET"}
            </text>
          </g>
          {/* Second Button */}
          <g>
            <rect fill="#3b82f6" x="60" y="5" width="34" height="10" rx="5" opacity="0.9"></rect>
            <DatabaseIcon x="64" y="7.5"></DatabaseIcon>
            <text x="74" y="12" fill="white" fontSize="5" fontWeight="900" letterSpacing="0.5">
              {badgeTexts?.second || "POST"}
            </text>
          </g>
          {/* Third Button */}
          <g>
            <rect fill="#8b5cf6" x="108" y="5" width="34" height="10" rx="5" opacity="0.9"></rect>
            <DatabaseIcon x="112" y="7.5"></DatabaseIcon>
            <text x="122" y="12" fill="white" fontSize="5" fontWeight="900" letterSpacing="0.5">
              {badgeTexts?.third || "PUT"}
            </text>
          </g>
          {/* Fourth Button */}
          <g>
            <rect fill="#ef4444" x="150" y="5" width="40" height="10" rx="5" opacity="0.9"></rect>
            <DatabaseIcon x="154" y="7.5"></DatabaseIcon>
            <text x="165" y="12" fill="white" fontSize="5" fontWeight="900" letterSpacing="0.5">
              {badgeTexts?.fourth || "DELETE"}
            </text>
          </g>
        </g>
        
        <defs>
          <mask id="db-mask-1"><path d="M 31 10 v 15 q 0 5 5 5 h 59 q 5 0 5 5 v 10" strokeWidth="1" stroke="white" /></mask>
          <mask id="db-mask-2"><path d="M 77 10 v 10 q 0 5 5 5 h 13 q 5 0 5 5 v 10" strokeWidth="1" stroke="white" /></mask>
          <mask id="db-mask-3"><path d="M 124 10 v 10 q 0 5 -5 5 h -14 q -5 0 -5 5 v 10" strokeWidth="1" stroke="white" /></mask>
          <mask id="db-mask-4"><path d="M 170 10 v 15 q 0 5 -5 5 h -60 q -5 0 -5 5 v 10" strokeWidth="1" stroke="white" /></mask>
          <radialGradient id="db-blue-grad" fx="1">
            <stop offset="0%" stopColor={lightColor || "#10b981"} />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
      </svg>

      {/* Main UI Container with Floating Animation */}
      <motion.div 
        animate={{ 
            y: [0, -10, 0],
            rotate: [0, 0.5, 0]
        }}
        transition={{ 
            duration: 6, 
            repeat: Infinity, 
            ease: "easeInOut" 
        }}
        className="absolute bottom-12 flex w-full flex-col items-center"
      >
        {/* Decorative Shadow */}
        <div className="absolute -bottom-6 h-[100px] w-[65%] rounded-full bg-emerald-500/10 blur-2xl" />
        
        {/* AI Badge Overlay */}
        <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 1 }}
            className="absolute -top-4 z-20 flex items-center justify-center rounded-xl border border-emerald-500/30 bg-white dark:bg-slate-900 px-3 py-1.5 shadow-xl sm:-top-5"
        >
          <SparklesIcon className="size-3 text-emerald-500 animate-pulse" />
          <span className="ml-2 text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            {title ? title : "AI Core Processor v2.0"}
          </span>
        </motion.div>

        {/* Orbital Sphere Center */}
        <motion.div 
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-10 z-30 grid h-16 w-16 place-items-center rounded-full border-2 border-emerald-500/20 bg-emerald-500 text-white font-black text-xs shadow-[0_0_20px_rgba(16,185,129,0.4)]"
        >
          {circleText ? circleText : "NEXUS"}
        </motion.div>

        {/* Glass Content Card */}
        <div className="relative z-10 flex h-[160px] w-full items-center justify-center overflow-hidden rounded-[2.5rem] border-2 border-white dark:border-slate-800 bg-white/40 dark:bg-slate-900/60 backdrop-blur-2xl shadow-2xl">
          {/* UI Badges Inside */}
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="absolute bottom-10 left-10 z-10 h-8 rounded-full bg-slate-900 px-4 text-[10px] font-black uppercase tracking-widest border border-white/10 flex items-center gap-2 text-white shadow-lg"
          >
            <HeartHandshakeIcon className="size-4 text-emerald-400" />
            <span>{buttonTexts?.first || "Agro-Insight"}</span>
          </motion.div>
          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="absolute right-12 z-10 hidden h-8 rounded-full bg-white dark:bg-slate-800 px-4 text-[10px] font-black uppercase tracking-widest sm:flex border border-emerald-100 dark:border-slate-700 items-center gap-2 text-slate-900 dark:text-white shadow-lg"
          >
            <Folder className="size-4 text-blue-500" />
            <span>{buttonTexts?.second || "Dados de Campo"}</span>
          </motion.div>

          {/* Dynamic Orbital Rings */}
          <motion.div
            className="absolute -bottom-16 h-[110px] w-[110px] rounded-full border border-emerald-500/10"
            animate={{
              scale: [0.95, 1.05, 0.95],
              opacity: [0.3, 0.7, 0.3]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          />
          <motion.div
            className="absolute -bottom-24 h-[160px] w-[160px] rounded-full border border-emerald-500/5"
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 360]
            }}
            transition={{ 
                scale: { duration: 5, repeat: Infinity },
                rotate: { duration: 20, repeat: Infinity, ease: "linear" }
            }}
          />
          <motion.div
            className="absolute -bottom-[110px] h-[210px] w-[210px] rounded-full border border-emerald-500/5"
            animate={{
              scale: [1.1, 1, 1.1],
              rotate: [360, 0]
            }}
            transition={{ 
                scale: { duration: 6, repeat: Infinity },
                rotate: { duration: 25, repeat: Infinity, ease: "linear" }
            }}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default DatabaseWithRestApi;

const DatabaseIcon = ({ x = "0", y = "0" }: { x: string; y: string }) => {
  return (
    <svg
      x={x}
      y={y}
      xmlns="http://www.w3.org/2000/svg"
      width="5"
      height="5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5V19A9 3 0 0 0 21 19V5" />
      <path d="M3 12A9 3 0 0 0 21 12" />
    </svg>
  );
};
