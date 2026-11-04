import React from "react";
import { normalizeCropName } from "./cropIconMap";

/**
 * Agrinexa — Standardized Soft-3D Crop Icons
 * ==========================================
 * Fully coordinated SVG agricultural illustrations for all 49 crops supported
 * by Agrinexa, rendered in a cohesive soft-3D green, mint, cream & golden-yellow palette.
 */

// Shared SVG drop shadow & filter
const SvgDefs = () => (
  <defs>
    <filter id="cr-shadow" x="-15%" y="-15%" width="130%" height="130%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#064E3B" floodOpacity="0.22" />
    </filter>
    <linearGradient id="cr-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#FEF08A" />
      <stop offset="45%" stopColor="#FBBF24" />
      <stop offset="100%" stopColor="#D97706" />
    </linearGradient>
    <linearGradient id="cr-amber" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#FCD34D" />
      <stop offset="50%" stopColor="#F59E0B" />
      <stop offset="100%" stopColor="#B45309" />
    </linearGradient>
    <linearGradient id="cr-green" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#34D399" />
      <stop offset="50%" stopColor="#10B981" />
      <stop offset="100%" stopColor="#047857" />
    </linearGradient>
    <linearGradient id="cr-leaf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#6EE7B7" />
      <stop offset="50%" stopColor="#10B981" />
      <stop offset="100%" stopColor="#065F46" />
    </linearGradient>
    <linearGradient id="cr-cream" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#FFFFFF" />
      <stop offset="60%" stopColor="#FEF9C3" />
      <stop offset="100%" stopColor="#FDE68A" />
    </linearGradient>
    <linearGradient id="cr-earth" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#92400E" />
      <stop offset="70%" stopColor="#78350F" />
      <stop offset="100%" stopColor="#451A03" />
    </linearGradient>
  </defs>
);

// SVGs for all 49 crops
const ICONS = {
  // 1. Wheat: Golden awned spike
  wheat: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 C 24 30 24 18 24 8" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M 24 6 L 24 3 M 22 10 L 19 6 M 26 10 L 29 6 M 21 16 L 17 12 M 27 16 L 31 12 M 21 22 L 16 19 M 27 22 L 32 19 M 22 28 L 18 25 M 26 28 L 30 25" stroke="#F59E0B" strokeWidth="0.9" strokeLinecap="round" />
      <ellipse cx="24" cy="9" rx="2.5" ry="3.5" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <ellipse cx="21.5" cy="14" rx="2.4" ry="3.4" transform="rotate(-20 21.5 14)" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <ellipse cx="26.5" cy="14" rx="2.4" ry="3.4" transform="rotate(20 26.5 14)" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <ellipse cx="21" cy="20" rx="2.4" ry="3.4" transform="rotate(-20 21 20)" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <ellipse cx="27" cy="20" rx="2.4" ry="3.4" transform="rotate(20 27 20)" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <ellipse cx="21.5" cy="26" rx="2.4" ry="3.4" transform="rotate(-18 21.5 26)" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <ellipse cx="26.5" cy="26" rx="2.4" ry="3.4" transform="rotate(18 26.5 26)" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <path d="M 23 34 C 18 33 14 27 15 23 C 18 26 21 30 23.5 32 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // 2. Rice: Arching panicle with hanging grains
  rice: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 16 42 C 16 32 17 24 23 15 C 28 8 36 8 40 14" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <ellipse cx="38" cy="15" rx="2.2" ry="3.2" transform="rotate(45 38 15)" fill="url(#cr-gold)" stroke="#D97706" strokeWidth="0.4" />
      <ellipse cx="34" cy="13" rx="2.2" ry="3.2" transform="rotate(30 34 13)" fill="url(#cr-gold)" stroke="#D97706" strokeWidth="0.4" />
      <ellipse cx="29" cy="15" rx="2.2" ry="3.2" transform="rotate(15 29 15)" fill="url(#cr-gold)" stroke="#D97706" strokeWidth="0.4" />
      <ellipse cx="25" cy="18" rx="2.2" ry="3.2" transform="rotate(-15 25 18)" fill="url(#cr-gold)" stroke="#D97706" strokeWidth="0.4" />
      <ellipse cx="22" cy="23" rx="2.2" ry="3.2" transform="rotate(-30 22 23)" fill="url(#cr-gold)" stroke="#D97706" strokeWidth="0.4" />
      <ellipse cx="32" cy="18" rx="2.0" ry="3.0" transform="rotate(40 32 18)" fill="url(#cr-gold)" stroke="#D97706" strokeWidth="0.4" />
      <ellipse cx="27" cy="22" rx="2.0" ry="3.0" transform="rotate(25 27 22)" fill="url(#cr-gold)" stroke="#D97706" strokeWidth="0.4" />
      <path d="M 16 36 C 10 32 8 22 10 16 C 13 22 15 29 16 33 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // 3. Maize: Corn cob in open husk
  maize: () => (
    <g filter="url(#cr-shadow)">
      {/* Golden Cob */}
      <path d="M 24 10 C 20 10 18 16 18 27 C 18 36 21 39 24 39 C 27 39 30 36 30 27 C 30 16 28 10 24 10 Z" fill="url(#cr-gold)" stroke="#D97706" strokeWidth="0.8" />
      {/* Kernels grid */}
      <circle cx="21.5" cy="18" r="1.5" fill="#FEF08A" />
      <circle cx="26.5" cy="18" r="1.5" fill="#FEF08A" />
      <circle cx="21.5" cy="23" r="1.5" fill="#FEF08A" />
      <circle cx="26.5" cy="23" r="1.5" fill="#FEF08A" />
      <circle cx="24" cy="20.5" r="1.5" fill="#F59E0B" />
      <circle cx="21.5" cy="28" r="1.5" fill="#FEF08A" />
      <circle cx="26.5" cy="28" r="1.5" fill="#FEF08A" />
      <circle cx="24" cy="25.5" r="1.5" fill="#F59E0B" />
      <circle cx="24" cy="31" r="1.5" fill="#F59E0B" />
      {/* Silk tassel at top */}
      <path d="M 24 10 L 22 5 M 24 10 L 24 4 M 24 10 L 26 5" stroke="#D97706" strokeWidth="1" strokeLinecap="round" />
      {/* Left husk leaf */}
      <path d="M 18 37 C 12 35 10 24 14 18 C 15 25 18 32 21 36 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.7" />
      {/* Right husk leaf */}
      <path d="M 27 37 C 34 35 37 25 33 19 C 32 25 29 32 26 36 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.7" />
    </g>
  ),

  // 4. Jowar: Sorghum grain head
  jowar: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 22" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="24" cy="18" rx="8" ry="11" fill="url(#cr-amber)" stroke="#92400E" strokeWidth="0.8" />
      {/* Seed clusters */}
      <circle cx="21" cy="13" r="1.8" fill="#FEF08A" />
      <circle cx="27" cy="13" r="1.8" fill="#FEF08A" />
      <circle cx="24" cy="15" r="1.8" fill="#F59E0B" />
      <circle cx="19" cy="18" r="1.8" fill="#FEF08A" />
      <circle cx="25" cy="19" r="1.8" fill="#FEF08A" />
      <circle cx="29" cy="18" r="1.8" fill="#F59E0B" />
      <circle cx="22" cy="23" r="1.8" fill="#FEF08A" />
      <circle cx="26" cy="24" r="1.8" fill="#FEF08A" />
      {/* Leaves */}
      <path d="M 24 33 C 17 33 12 26 14 21 C 17 25 21 30 24 31 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.6" />
      <path d="M 24 35 C 31 35 36 28 34 23 C 31 27 27 32 24 33 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.6" />
    </g>
  ),

  // 5. Bajra: Pearl millet cylindrical spike
  bajra: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 28" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
      {/* Cylindrical spike */}
      <rect x="20.5" y="8" width="7" height="23" rx="3.5" fill="url(#cr-amber)" stroke="#78350F" strokeWidth="0.8" />
      {/* Pearl grain dots */}
      <circle cx="23" cy="12" r="1.1" fill="#FEF08A" />
      <circle cx="25.5" cy="14" r="1.1" fill="#FEF08A" />
      <circle cx="22.5" cy="17" r="1.1" fill="#FEF08A" />
      <circle cx="25.5" cy="19" r="1.1" fill="#FEF08A" />
      <circle cx="23" cy="22" r="1.1" fill="#FEF08A" />
      <circle cx="25.5" cy="25" r="1.1" fill="#FEF08A" />
      <circle cx="23.5" cy="27" r="1.1" fill="#FEF08A" />
      {/* Bristles */}
      <path d="M 20.5 10 L 17 9 M 27.5 10 L 31 9 M 20.5 16 L 17 15 M 27.5 16 L 31 15 M 20.5 22 L 17 21 M 27.5 22 L 31 21 M 24 8 L 24 5" stroke="#D97706" strokeWidth="0.8" strokeLinecap="round" />
      {/* Leaves */}
      <path d="M 24 36 C 16 35 12 28 14 23 C 17 27 21 32 24 34 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.6" />
    </g>
  ),

  // 6. Ragi: Finger millet radiating cluster
  ragi: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 23" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
      {/* Fingers */}
      <path d="M 24 23 C 22 17 17 12 11 11" stroke="#92400E" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M 24 23 C 23 15 20 9 17 6" stroke="#B45309" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M 24 23 C 24 14 24 8 24 5" stroke="#D97706" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M 24 23 C 25 15 28 9 31 6" stroke="#B45309" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M 24 23 C 26 17 31 12 37 11" stroke="#92400E" strokeWidth="3.2" strokeLinecap="round" />
      {/* Beads */}
      <circle cx="12" cy="12" r="1.3" fill="#FEF08A" />
      <circle cx="18" cy="7" r="1.3" fill="#FEF08A" />
      <circle cx="24" cy="6" r="1.3" fill="#FEF08A" />
      <circle cx="30" cy="7" r="1.3" fill="#FEF08A" />
      <circle cx="36" cy="12" r="1.3" fill="#FEF08A" />
      <path d="M 24 33 C 31 33 36 26 34 21 C 31 25 27 30 24 32 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.6" />
    </g>
  ),

  // 7. Barley: Two-row spike with long parallel awns
  barley: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 22" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Long parallel awns pointing up */}
      <path d="M 21 16 L 15 4 M 23 12 L 21 3 M 25 12 L 27 3 M 27 16 L 33 4 M 24 9 L 24 2" stroke="#F59E0B" strokeWidth="0.9" strokeLinecap="round" />
      {/* Alternate barley kernels */}
      <ellipse cx="22" cy="12" rx="2.5" ry="3.5" transform="rotate(-15 22 12)" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <ellipse cx="26" cy="15" rx="2.5" ry="3.5" transform="rotate(15 26 15)" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <ellipse cx="22" cy="19" rx="2.5" ry="3.5" transform="rotate(-15 22 19)" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <ellipse cx="26" cy="22" rx="2.5" ry="3.5" transform="rotate(15 26 22)" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.5" />
      <path d="M 24 32 C 17 31 13 25 15 20 C 18 24 21 28 24 30 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // 8. Small Millets: Branched dainty panicle
  small_millets: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 20 42 C 21 31 22 23 25 14" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M 23 27 C 18 22 14 18 12 12" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M 24 21 C 28 17 33 15 36 9" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
      {/* Little golden beads */}
      <circle cx="12" cy="12" r="2.0" fill="url(#cr-gold)" />
      <circle cx="15" cy="16" r="1.8" fill="url(#cr-gold)" />
      <circle cx="25" cy="13" r="2.2" fill="url(#cr-gold)" />
      <circle cx="29" cy="9" r="2.0" fill="url(#cr-gold)" />
      <circle cx="36" cy="9" r="2.2" fill="url(#cr-gold)" />
      <circle cx="32" cy="14" r="1.8" fill="url(#cr-gold)" />
      <path d="M 21 35 C 15 35 11 29 13 24 C 16 28 19 32 21 34 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // 9. Gram: Chickpea pod with chana seeds
  gram: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 12 36 C 18 36 21 30 24 24" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Plump rhomboid chickpea pod */}
      <path d="M 20 16 C 16 20 18 29 27 30 C 34 31 38 24 35 18 C 32 13 24 13 20 16 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.8" />
      {/* Beaked chana seeds in front */}
      <path d="M 16 28 C 14 26 15 22 19 22 C 22 22 24 25 22 28 C 20 31 17 30 16 28 Z" fill="url(#cr-amber)" stroke="#92400E" strokeWidth="0.6" />
      <circle cx="18" cy="24" r="0.6" fill="#FEF08A" />
      <path d="M 26 31 C 24 29 25 25 29 25 C 32 25 34 28 32 31 C 30 34 27 33 26 31 Z" fill="url(#cr-amber)" stroke="#92400E" strokeWidth="0.6" />
      {/* Serrated leaflet */}
      <path d="M 28 14 C 33 11 38 12 39 16 C 36 17 31 16 28 14 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // 10. Arhar / Tur: Pigeon pea pod with orange dal seeds
  arhar_tur: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 12 38 C 16 35 20 31 22 26" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Constricted pod */}
      <path d="M 14 27 C 18 20 25 15 35 12 C 37 13 36 16 33 18 C 24 23 18 28 14 27 Z" fill="url(#cr-green)" stroke="#78350F" strokeWidth="0.8" />
      {/* Maroon speckles */}
      <ellipse cx="22" cy="22" rx="1.5" ry="0.8" fill="#92400E" opacity="0.6" />
      <ellipse cx="28" cy="18" rx="1.5" ry="0.8" fill="#92400E" opacity="0.6" />
      {/* Red/orange tur dal seeds */}
      <circle cx="16" cy="31" r="3.0" fill="#EA580C" stroke="#7C2D12" strokeWidth="0.6" />
      <circle cx="23" cy="33" r="3.0" fill="#F97316" stroke="#7C2D12" strokeWidth="0.6" />
      <circle cx="15.5" cy="30.5" r="0.8" fill="#FEF08A" />
      {/* Yellow flower accent */}
      <circle cx="34" cy="12" r="3.2" fill="#FACC15" />
      <circle cx="34" cy="12" r="1.2" fill="#EA580C" />
    </g>
  ),

  // 11. Moong: Emerald green gram pod & seeds
  moong: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 12 35 C 18 30 25 22 36 13" stroke="#064E3B" strokeWidth="2.8" strokeLinecap="round" />
      {/* Slender green pod */}
      <path d="M 14 34 C 20 28 28 20 38 12 C 37 15 28 24 20 32 Z" fill="url(#cr-green)" stroke="#065F46" strokeWidth="0.6" />
      {/* Glossy round green moong beans */}
      <ellipse cx="14" cy="30" rx="3.0" ry="2.6" fill="#10B981" stroke="#065F46" strokeWidth="0.6" />
      <circle cx="13.2" cy="29.2" r="0.7" fill="#A7F3D0" />
      <ellipse cx="21" cy="24" rx="3.0" ry="2.6" fill="#059669" stroke="#064E3B" strokeWidth="0.6" />
      <circle cx="20.2" cy="23.2" r="0.7" fill="#A7F3D0" />
      <ellipse cx="28" cy="18" rx="3.0" ry="2.6" fill="#10B981" stroke="#065F46" strokeWidth="0.6" />
      <circle cx="27.2" cy="17.2" r="0.7" fill="#A7F3D0" />
      {/* Trifoliate leaf */}
      <path d="M 33 26 C 39 25 42 29 40 33 C 36 33 33 29 33 26 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // 12. Urad: Black gram pod & seeds with white hilum
  urad: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 12 34 C 19 28 28 19 36 11" stroke="#047857" strokeWidth="2.8" strokeLinecap="round" />
      {/* Black gram beans with white hilum eye */}
      <ellipse cx="15" cy="29" rx="3.4" ry="2.6" fill="#1E293B" stroke="#0F172A" strokeWidth="0.6" />
      <ellipse cx="15" cy="29" rx="1.0" ry="0.5" fill="#FFFFFF" />
      <ellipse cx="23" cy="23" rx="3.4" ry="2.6" fill="#1E293B" stroke="#0F172A" strokeWidth="0.6" />
      <ellipse cx="23" cy="23" rx="1.0" ry="0.5" fill="#FFFFFF" />
      <ellipse cx="30" cy="17" rx="3.4" ry="2.6" fill="#1E293B" stroke="#0F172A" strokeWidth="0.6" />
      <ellipse cx="30" cy="17" rx="1.0" ry="0.5" fill="#FFFFFF" />
      <path d="M 28 28 C 34 27 38 31 36 35 C 32 35 29 31 28 28 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // 13. Masoor: Lentil biconvex pod & orange seeds
  masoor: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 14 38 C 17 31 21 24 27 18" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Flat oval pod */}
      <path d="M 18 16 C 24 14 32 17 36 23 C 33 27 25 27 19 23 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.7" />
      {/* Disc-shaped orange-coral lentil seeds */}
      <ellipse cx="18" cy="28" rx="3.4" ry="2.4" fill="#F97316" stroke="#9A3412" strokeWidth="0.6" />
      <ellipse cx="18" cy="28" rx="1.2" ry="0.7" fill="#FEF08A" opacity="0.6" />
      <ellipse cx="26" cy="30" rx="3.4" ry="2.4" fill="#EA580C" stroke="#9A3412" strokeWidth="0.6" />
      <ellipse cx="26" cy="30" rx="1.2" ry="0.7" fill="#FEF08A" opacity="0.6" />
    </g>
  ),

  // 14. Cowpea: Lobia long string pod
  cowpea: () => (
    <g filter="url(#cr-shadow)">
      {/* Long curved pod */}
      <path d="M 12 38 C 16 30 23 18 36 12 C 37 13 36 16 32 19 C 23 25 17 34 12 38 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.7" />
      {/* Black-eyed cowpea beans */}
      <ellipse cx="20" cy="33" rx="3.2" ry="2.4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.6" />
      <circle cx="20" cy="33" r="1.1" fill="#0F172A" />
      <ellipse cx="28" cy="28" rx="3.2" ry="2.4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.6" />
      <circle cx="28" cy="28" r="1.1" fill="#0F172A" />
    </g>
  ),

  // 15. Horse-gram: Kulthi curved pod & seeds
  horse_gram: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 14 36 C 20 30 25 21 34 14" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Crescent pod */}
      <path d="M 18 18 C 24 16 31 18 36 24 C 30 26 23 25 18 20 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.7" />
      {/* Brown mottled flat seeds */}
      <ellipse cx="18" cy="29" rx="3.2" ry="2.2" fill="#78350F" stroke="#451A03" strokeWidth="0.6" />
      <circle cx="17.5" cy="28.5" r="0.6" fill="#FCD34D" />
      <ellipse cx="26" cy="31" rx="3.2" ry="2.2" fill="#92400E" stroke="#451A03" strokeWidth="0.6" />
      <circle cx="25.5" cy="30.5" r="0.6" fill="#FCD34D" />
    </g>
  ),

  // 16. Moth: Matki tiny cluster pod & beans
  moth: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 12 36 C 18 30 23 22 34 16" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Tiny beans */}
      <ellipse cx="16" cy="27" rx="2.5" ry="1.8" fill="#B45309" stroke="#451A03" strokeWidth="0.5" />
      <ellipse cx="22" cy="22" rx="2.5" ry="1.8" fill="#D97706" stroke="#451A03" strokeWidth="0.5" />
      <ellipse cx="28" cy="18" rx="2.5" ry="1.8" fill="#B45309" stroke="#451A03" strokeWidth="0.5" />
      <path d="M 28 29 C 34 28 37 32 35 36 C 31 36 28 32 28 29 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // 17. Khesari: Grass pea winged pod
  khesari: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 14 36 C 18 29 24 21 34 15" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Pod with wings */}
      <path d="M 18 19 C 24 16 32 18 36 25 C 29 27 22 26 18 21 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.7" />
      {/* Wedge shaped grey seeds */}
      <polygon points="16,30 21,26 20,32" fill="#64748B" stroke="#334155" strokeWidth="0.6" />
      <polygon points="24,32 29,28 28,34" fill="#94A3B8" stroke="#334155" strokeWidth="0.6" />
    </g>
  ),

  // 18. Peas & Beans: Open green pea pod with sweet peas
  peas_beans: () => (
    <g filter="url(#cr-shadow)">
      {/* Open curved pod */}
      <path d="M 10 32 C 16 38 30 38 38 22 C 32 26 22 26 14 24 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.8" />
      {/* Spherical sweet peas */}
      <circle cx="16" cy="27" r="3.2" fill="#22C55E" stroke="#15803D" strokeWidth="0.6" />
      <circle cx="15" cy="26" r="0.8" fill="#BBF7D0" />
      <circle cx="23" cy="27" r="3.2" fill="#22C55E" stroke="#15803D" strokeWidth="0.6" />
      <circle cx="22" cy="26" r="0.8" fill="#BBF7D0" />
      <circle cx="30" cy="25" r="3.2" fill="#22C55E" stroke="#15803D" strokeWidth="0.6" />
      <circle cx="29" cy="24" r="0.8" fill="#BBF7D0" />
      {/* Tendril curl */}
      <path d="M 38 22 C 40 18 42 16 41 13 C 39 12 38 15 39 16" stroke="#10B981" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </g>
  ),

  // 19. Soybean: Golden-green pod cluster with beans
  soybean: () => (
    <g filter="url(#cr-shadow)">
      {/* Stem */}
      <path d="M 24 42 L 24 26" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Pod 1 */}
      <path d="M 16 28 C 12 24 14 16 22 14 C 23 20 20 26 16 28 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.7" />
      {/* Pod 2 */}
      <path d="M 24 26 C 26 18 34 16 36 22 C 32 26 27 28 24 26 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.7" />
      {/* Cream-yellow soybeans */}
      <circle cx="16" cy="33" r="3.2" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.6" />
      <ellipse cx="16" cy="33" rx="0.8" ry="0.4" fill="#78350F" />
      <circle cx="24" cy="34" r="3.2" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.6" />
      <ellipse cx="24" cy="34" rx="0.8" ry="0.4" fill="#78350F" />
      {/* Leaf */}
      <path d="M 24 16 C 20 10 28 6 31 10 C 29 13 26 15 24 16 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // 20. Groundnut: Peanut shell & kernels
  groundnut: () => (
    <g filter="url(#cr-shadow)">
      {/* Two-chambered peanut shell */}
      <path d="M 14 26 C 13 20 18 16 23 18 C 24 19 25 19 26 18 C 31 16 36 20 35 26 C 34 32 29 33 26 31 C 25 30 24 30 23 31 C 18 33 13 32 14 26 Z" fill="url(#cr-amber)" stroke="#78350F" strokeWidth="0.8" />
      {/* Shell netting texture */}
      <path d="M 17 22 Q 20 26 17 30 M 21 21 Q 23 26 21 31 M 28 21 Q 30 26 28 31 M 32 22 Q 30 26 32 30" stroke="#78350F" strokeWidth="0.6" opacity="0.4" fill="none" />
      {/* Pinkish-tan peanut kernel */}
      <ellipse cx="30" cy="34" rx="3.2" ry="2.4" fill="#FCA5A5" stroke="#B91C1C" strokeWidth="0.6" />
      <circle cx="29" cy="33.5" r="0.7" fill="#FEF08A" />
      {/* Rootlet */}
      <path d="M 14 26 L 9 27" stroke="#92400E" strokeWidth="1" strokeLinecap="round" />
    </g>
  ),

  // 21. Mustard: Yellow crucifer flower & pod
  mustard: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 24" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Silique pod */}
      <path d="M 24 28 L 34 20" stroke="#047857" strokeWidth="1.8" strokeLinecap="round" />
      {/* 4-petaled yellow flower */}
      <circle cx="24" cy="12" r="3.6" fill="#FDE047" stroke="#CA8A04" strokeWidth="0.5" />
      <circle cx="18" cy="18" r="3.6" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.5" />
      <circle cx="30" cy="18" r="3.6" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.5" />
      <circle cx="24" cy="24" r="3.6" fill="#EAB308" stroke="#CA8A04" strokeWidth="0.5" />
      <circle cx="24" cy="18" r="2.0" fill="#713F12" />
      {/* Tiny seeds */}
      <circle cx="14" cy="34" r="1.4" fill="#78350F" />
      <circle cx="17" cy="36" r="1.4" fill="#78350F" />
    </g>
  ),

  // 22. Sunflower: Radiant yellow head with seeds
  sunflower: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 30" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
      {/* Golden Ray Petals */}
      <circle cx="24" cy="20" r="14" fill="#FBBF24" stroke="#D97706" strokeWidth="0.6" />
      <circle cx="24" cy="20" r="11" fill="#F59E0B" />
      {/* Brown center seed disc */}
      <circle cx="24" cy="20" r="7" fill="#451A03" stroke="#271003" strokeWidth="0.8" />
      <circle cx="24" cy="20" r="5" fill="#78350F" stroke="#FEF08A" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
      {/* Leaf */}
      <path d="M 24 34 C 16 34 11 27 14 22 C 17 26 21 31 24 32 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.6" />
    </g>
  ),

  // 23. Safflower: Spiny orange kardi head
  safflower: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 26" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
      {/* Green spiny involucre base */}
      <ellipse cx="24" cy="26" rx="7" ry="5" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.7" />
      {/* Spines */}
      <path d="M 17 26 L 13 25 M 31 26 L 35 25 M 24 30 L 24 33" stroke="#047857" strokeWidth="1" strokeLinecap="round" />
      {/* Brilliant orange tufted flower florets */}
      <path d="M 19 22 C 18 16 21 11 24 9 C 27 11 30 16 29 22 Z" fill="#F97316" stroke="#C2410C" strokeWidth="0.6" />
      <path d="M 22 22 C 21 15 23 10 24 7 C 25 10 27 15 26 22 Z" fill="#FACC15" />
      {/* White safflower seed */}
      <ellipse cx="16" cy="34" rx="2.5" ry="1.6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.5" />
    </g>
  ),

  // 24. Sesamum: Til upright capsule & tiny seeds
  sesamum: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 27" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* 4-grooved capsule */}
      <rect x="20.5" y="11" width="7" height="17" rx="3.5" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.8" />
      <line x1="24" y1="11" x2="24" y2="28" stroke="#065F46" strokeWidth="0.8" />
      {/* Tiny pearly white/golden sesame seeds */}
      <ellipse cx="15" cy="33" rx="1.6" ry="2.2" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.5" />
      <ellipse cx="20" cy="35" rx="1.6" ry="2.2" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.5" />
      <ellipse cx="28" cy="34" rx="1.6" ry="2.2" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.5" />
      {/* Bell flower */}
      <path d="M 24 11 C 21 8 20 5 24 4 C 28 5 27 8 24 11 Z" fill="#FDE68A" stroke="#CA8A04" strokeWidth="0.5" />
    </g>
  ),

  // 25. Linseed: Blue flax flower & bronze seeds
  linseed: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 25" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Sky-blue flax flower */}
      <circle cx="24" cy="14" r="8" fill="#38BDF8" stroke="#0284C7" strokeWidth="0.7" />
      <circle cx="24" cy="14" r="2.5" fill="#FEF08A" />
      {/* Teardrop bronze flaxseeds */}
      <path d="M 14 33 C 12 31 13 28 16 28 C 18 28 19 31 17 34 C 15 36 14 35 14 33 Z" fill="#92400E" stroke="#451A03" strokeWidth="0.5" />
      <path d="M 22 34 C 20 32 21 29 24 29 C 26 29 27 32 25 35 C 23 37 22 36 22 34 Z" fill="#B45309" stroke="#451A03" strokeWidth="0.5" />
    </g>
  ),

  // 26. Castor Seed: Prickly capsule & marbled seed
  castor_seed: () => (
    <g filter="url(#cr-shadow)">
      {/* Prickly round capsule */}
      <circle cx="20" cy="20" r="9" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.8" />
      {/* Prickles */}
      <path d="M 20 11 L 20 8 M 27 15 L 30 13 M 29 21 L 32 22 M 25 27 L 27 30 M 15 27 L 13 30 M 11 21 L 8 22 M 13 14 L 10 12" stroke="#047857" strokeWidth="1.2" strokeLinecap="round" />
      {/* Marbled bean */}
      <ellipse cx="29" cy="30" rx="4.5" ry="3.2" fill="#78350F" stroke="#334155" strokeWidth="0.6" />
      <ellipse cx="27" cy="29" rx="1.5" ry="0.8" fill="#FFFFFF" opacity="0.7" />
      <circle cx="33" cy="30" r="1.1" fill="#FEF08A" />
    </g>
  ),

  // 27. Niger Seed: Ramtil flower & glossy black seeds
  niger_seed: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 26" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Yellow composite flower */}
      <circle cx="24" cy="16" r="9" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.6" />
      <circle cx="24" cy="16" r="4.5" fill="#A16207" />
      {/* Shiny black seeds */}
      <line x1="14" y1="31" x2="19" y2="35" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="22" y1="32" x2="27" y2="36" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="29" y1="30" x2="34" y2="34" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),

  // 28. Cotton: Soft 3D white cotton boll
  cotton: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 30" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
      {/* Star calyx bracts */}
      <polygon points="24,32 15,31 19,25 24,28 29,25 33,31" fill="#15803D" stroke="#065F46" strokeWidth="0.7" />
      {/* 4 Fluffy cotton lobes */}
      <circle cx="18" cy="20" r="6.5" fill="url(#cr-cream)" stroke="#CBD5E1" strokeWidth="0.6" />
      <circle cx="30" cy="20" r="6.5" fill="url(#cr-cream)" stroke="#CBD5E1" strokeWidth="0.6" />
      <circle cx="24" cy="14" r="6.8" fill="url(#cr-cream)" stroke="#CBD5E1" strokeWidth="0.6" />
      <circle cx="24" cy="22" r="6.2" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.6" />
    </g>
  ),

  // 29. Sugarcane: Segmented jointed cane stalk
  sugarcane: () => (
    <g filter="url(#cr-shadow)">
      {/* Cane segment 1 */}
      <rect x="21" y="28" width="6" height="12" rx="1.5" fill="url(#cr-green)" stroke="#065F46" strokeWidth="0.8" />
      <line x1="20" y1="28" x2="28" y2="28" stroke="#7C3AED" strokeWidth="1.2" />
      {/* Cane segment 2 */}
      <rect x="21" y="16" width="6" height="12" rx="1.5" fill="url(#cr-green)" stroke="#065F46" strokeWidth="0.8" />
      <line x1="20" y1="16" x2="28" y2="16" stroke="#7C3AED" strokeWidth="1.2" />
      {/* Cane segment 3 */}
      <rect x="21" y="6" width="6" height="10" rx="1.5" fill="url(#cr-green)" stroke="#065F46" strokeWidth="0.8" />
      {/* Arching leaves */}
      <path d="M 24 16 C 16 14 10 9 7 5" stroke="#10B981" strokeWidth="2.0" strokeLinecap="round" fill="none" />
      <path d="M 24 10 C 32 8 38 6 41 3" stroke="#10B981" strokeWidth="2.0" strokeLinecap="round" fill="none" />
    </g>
  ),

  // 30. Jute: Tall stalk with golden bast fiber
  jute: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 22 42 L 22 8" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
      {/* Golden fibers */}
      <path d="M 22 24 C 27 26 31 32 34 39" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M 22 28 C 25 31 28 35 30 40" stroke="#FBBF24" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      {/* Leaves */}
      <path d="M 22 18 C 16 16 13 11 15 8 C 18 11 20 15 22 17 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
      <circle cx="22" cy="7" r="2.0" fill="#FACC15" />
    </g>
  ),

  // 31. Mesta: Kenaf blossom & capsule
  mesta: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 27" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Kenaf flower with deep eye */}
      <circle cx="24" cy="16" r="9" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.6" />
      <circle cx="24" cy="16" r="3.5" fill="#881337" />
      {/* Prickly calyx */}
      <polygon points="24,26 21,30 24,33 27,30" fill="#15803D" stroke="#047857" strokeWidth="0.6" />
    </g>
  ),

  // 32. Sannhamp: Sunn hemp yellow raceme
  sannhamp: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 22" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
      {/* Yellow butterfly pea blossoms */}
      <circle cx="24" cy="11" r="3.2" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.5" />
      <circle cx="20" cy="16" r="3.2" fill="#FDE047" stroke="#CA8A04" strokeWidth="0.5" />
      <circle cx="28" cy="16" r="3.2" fill="#FDE047" stroke="#CA8A04" strokeWidth="0.5" />
      <circle cx="24" cy="21" r="3.2" fill="#EAB308" stroke="#CA8A04" strokeWidth="0.5" />
      <path d="M 24 33 C 17 33 13 28 15 23 C 18 26 21 30 24 32 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // 33. Tobacco: Broad cured leaf
  tobacco: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 40 C 18 36 12 28 14 18 C 16 10 24 6 24 6 C 24 6 32 10 34 18 C 36 28 30 36 24 40 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.8" />
      <path d="M 24 40 L 24 8" stroke="#A7F3D0" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M 24 20 L 18 16 M 24 20 L 30 16 M 24 26 L 17 23 M 24 26 L 31 23 M 24 32 L 19 30 M 24 32 L 29 30" stroke="#A7F3D0" strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />
      {/* Pink trumpet bloom */}
      <circle cx="34" cy="9" r="2.2" fill="#F472B6" />
    </g>
  ),

  // 34. Onion: Purple layered bulb with green sprout
  onion: () => (
    <g filter="url(#cr-shadow)">
      {/* Roots */}
      <path d="M 21 37 L 21 41 M 24 37 L 24 42 M 27 37 L 27 41" stroke="#92400E" strokeWidth="1" strokeLinecap="round" />
      {/* Bulb body */}
      <path d="M 24 16 C 14 16 12 26 14 33 C 16 37 32 37 34 33 C 36 26 34 16 24 16 Z" fill="#9333EA" stroke="#6B21A8" strokeWidth="0.8" />
      {/* Light sheen */}
      <ellipse cx="21" cy="24" rx="4" ry="7" fill="#C084FC" opacity="0.6" />
      {/* Green sprout top */}
      <path d="M 23 16 L 21 7 M 24 16 L 25 5 M 25 16 L 28 8" stroke="#16A34A" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),

  // 35. Potato: Rounded golden tuber with eyes
  potato: () => (
    <g filter="url(#cr-shadow)">
      {/* Potato tuber */}
      <path d="M 14 26 C 12 18 20 14 29 16 C 36 17 38 24 36 30 C 33 36 18 36 14 26 Z" fill="url(#cr-amber)" stroke="#78350F" strokeWidth="0.8" />
      {/* Eyes */}
      <ellipse cx="20" cy="20" rx="1.8" ry="0.8" fill="#78350F" opacity="0.6" />
      <ellipse cx="28" cy="22" rx="1.8" ry="0.8" fill="#78350F" opacity="0.6" />
      <ellipse cx="23" cy="28" rx="1.8" ry="0.8" fill="#78350F" opacity="0.6" />
      {/* Tiny sprout */}
      <path d="M 28 15 C 29 12 32 11 34 12" stroke="#10B981" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </g>
  ),

  // 36. Sweet Potato: Tapered reddish-purple tuber
  sweet_potato: () => (
    <g filter="url(#cr-shadow)">
      {/* Tapered tuber */}
      <path d="M 10 32 C 14 22 24 14 36 12 C 40 12 38 18 34 24 C 26 32 16 36 10 32 Z" fill="#9D174D" stroke="#70072B" strokeWidth="0.8" />
      {/* Cut cross section showing orange flesh */}
      <ellipse cx="32" cy="18" rx="4.5" ry="3.2" fill="#F97316" stroke="#9A3412" strokeWidth="0.6" />
      <ellipse cx="32" cy="18" rx="2.5" ry="1.5" fill="#FDE047" />
    </g>
  ),

  // 37. Tapioca: Cassava brown bark with white cut
  tapioca: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 12 34 C 18 24 24 16 34 12 C 37 13 36 17 32 22 C 24 29 18 36 12 34 Z" fill="url(#cr-earth)" stroke="#271003" strokeWidth="0.8" />
      {/* Sliced round cut showing stark white starch */}
      <ellipse cx="31" cy="17" rx="5" ry="3.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.7" />
      <circle cx="31" cy="17" r="1.0" fill="#94A3B8" />
      {/* Leaf */}
      <path d="M 18 14 L 14 10 M 18 14 L 19 8 M 18 14 L 23 11" stroke="#10B981" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),

  // 38. Turmeric: Golden-yellow rhizome
  turmeric: () => (
    <g filter="url(#cr-shadow)">
      {/* Knobby root fingers */}
      <path d="M 14 30 C 13 24 17 20 22 22 C 26 23 28 20 32 21 C 36 22 36 27 33 30 C 29 33 18 35 14 30 Z" fill="url(#cr-gold)" stroke="#B45309" strokeWidth="0.8" />
      <path d="M 18 22 C 17 17 21 15 24 16" fill="none" stroke="#D97706" strokeWidth="3.2" strokeLinecap="round" />
      {/* Rings on root */}
      <line x1="17" y1="28" x2="19" y2="31" stroke="#B45309" strokeWidth="0.8" />
      <line x1="24" y1="26" x2="26" y2="29" stroke="#B45309" strokeWidth="0.8" />
      {/* Sliced face showing glowing orange */}
      <circle cx="33" cy="27" r="3.8" fill="#F97316" stroke="#9A3412" strokeWidth="0.6" />
      <circle cx="33" cy="27" r="2.0" fill="#FEF08A" />
      {/* Green sprout */}
      <path d="M 22 15 C 23 11 25 9 28 8" stroke="#16A34A" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </g>
  ),

  // 39. Ginger: Knobby buff ginger rhizome
  ginger: () => (
    <g filter="url(#cr-shadow)">
      {/* Branched hand */}
      <path d="M 13 30 C 12 24 16 20 21 21 C 24 17 28 16 31 19 C 35 18 38 22 36 26 C 33 31 20 35 13 30 Z" fill="url(#cr-amber)" stroke="#78350F" strokeWidth="0.8" />
      {/* Knobs */}
      <circle cx="21" cy="18" r="3.2" fill="url(#cr-amber)" stroke="#78350F" strokeWidth="0.6" />
      <circle cx="31" cy="17" r="3.0" fill="url(#cr-amber)" stroke="#78350F" strokeWidth="0.6" />
      {/* Pale pink/green bud */}
      <circle cx="31" cy="14" r="1.2" fill="#F472B6" />
      <circle cx="21" cy="15" r="1.2" fill="#86EFAC" />
    </g>
  ),

  // 40. Dry Ginger: Wrinkled bleached sunth
  dry_ginger: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 14 30 C 13 24 17 20 22 22 C 26 18 31 18 34 22 C 37 25 35 30 32 32 C 27 34 18 35 14 30 Z" fill="#FEF3C7" stroke="#B45309" strokeWidth="0.8" />
      {/* Wrinkles */}
      <path d="M 17 26 Q 19 28 17 30 M 24 23 Q 26 26 24 29 M 29 24 Q 31 27 29 30" stroke="#D97706" strokeWidth="0.7" fill="none" opacity="0.6" />
    </g>
  ),

  // 41. Garlic: White plump bulb with clove
  garlic: () => (
    <g filter="url(#cr-shadow)">
      {/* Roots */}
      <path d="M 22 36 L 22 40 M 25 36 L 25 41 M 28 36 L 28 40" stroke="#78350F" strokeWidth="0.8" strokeLinecap="round" />
      {/* Cloves curve */}
      <ellipse cx="20" cy="27" rx="4.5" ry="7.5" fill="url(#cr-cream)" stroke="#CBD5E1" strokeWidth="0.6" />
      <ellipse cx="29" cy="27" rx="4.5" ry="7.5" fill="url(#cr-cream)" stroke="#CBD5E1" strokeWidth="0.6" />
      <ellipse cx="24.5" cy="26" rx="4.8" ry="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.7" />
      {/* Purple blush & stem */}
      <path d="M 24.5 18 C 24 12 25 9 26 6" stroke="#16A34A" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="25" cy="24" rx="1.5" ry="4" fill="#C084FC" opacity="0.4" />
    </g>
  ),

  // 42. Coriander: Lacy serrated leaves & seeds
  coriander: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 24" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Fan leaves */}
      <path d="M 24 24 C 18 20 12 16 11 10 C 15 10 19 14 24 19 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.6" />
      <path d="M 24 24 C 30 20 36 16 37 10 C 33 10 29 14 24 19 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.6" />
      <path d="M 24 19 C 22 13 22 7 24 4 C 26 7 26 13 24 19 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.6" />
      {/* Coriander round seeds */}
      <circle cx="16" cy="34" r="2.0" fill="url(#cr-amber)" stroke="#78350F" strokeWidth="0.5" />
      <circle cx="32" cy="34" r="2.0" fill="url(#cr-amber)" stroke="#78350F" strokeWidth="0.5" />
    </g>
  ),

  // 43. Dry Chillies: Fiery red pepper with calyx
  dry_chillies: () => (
    <g filter="url(#cr-shadow)">
      {/* Curved red chilli */}
      <path d="M 22 16 C 18 22 18 31 24 38 C 25 39 26 38 25 36 C 23 30 25 22 30 18 C 30 16 26 15 22 16 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="0.8" />
      {/* Sheen */}
      <path d="M 23 20 C 21 24 21 28 24 33" stroke="#FCA5A5" strokeWidth="1" strokeLinecap="round" opacity="0.7" fill="none" />
      {/* Green calyx cap */}
      <path d="M 22 16 L 30 18 L 29 14 L 21 14 Z" fill="#15803D" stroke="#065F46" strokeWidth="0.6" />
      <path d="M 25 14 C 25 11 27 8 30 7" stroke="#15803D" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </g>
  ),

  // 44. Black Pepper: Vine spike with berries
  black_pepper: () => (
    <g filter="url(#cr-shadow)">
      {/* Cascading spike stem */}
      <path d="M 24 6 C 24 16 26 26 23 40" stroke="#10B981" strokeWidth="2.0" strokeLinecap="round" />
      {/* Clustered berries */}
      <circle cx="21" cy="12" r="2.5" fill="#15803D" />
      <circle cx="26" cy="16" r="2.6" fill="#16A34A" />
      <circle cx="21" cy="20" r="2.7" fill="#DC2626" />
      <circle cx="27" cy="24" r="2.8" fill="#B91C1C" />
      <circle cx="21" cy="28" r="2.8" fill="#1E293B" stroke="#0F172A" strokeWidth="0.4" />
      <circle cx="26" cy="32" r="2.8" fill="#0F172A" stroke="#020617" strokeWidth="0.4" />
      <circle cx="22" cy="36" r="2.4" fill="#0F172A" />
    </g>
  ),

  // 45. Coconut: Fibrous nut & palm frond
  coconut: () => (
    <g filter="url(#cr-shadow)">
      {/* Brown nut */}
      <circle cx="22" cy="26" r="10" fill="url(#cr-earth)" stroke="#271003" strokeWidth="0.8" />
      {/* Three eyes */}
      <circle cx="18" cy="22" r="1.2" fill="#271003" />
      <circle cx="23" cy="20" r="1.2" fill="#271003" />
      <circle cx="21" cy="25" r="1.2" fill="#271003" />
      {/* Palm leaf arching */}
      <path d="M 22 26 C 27 18 34 12 42 10" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M 30 19 L 34 16 M 34 16 L 38 13 M 38 13 L 42 10" stroke="#16A34A" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  ),

  // 46. Arecanut: Betel nut fruit on stalk
  arecanut: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 6 L 24 18" stroke="#15803D" strokeWidth="2.4" strokeLinecap="round" />
      {/* Oval orange-red fruit */}
      <ellipse cx="24" cy="27" rx="9" ry="11" fill="#EA580C" stroke="#9A3412" strokeWidth="0.8" />
      <ellipse cx="21" cy="25" rx="3.5" ry="7" fill="#F97316" opacity="0.7" />
      {/* Green calyx cap */}
      <path d="M 18 18 C 22 20 26 20 30 18 L 24 16 Z" fill="#15803D" stroke="#065F46" strokeWidth="0.6" />
    </g>
  ),

  // 47. Cashewnut: Kidney nut & cashew apple
  cashewnut: () => (
    <g filter="url(#cr-shadow)">
      {/* Red-yellow cashew apple */}
      <path d="M 24 8 C 17 8 16 16 19 23 C 21 26 27 26 29 23 C 32 16 31 8 24 8 Z" fill="url(#cr-gold)" stroke="#EA580C" strokeWidth="0.8" />
      <ellipse cx="22" cy="16" rx="4" ry="5" fill="#EF4444" opacity="0.6" />
      {/* Kidney shaped nut below */}
      <path d="M 21 26 C 18 28 17 33 21 36 C 25 38 29 36 27 31 C 26 28 24 28 24 26 Z" fill="#94A3B8" stroke="#475569" strokeWidth="0.7" />
    </g>
  ),

  // 48. Banana: Yellow banana bunch
  banana: () => (
    <g filter="url(#cr-shadow)">
      {/* Crown stalk */}
      <rect x="22" y="8" width="4" height="6" rx="1" fill="#15803D" stroke="#065F46" strokeWidth="0.6" />
      {/* Banana 1 */}
      <path d="M 23 13 C 16 18 14 28 20 36 C 19 32 18 22 23 15 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="0.7" />
      {/* Banana 2 */}
      <path d="M 24 13 C 24 22 23 29 27 37 C 27 30 27 22 25 15 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="0.7" />
      {/* Banana 3 */}
      <path d="M 25 13 C 32 18 34 28 28 36 C 29 32 30 22 25 15 Z" fill="#EAB308" stroke="#CA8A04" strokeWidth="0.7" />
      <circle cx="20" cy="36" r="0.8" fill="#78350F" />
      <circle cx="27" cy="37" r="0.8" fill="#78350F" />
      <circle cx="28" cy="36" r="0.8" fill="#78350F" />
    </g>
  ),

  // 49. Guar Seed: Cluster bean pods
  guar_seed: () => (
    <g filter="url(#cr-shadow)">
      <path d="M 24 42 L 24 26" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" />
      {/* Pod 1 */}
      <path d="M 23 26 C 19 22 17 14 16 8 C 19 12 21 18 23 24 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.6" />
      {/* Pod 2 */}
      <path d="M 24 26 C 24 20 24 13 24 6 C 25 12 25 18 24 24 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.6" />
      {/* Pod 3 */}
      <path d="M 25 26 C 29 22 31 14 32 8 C 29 12 27 18 25 24 Z" fill="url(#cr-green)" stroke="#047857" strokeWidth="0.6" />
      {/* Leaf */}
      <path d="M 24 33 C 30 33 34 27 32 22 C 29 25 26 29 24 31 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.5" />
    </g>
  ),

  // Fallback / Unknown Crop: Vibrant green sprout with sun glow
  default: () => (
    <g filter="url(#cr-shadow)">
      <circle cx="24" cy="22" r="14" fill="#ECFDF5" opacity="0.7" />
      <path d="M 24 38 C 24 30 24 22 24 14" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M 23.5 25 C 16 24 13 18 16 14 C 20 16 23 20 23.5 23 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.7" />
      <path d="M 24.5 22 C 32 20 35 14 32 10 C 28 12 25 17 24.5 20 Z" fill="url(#cr-leaf)" stroke="#047857" strokeWidth="0.7" />
      <circle cx="24" cy="13" r="2.2" fill="url(#cr-gold)" />
      <ellipse cx="24" cy="38" rx="7" ry="2.2" fill="#065F46" opacity="0.3" />
    </g>
  )
};

/**
 * Main CropIcon Component
 * Renders the standardized, soft-3D agricultural illustration for any crop.
 */
export default function CropIcon({ crop, size = 28, className = "", style = {}, alt = "" }) {
  const normalizedKey = normalizeCropName(crop);
  const IconComponent = ICONS[normalizedKey] || ICONS.default;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`ag-crop-icon ${className}`}
      style={{ display: "inline-block", verticalAlign: "middle", flexShrink: 0, ...style }}
      aria-label={alt || crop || "Crop"}
      role="img"
    >
      <SvgDefs />
      <IconComponent />
    </svg>
  );
}

/**
 * Returns total count of unique crop illustrations implemented.
 */
export function getSupportedCropsCount() {
  return Object.keys(ICONS).length - 1; // Exclude 'default'
}
