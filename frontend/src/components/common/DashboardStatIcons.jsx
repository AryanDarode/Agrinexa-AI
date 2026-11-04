import React from "react";

/**
 * Agrinexa — Coordinated Agricultural Statistics Icons
 * ====================================================
 * A unified set of 4 custom illustrations in soft 3D style:
 * 1. Crop Cycles: Crop growth-cycle illustration
 * 2. Active Crops: Green seedling illustration
 * 3. Successful Harvests: Green tractor carrying harvested produce
 * 4. Total Yield: Grain sack with wheat illustration
 *
 * Cohesive palette: Green, Mint, Cream, and Golden-Yellow.
 */

// 1. Crop Cycles: Dynamic crop growth-cycle with rotating arrows & central sprout
export function CropCyclesIcon({ size = 32, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Soft 3D Glow / Shadow filter */}
        <filter id="cc-shadow" x="-10%" y="-10%" width="125%" height="125%" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#064E3B" floodOpacity="0.22" />
        </filter>
        {/* Cycle arrow gradients */}
        <linearGradient id="cc-green-arrow" x1="8" y1="8" x2="40" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id="cc-gold-arrow" x1="40" y1="40" x2="8" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        {/* Plant stem & leaves */}
        <linearGradient id="cc-sprout-leaf" x1="20" y1="16" x2="30" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="40%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
        <linearGradient id="cc-grain" x1="24" y1="12" x2="24" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <radialGradient id="cc-center-glow" cx="24" cy="24" r="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ECFDF5" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#D1FAE5" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Gentle ambient background glow */}
      <circle cx="24" cy="24" r="15" fill="url(#cc-center-glow)" />

      {/* --- Cycle Loop: Top-Right Green Arc & Arrowhead --- */}
      <g filter="url(#cc-shadow)">
        <path
          d="M 12 21 C 13.2 13.8 19.5 8.5 27.2 8.5 C 34.5 8.5 40.5 13.5 42 20.5"
          stroke="url(#cc-green-arrow)"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* Top-Right Arrowhead pointing clockwise down */}
        <path
          d="M 37.5 21.5 L 42.5 20.8 L 44 15.5 Z"
          fill="#047857"
          stroke="#065F46"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      </g>

      {/* --- Cycle Loop: Bottom-Left Golden Arc & Arrowhead --- */}
      <g filter="url(#cc-shadow)">
        <path
          d="M 36 27 C 34.8 34.2 28.5 39.5 20.8 39.5 C 13.5 39.5 7.5 34.5 6 27.5"
          stroke="url(#cc-gold-arrow)"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* Bottom-Left Arrowhead pointing counter-clockwise up */}
        <path
          d="M 10.5 26.5 L 5.5 27.2 L 4 32.5 Z"
          fill="#D97706"
          stroke="#B45309"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      </g>

      {/* --- Center: Thriving Plant Lifecycle Sprout --- */}
      {/* Fertile soil mound base */}
      <ellipse cx="24" cy="34" rx="7.5" ry="2.2" fill="#047857" opacity="0.25" />
      <path
        d="M 18 34 C 18 32.8 20.5 32 24 32 C 27.5 32 30 32.8 30 34 C 30 35.2 27.5 36 24 36 C 20.5 36 18 35.2 18 34 Z"
        fill="#064E3B"
      />

      {/* Sprout central stem */}
      <path
        d="M 24 33 C 24 25 24 19 24 14"
        stroke="#10B981"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Left Leaf (arching out) */}
      <path
        d="M 23.5 28 C 17 27 15 22 17.5 19 C 20.5 21 23 24 23.8 26.5 Z"
        fill="url(#cc-sprout-leaf)"
        stroke="#065F46"
        strokeWidth="0.6"
      />

      {/* Right Leaf (arching out & up) */}
      <path
        d="M 24.5 25 C 31 24 33 19 30.5 16.5 C 27.5 18.5 25 21.5 24.2 23.8 Z"
        fill="url(#cc-sprout-leaf)"
        stroke="#065F46"
        strokeWidth="0.6"
      />

      {/* Golden Grain Head at the top */}
      <g filter="url(#cc-shadow)">
        <ellipse cx="24" cy="13.5" rx="2.4" ry="3.4" fill="url(#cc-grain)" stroke="#B45309" strokeWidth="0.5" />
        <ellipse cx="22" cy="17" rx="1.8" ry="2.6" fill="url(#cc-grain)" stroke="#B45309" strokeWidth="0.4" />
        <ellipse cx="26" cy="17" rx="1.8" ry="2.6" fill="url(#cc-grain)" stroke="#B45309" strokeWidth="0.4" />
        {/* Grain tip awns */}
        <path d="M 24 10.5 L 24 7.5 M 22 15 L 19 12 M 26 15 L 29 12" stroke="#F59E0B" strokeWidth="0.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

// 2. Active Crops: Vibrant green seedling emerging from fertile soil
export function ActiveCropsIcon({ size = 32, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* 3D drop shadow filter */}
        <filter id="ac-shadow" x="-10%" y="-10%" width="125%" height="125%" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="2" stdDeviation="1.8" floodColor="#0B3D2E" floodOpacity="0.25" />
        </filter>
        {/* Fertile soil mound gradient */}
        <linearGradient id="ac-soil" x1="24" y1="32" x2="24" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#78350F" />
          <stop offset="60%" stopColor="#451A03" />
          <stop offset="100%" stopColor="#271003" />
        </linearGradient>
        {/* Healthy sprout stem */}
        <linearGradient id="ac-stem" x1="22" y1="18" x2="26" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        {/* Left Lush Leaf */}
        <linearGradient id="ac-leaf-left" x1="12" y1="14" x2="24" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="45%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
        {/* Right Lush Leaf */}
        <linearGradient id="ac-leaf-right" x1="36" y1="11" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="40%" stopColor="#34D399" />
          <stop offset="85%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        {/* Center Baby Sprout Leaf */}
        <linearGradient id="ac-center-shoot" x1="24" y1="11" x2="24" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="60%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        {/* Water dew drop gradient */}
        <linearGradient id="ac-dew" x1="11" y1="18" x2="14" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>

      {/* --- Rich Soil Mound with Soft Grass Bed --- */}
      <g filter="url(#ac-shadow)">
        {/* Outer rich loam mound */}
        <ellipse cx="24" cy="38" rx="17" ry="5.5" fill="url(#ac-soil)" />
        {/* Grass / nutrient bed rim */}
        <path
          d="M 10 38 C 12 34.5 18 33 24 33 C 30 33 36 34.5 38 38 C 34 39.5 29 40.5 24 40.5 C 19 40.5 14 39.5 10 38 Z"
          fill="#16A34A"
          opacity="0.9"
        />
        {/* Small earth pebbles / soil granules for organic texture */}
        <circle cx="16" cy="38" r="1.2" fill="#FEF08A" opacity="0.6" />
        <circle cx="31" cy="37.5" r="1.4" fill="#FEF08A" opacity="0.5" />
        <circle cx="21" cy="39" r="1.0" fill="#FCD34D" opacity="0.7" />
      </g>

      {/* --- Main Sprouting Stem --- */}
      <g filter="url(#ac-shadow)">
        <path
          d="M 23.8 35 C 23.5 29 23.8 23 24 17"
          stroke="url(#ac-stem)"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </g>

      {/* --- Left Cotyledon Leaf --- */}
      <g filter="url(#ac-shadow)">
        <path
          d="M 23.5 25.5 C 14.5 25.5 10 18.5 12.5 14 C 18 14 22.5 19.5 23.5 23 Z"
          fill="url(#ac-leaf-left)"
          stroke="#047857"
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
        {/* Leaf center vein highlight */}
        <path
          d="M 22.5 23 C 18.5 19.5 15.5 16.5 13.5 15"
          stroke="#A7F3D0"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.75"
        />
        {/* Fresh morning dewdrop on tip */}
        <circle cx="12.5" cy="15" r="1.6" fill="url(#ac-dew)" />
        <circle cx="12.1" cy="14.6" r="0.5" fill="#FFFFFF" />
      </g>

      {/* --- Right Graceful Leaf --- */}
      <g filter="url(#ac-shadow)">
        <path
          d="M 24.5 23 C 33.5 22 38 14.5 35 10.5 C 29.5 11 25.5 17 24.5 21 Z"
          fill="url(#ac-leaf-right)"
          stroke="#047857"
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
        {/* Right leaf vein */}
        <path
          d="M 25 21 C 29 17 32 13.5 34.2 11.5"
          stroke="#D1FAE5"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>

      {/* --- Center Tiny Fresh Shoot / Bud --- */}
      <path
        d="M 24 19 C 22.5 16 23 12.5 24 10 C 25 12.5 25.5 16 24 19 Z"
        fill="url(#ac-center-shoot)"
        stroke="#047857"
        strokeWidth="0.6"
      />
    </svg>
  );
}

// 3. Successful Harvests: Green tractor carrying harvested golden produce
export function HarvestsIcon({ size = 32, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* 3D drop shadow */}
        <filter id="hv-shadow" x="-10%" y="-10%" width="125%" height="125%" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#0B3D2E" floodOpacity="0.25" />
        </filter>
        {/* Tractor green body gradient */}
        <linearGradient id="hv-green-tractor" x1="16" y1="15" x2="32" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22C55E" />
          <stop offset="45%" stopColor="#15803D" />
          <stop offset="100%" stopColor="#0F5132" />
        </linearGradient>
        {/* Window glass sheen */}
        <linearGradient id="hv-glass" x1="20" y1="16" x2="27" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="60%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </linearGradient>
        {/* Tire rubber gradient */}
        <linearGradient id="hv-tire" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="60%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        {/* Golden harvest produce */}
        <linearGradient id="hv-produce" x1="30" y1="14" x2="44" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="40%" stopColor="#FBBF24" />
          <stop offset="80%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        {/* Trailer cart gradient */}
        <linearGradient id="hv-trailer" x1="32" y1="23" x2="44" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16A34A" />
          <stop offset="60%" stopColor="#15803D" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
      </defs>

      {/* --- Rear Trailer Carrying Bountiful Produce --- */}
      <g filter="url(#hv-shadow)">
        {/* Golden Harvest Mounds / Bushels of Produce */}
        <path
          d="M 33 21 C 32 17.5 35 15.5 37.5 16 C 39.5 14.5 42.5 15.5 43.5 18 C 45 19 45 22 43 23 L 33 23 Z"
          fill="url(#hv-produce)"
          stroke="#B45309"
          strokeWidth="0.6"
        />
        {/* Produce detail: golden wheat spikes & fruits */}
        <circle cx="36" cy="18" r="2.2" fill="#FCD34D" />
        <circle cx="40.5" cy="17.5" r="2.4" fill="#F59E0B" />
        <circle cx="38.5" cy="15.5" r="1.8" fill="#FEF08A" />
        <path d="M 42 16 L 45 13 M 43.5 18 L 47 16" stroke="#D97706" strokeWidth="0.8" strokeLinecap="round" />

        {/* Trailer Cargo Bed */}
        <rect x="32" y="22" width="13" height="9" rx="1.5" fill="url(#hv-trailer)" stroke="#064E3B" strokeWidth="0.8" />
        {/* Trailer hitch connector */}
        <rect x="29" y="27" width="4" height="2" rx="0.5" fill="#475569" />
        {/* Trailer Wheel */}
        <circle cx="39" cy="33.5" r="4.2" fill="url(#hv-tire)" stroke="#0F172A" strokeWidth="0.6" />
        <circle cx="39" cy="33.5" r="2.0" fill="#CBD5E1" />
        <circle cx="39" cy="33.5" r="0.9" fill="#F59E0B" />
      </g>

      {/* --- Green Tractor Body & Cabin --- */}
      <g filter="url(#hv-shadow)">
        {/* Tractor Cabin / Roof */}
        <path
          d="M 19 14 L 28 14 C 28.5 14 29 14.5 28.8 15 L 28 25 L 18 25 L 18 15 C 18 14.5 18.5 14 19 14 Z"
          fill="url(#hv-green-tractor)"
          stroke="#064E3B"
          strokeWidth="0.8"
        />
        {/* Cabin Window Glass */}
        <path
          d="M 20 16 L 26.5 16 L 26 23 L 19.5 23 Z"
          fill="url(#hv-glass)"
          stroke="#0284C7"
          strokeWidth="0.5"
        />
        {/* Diagonal glass gloss reflection */}
        <path d="M 21 17 L 23.5 22" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />

        {/* Engine Cowl / Hood */}
        <path
          d="M 18 21 L 8.5 22 C 7.5 22.2 6.8 23 6.8 24 L 6.5 28 C 6.5 28.8 7.2 29.5 8 29.5 L 18 29.5 Z"
          fill="url(#hv-green-tractor)"
          stroke="#064E3B"
          strokeWidth="0.8"
        />

        {/* Vertical Exhaust Pipe */}
        <path d="M 11 21 L 11 15.5 L 12 15" stroke="#475569" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="12" cy="14" r="0.8" fill="#CBD5E1" opacity="0.6" />

        {/* Bright Golden Front Headlight */}
        <path
          d="M 6.8 24.5 L 5 24.8 L 5 26.8 L 6.8 26.5 Z"
          fill="#FBBF24"
          stroke="#D97706"
          strokeWidth="0.5"
        />
      </g>

      {/* --- Tractor Wheels --- */}
      <g filter="url(#hv-shadow)">
        {/* Large Heavy-Duty Rear Wheel */}
        <circle cx="21" cy="31.5" r="6.8" fill="url(#hv-tire)" stroke="#0F172A" strokeWidth="0.8" />
        {/* Tire Treads / Grips */}
        <circle cx="21" cy="31.5" r="5.2" stroke="#475569" strokeWidth="0.8" strokeDasharray="2 1.5" />
        {/* Rear Rim */}
        <circle cx="21" cy="31.5" r="3.4" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.6" />
        {/* Center Hubcap Nut */}
        <circle cx="21" cy="31.5" r="1.3" fill="#F59E0B" />

        {/* Front Steer Wheel */}
        <circle cx="10" cy="33.5" r="4.2" fill="url(#hv-tire)" stroke="#0F172A" strokeWidth="0.7" />
        <circle cx="10" cy="33.5" r="2.0" fill="#CBD5E1" />
        <circle cx="10" cy="33.5" r="0.8" fill="#F59E0B" />
      </g>
    </svg>
  );
}

// 4. Total Yield: Burlap grain sack with golden wheat illustration
export function TotalYieldIcon({ size = 32, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* 3D drop shadow */}
        <filter id="ty-shadow" x="-10%" y="-10%" width="125%" height="125%" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="2" stdDeviation="1.8" floodColor="#78350F" floodOpacity="0.25" />
        </filter>
        {/* Golden wheat ear gradient */}
        <linearGradient id="ty-wheat" x1="28" y1="8" x2="42" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="30%" stopColor="#FDE047" />
          <stop offset="70%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        {/* Traditional burlap/jute sack warm cream-gold gradient */}
        <linearGradient id="ty-sack-body" x1="10" y1="18" x2="32" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="35%" stopColor="#FDE68A" />
          <stop offset="75%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        {/* Tied rope collar */}
        <linearGradient id="ty-rope" x1="16" y1="21" x2="26" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#78350F" />
          <stop offset="50%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
      </defs>

      {/* --- Golden Wheat Stalks Rising Behind the Sack --- */}
      <g filter="url(#ty-shadow)">
        {/* Main Wheat Stem 1 (tall) */}
        <path d="M 33 34 C 34 26 35 18 36 9" stroke="#D97706" strokeWidth="1.4" strokeLinecap="round" />
        {/* Wheat kernels along stem 1 */}
        <ellipse cx="36" cy="10" rx="2.2" ry="3.2" transform="rotate(10 36 10)" fill="url(#ty-wheat)" stroke="#B45309" strokeWidth="0.4" />
        <ellipse cx="34" cy="14" rx="2.0" ry="2.8" transform="rotate(-20 34 14)" fill="url(#ty-wheat)" stroke="#B45309" strokeWidth="0.4" />
        <ellipse cx="37.5" cy="15" rx="2.0" ry="2.8" transform="rotate(25 37.5 15)" fill="url(#ty-wheat)" stroke="#B45309" strokeWidth="0.4" />
        <ellipse cx="34.5" cy="19" rx="2.0" ry="2.8" transform="rotate(-18 34.5 19)" fill="url(#ty-wheat)" stroke="#B45309" strokeWidth="0.4" />
        <ellipse cx="38" cy="20" rx="2.0" ry="2.8" transform="rotate(22 38 20)" fill="url(#ty-wheat)" stroke="#B45309" strokeWidth="0.4" />
        <ellipse cx="35" cy="24" rx="2.0" ry="2.6" transform="rotate(-15 35 24)" fill="url(#ty-wheat)" stroke="#B45309" strokeWidth="0.4" />
        {/* Wheat awns / bristles */}
        <path d="M 36 7 L 36.5 4 M 34 8 L 32 5 M 37 8 L 40 5 M 33 13 L 29 10 M 39 14 L 43 11" stroke="#F59E0B" strokeWidth="0.8" strokeLinecap="round" />

        {/* Secondary Wheat Stem 2 (leaning right) */}
        <path d="M 35 34 C 38 27 41 21 43 15" stroke="#D97706" strokeWidth="1.2" strokeLinecap="round" />
        <ellipse cx="43" cy="16" rx="1.8" ry="2.5" transform="rotate(30 43 16)" fill="url(#ty-wheat)" stroke="#B45309" strokeWidth="0.4" />
        <ellipse cx="40.5" cy="19.5" rx="1.8" ry="2.5" transform="rotate(-5 40.5 19.5)" fill="url(#ty-wheat)" stroke="#B45309" strokeWidth="0.4" />
        <ellipse cx="42.5" cy="22" rx="1.8" ry="2.5" transform="rotate(35 42.5 22)" fill="url(#ty-wheat)" stroke="#B45309" strokeWidth="0.4" />
      </g>

      {/* --- Full Harvest Grain Sack --- */}
      <g filter="url(#ty-shadow)">
        {/* Plump Sack Belly */}
        <path
          d="M 16 23 C 14 24 10 27 9 32 C 8 36.5 11 40 17 40.5 C 23 41 28 41 31 39 C 34 37 34 33 32 29 C 30 25 27 23.5 25 23 Z"
          fill="url(#ty-sack-body)"
          stroke="#92400E"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />

        {/* Sack Top Ruffles (above the tie) */}
        <path
          d="M 17 22 C 16 20 15.5 17 18 16.5 C 20.5 16 21 18.5 21.5 18 C 22.5 17.5 24 16.5 25.5 17.5 C 26.5 18.5 25 21 24 22 Z"
          fill="#FDE68A"
          stroke="#92400E"
          strokeWidth="0.7"
        />

        {/* Stitched natural rope tie cord */}
        <rect x="15.5" y="21.5" width="9.5" height="2.4" rx="1.2" fill="url(#ty-rope)" stroke="#451A03" strokeWidth="0.5" />
        {/* Rope dangling knot tails */}
        <path d="M 23 23.5 C 24 25.5 23.5 27.5 24.5 29 M 22 23.5 C 22.5 25 21.5 26.5 22 28" stroke="#78350F" strokeWidth="1.1" strokeLinecap="round" />

        {/* Agronomic Quality Stamp: Green Ear/Leaf Brand on the Sack */}
        <path
          d="M 20.5 30 C 19 31.5 19.5 34 21 35.5 C 22.5 34 23 31.5 20.5 30 Z"
          fill="#065F46"
          opacity="0.35"
        />
        <path d="M 20.5 30 L 20.5 36" stroke="#065F46" strokeWidth="0.7" strokeLinecap="round" opacity="0.4" />

        {/* Sack texture fold highlights */}
        <path
          d="M 12 32 C 14 34 18 36 22 36"
          stroke="#FEF3C7"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.6"
        />
      </g>

      {/* Loose golden grains scattered on ground */}
      <ellipse cx="10.5" cy="40" rx="1.2" ry="0.8" fill="#FBBF24" />
      <ellipse cx="13" cy="41" rx="1.0" ry="0.6" fill="#F59E0B" />
      <ellipse cx="32" cy="40.5" rx="1.2" ry="0.7" fill="#FBBF24" />
      <ellipse cx="34.5" cy="39.5" rx="1.0" ry="0.6" fill="#F59E0B" />
    </svg>
  );
}

