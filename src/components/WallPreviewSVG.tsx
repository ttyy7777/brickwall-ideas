import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { GeneratedWall, PlacedBrick, WallSlot } from '../types/lego';
import { getLDrawColor } from '../data/ldrawColors';
import { getPartMeta } from '../data/ldrawParts';
import { fmt, useI18n } from '../i18n';

interface WallPreviewSVGProps {
  wall: GeneratedWall;
  activeWall: WallSlot;
  wallWidths: Record<WallSlot, number>;
  showRelief: boolean;
  onToggleRelief: () => void;
  onSelectWall: (slot: WallSlot) => void;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

// Exact LEGO 20:24 (5:6) aspect ratio
const STUD_W = 32;
const PLATE_H = 12.8;
const BRICK_H = PLATE_H * 3; // 38.4px
const PAD_LEFT = 44;
const PAD_RIGHT = 32;
const PAD_TOP = 38;
const PAD_BOTTOM = 44;

function renderBaseTextureDetails(
  brick: PlacedBrick,
  x: number,
  y: number,
  w: number,
  h: number,
  edgeHex: string
) {
  const meta = getPartMeta(brick.partId);

  switch (meta.texture) {
    case 'window_frame': {
      // 60592.dat: crisp recessed LEGO modular window frame with dark interior depth
      return (
        <g pointerEvents="none">
          <rect
            x={x + 5.5}
            y={y + 5.5}
            width={w - 11}
            height={h - 11}
            rx={1.2}
            fill="#1E293B"
            fillOpacity={0.82}
            stroke={edgeHex}
            strokeWidth={1.2}
          />
          {/* Subtle inner mullion cross / frame depth */}
          <line x1={x + w * 0.5} y1={y + 6} x2={x + w * 0.5} y2={y + h - 6} stroke="#FFFFFF" strokeWidth={1.6} strokeOpacity={0.35} />
          <line x1={x + 6} y1={y + h * 0.5} x2={x + w - 6} y2={y + h * 0.5} stroke="#FFFFFF" strokeWidth={1.4} strokeOpacity={0.35} />
        </g>
      );
    }
    case 'window_glass': {
      // 60601.dat: glossy translucent glass pane nested inside 60592 window frame
      return (
        <g pointerEvents="none">
          <line x1={x + 11} y1={y + h - 13} x2={x + w - 13} y2={y + 11} stroke="#FFFFFF" strokeWidth={3.2} strokeLinecap="round" opacity={0.42} />
          <line x1={x + 13} y1={y + h - 22} x2={x + w - 22} y2={y + 13} stroke="#FFFFFF" strokeWidth={1.5} strokeLinecap="round" opacity={0.3} />
        </g>
      );
    }
    case 'arch': {
      // 3659.dat: true 1x4 curved brick arch silhouette opening downward
      const innerL = x + STUD_W * 0.72;
      const innerR = x + w - STUD_W * 0.72;
      const archMidX = x + w * 0.5;
      const archTopY = y + h * 0.34;
      const archPath = `M ${innerL} ${y + h - 0.5} C ${innerL} ${archTopY}, ${innerR} ${archTopY}, ${innerR} ${y + h - 0.5} Z`;
      const rimPath = `M ${innerL} ${y + h - 1} C ${innerL} ${archTopY}, ${innerR} ${archTopY}, ${innerR} ${y + h - 1}`;
      return (
        <g pointerEvents="none">
          {/* Dark recessed underside beneath the arch curve */}
          <path d={archPath} fill="#1E293B" fillOpacity={0.78} />
          {/* Sculpted inner arch highlight bevel */}
          <path d={rimPath} fill="none" stroke={edgeHex} strokeWidth={1.6} />
          <path
            d={`M ${innerL - 1.5} ${y + h - 2} C ${innerL - 1.5} ${archTopY - 2.5}, ${innerR + 1.5} ${archTopY - 2.5}, ${innerR + 1.5} ${y + h - 2}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.2}
            opacity={0.45}
          />
          {/* Subtle keystone highlight */}
          <line x1={archMidX - 6} y1={y + 2} x2={archMidX - 4} y2={archTopY + 1} stroke={edgeHex} strokeWidth={0.9} opacity={0.35} />
          <line x1={archMidX + 6} y1={y + 2} x2={archMidX + 4} y2={archTopY + 1} stroke={edgeHex} strokeWidth={0.9} opacity={0.35} />
        </g>
      );
    }
    case 'masonry': {
      // 98283.dat: authentic staggered masonry mortar lines
      const midY = y + h * 0.5;
      return (
        <g pointerEvents="none" opacity={0.48}>
          <line x1={x + 1.5} y1={midY} x2={x + w - 1.5} y2={midY} stroke={edgeHex} strokeWidth={1.3} />
          <line x1={x + w * 0.5} y1={y + 1} x2={x + w * 0.5} y2={midY} stroke={edgeHex} strokeWidth={1.3} />
          <line x1={x + w * 0.22} y1={midY} x2={x + w * 0.22} y2={y + h - 1} stroke={edgeHex} strokeWidth={1.3} />
          <line x1={x + w * 0.78} y1={midY} x2={x + w * 0.78} y2={y + h - 1} stroke={edgeHex} strokeWidth={1.3} />
          <line x1={x + 1.5} y1={midY + 1.2} x2={x + w - 1.5} y2={midY + 1.2} stroke="#FFFFFF" strokeWidth={0.7} opacity={0.4} />
        </g>
      );
    }
    case 'round_brick': {
      // 3062b.dat: cylindrical shading bands
      return (
        <g pointerEvents="none">
          <rect x={x + 2} y={y + 1.5} width={w * 0.28} height={h - 3} rx={2} fill="#FFFFFF" opacity={0.22} />
          <rect x={x + w * 0.72} y={y + 1.5} width={w * 0.22} height={h - 3} rx={2} fill="#000000" opacity={0.18} />
          <line x1={x + 3} y1={y + 3} x2={x + w - 3} y2={y + 3} stroke="#000000" strokeWidth={1} opacity={0.2} />
        </g>
      );
    }
    case 'fluted': {
      // 2877.dat: crisp vertical grille grooves
      const grooves = 6;
      return (
        <g pointerEvents="none" opacity={0.55}>
          {Array.from({ length: grooves }).map((_, i) => {
            const gx = x + ((i + 1) / (grooves + 1)) * w;
            return (
              <g key={i}>
                <line x1={gx} y1={y + 2} x2={gx} y2={y + h - 2} stroke={edgeHex} strokeWidth={1.6} />
                <line x1={gx + 1.2} y1={y + 2} x2={gx + 1.2} y2={y + h - 2} stroke="#FFFFFF" strokeWidth={0.7} opacity={0.35} />
              </g>
            );
          })}
        </g>
      );
    }
    case 'log': {
      // 30136.dat: twin vertical rounded wooden palisade logs
      return (
        <g pointerEvents="none">
          <line x1={x + w * 0.5} y1={y + 1} x2={x + w * 0.5} y2={y + h - 1} stroke={edgeHex} strokeWidth={2.2} opacity={0.6} />
          <rect x={x + w * 0.12} y={y + 2} width={w * 0.18} height={h - 4} rx={3} fill="#FFFFFF" opacity={0.2} />
          <rect x={x + w * 0.62} y={y + 2} width={w * 0.18} height={h - 4} rx={3} fill="#FFFFFF" opacity={0.2} />
          <rect x={x + w * 0.36} y={y + 2} width={w * 0.1} height={h - 4} rx={2} fill="#000000" opacity={0.14} />
          <rect x={x + w * 0.86} y={y + 2} width={w * 0.1} height={h - 4} rx={2} fill="#000000" opacity={0.14} />
        </g>
      );
    }
    case 'snot_single':
    case 'snot_double': {
      // 87087 / 11211: front-facing circular side studs
      const count = meta.texture === 'snot_double' ? 2 : 1;
      return (
        <g pointerEvents="none">
          {Array.from({ length: count }).map((_, i) => {
            const cx = x + (i + 0.5) * STUD_W;
            const cy = y + h * 0.5;
            return (
              <g key={i}>
                <circle cx={cx} cy={cy + 1} r={8.2} fill="#000000" opacity={0.18} />
                <circle cx={cx} cy={cy} r={8} fill="none" stroke={edgeHex} strokeWidth={1.6} opacity={0.7} />
                <circle cx={cx} cy={cy} r={6.4} fill="#FFFFFF" opacity={0.16} />
                <circle cx={cx - 1.5} cy={cy - 1.5} r={2} fill="#FFFFFF" opacity={0.3} />
              </g>
            );
          })}
        </g>
      );
    }
    case 'snot_headlight': {
      // 4070.dat: distinctive recessed headlight alcove + inset side stud
      const cx = x + w * 0.5;
      const cy = y + h * 0.5;
      return (
        <g pointerEvents="none">
          <rect
            x={x + 3}
            y={y + 3.5}
            width={w - 6}
            height={h - 7}
            rx={2}
            fill="#000000"
            opacity={0.26}
          />
          <rect
            x={x + 3}
            y={y + 3.5}
            width={w - 6}
            height={h - 7}
            rx={2}
            fill="none"
            stroke={edgeHex}
            strokeWidth={1}
            opacity={0.7}
          />
          <circle cx={cx} cy={cy} r={6.8} fill="#FFFFFF" opacity={0.14} stroke={edgeHex} strokeWidth={1.3} />
        </g>
      );
    }
    default:
      return null;
  }
}

function renderReliefPiece(
  brick: PlacedBrick,
  x: number,
  y: number,
  w: number,
  h: number,
  isHovered: boolean,
  onEnter: () => void,
  onLeave: () => void
) {
  const color = getLDrawColor(brick.colorCode);
  const meta = getPartMeta(brick.partId);
  const depth = brick.reliefDepth ?? 1;
  const isRecessed = brick.ldraw.z === -14;
  const inset = isRecessed ? 2.8 : depth === 1 ? 1.8 : depth === 2 ? 2.2 : 2.6;
  // Subtle 2.5D sculptural step offset so stacked Mayan stone layers visibly step outward
  const parallax = (depth - 1) * -1.8;
  const rx = x + inset + parallax;
  const ry = y + inset + 2 + parallax;
  const rw = w - inset * 2;
  const rh = h - inset * 2 - 4;
  const cx = rx + rw * 0.5;
  const cy = ry + rh * 0.5;
  const filterUrl = isRecessed
    ? 'url(#reliefShadowSoft)'
    : depth === 3
      ? 'url(#reliefShadowMulti3)'
      : depth === 2
        ? 'url(#reliefShadowMulti2)'
        : 'url(#reliefShadowDeep)';
  const strokeColor = isHovered ? '#FFCF00' : color.edgeHex;
  const strokeW = isHovered ? 2.6 : depth >= 2 ? 1.35 : 1.1;
  const isStuddedReliefPlate =
    brick.partId === '3024.dat' ||
    brick.partId === '3023.dat' ||
    brick.partId === '3623.dat' ||
    brick.partId === '3710.dat';

  // Transparent glow accent
  const transShine = color.isTransparent ? (
    <g pointerEvents="none">
      <circle cx={cx - 2.5} cy={cy - 2.5} r={Math.min(rw, rh) * 0.22} fill="#FFFFFF" opacity={0.65} />
      <circle cx={cx} cy={cy} r={Math.min(rw, rh) * 0.48} fill={color.hex} opacity={0.28} />
    </g>
  ) : null;

  return (
    <g
      key={brick.uid}
      filter={filterUrl}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="cursor-pointer transition-opacity"
      opacity={color.isTransparent ? color.opacity ?? 0.82 : 1}
    >
      {meta.texture === 'round_tile' || meta.texture === 'round_plate' ? (
        <g>
          <circle
            cx={cx}
            cy={cy}
            r={Math.min(rw, rh) * 0.44}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          {meta.texture === 'round_plate' ? (
            <circle
              cx={cx}
              cy={cy}
              r={Math.min(rw, rh) * 0.24}
              fill={color.hex}
              stroke={color.edgeHex}
              strokeWidth={1.1}
            />
          ) : (
            <path
              d={`M ${cx - 6} ${cy - 4} A 7 7 0 0 1 ${cx + 5} ${cy - 5}`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.55}
            />
          )}
          {transShine}
        </g>
      ) : meta.texture === 'flower_plate' ? (
        // 24866.dat: 5-petal LEGO flower plate (castle moss)
        <g>
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const px = cx + Math.cos(rad) * 6.5;
            const py = cy + Math.sin(rad) * 6.5;
            return (
              <circle
                key={deg}
                cx={px}
                cy={py}
                r={5.2}
                fill={color.hex}
                stroke={strokeColor}
                strokeWidth={isHovered ? 1.8 : 0.9}
              />
            );
          })}
          <circle
            cx={cx}
            cy={cy}
            r={5.5}
            fill={color.hex}
            stroke={color.edgeHex}
            strokeWidth={1}
          />
          <circle cx={cx - 1.2} cy={cy - 1.2} r={1.8} fill="#FFFFFF" opacity={0.35} />
        </g>
      ) : meta.texture === 'ingot' ? (
        // 99563.dat: sloped trapezoidal ingot walls
        <g>
          <rect
            x={rx}
            y={ry}
            width={rw}
            height={rh}
            rx={2}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <polygon
            points={`${rx + 5},${ry + 4} ${rx + rw - 5},${ry + 4} ${rx + rw - 1},${ry + 1} ${rx + 1},${ry + 1}`}
            fill="#FFFFFF"
            opacity={0.36}
          />
          <polygon
            points={`${rx + 5},${ry + rh - 4} ${rx + rw - 5},${ry + rh - 4} ${rx + rw - 1},${ry + rh - 1} ${rx + 1},${ry + rh - 1}`}
            fill="#000000"
            opacity={0.22}
          />
          <rect
            x={rx + 5}
            y={ry + 4.5}
            width={rw - 10}
            height={rh - 9}
            rx={1}
            fill="#FFFFFF"
            opacity={0.14}
            stroke={color.edgeHex}
            strokeWidth={0.7}
            strokeOpacity={0.5}
          />
        </g>
      ) : meta.texture === 'grille' ? (
        // 2412b.dat: 1x2 ventilation / wooden lattice grille
        <g>
          <rect
            x={rx}
            y={ry}
            width={rw}
            height={rh}
            rx={1.8}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          {[0, 1, 2, 3].map((slot) => {
            const sy = ry + 3.5 + slot * ((rh - 7) / 4);
            return (
              <rect
                key={slot}
                x={rx + 4}
                y={sy}
                width={rw - 8}
                height={3}
                rx={1}
                fill="#0F172A"
                opacity={0.52}
              />
            );
          })}
          <line x1={rx + 1.5} y1={ry + 1.2} x2={rx + rw - 1.5} y2={ry + 1.2} stroke="#FFFFFF" strokeWidth={1.1} opacity={0.35} />
        </g>
      ) : meta.texture === 'jumper' ? (
        // 15573.dat: 1x2 jumper plate with 1 centered stud
        <g>
          <rect
            x={rx}
            y={ry}
            width={rw}
            height={rh}
            rx={2}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <line x1={rx + 2} y1={ry + 1.4} x2={rx + rw - 2} y2={ry + 1.4} stroke="#FFFFFF" strokeWidth={1.2} opacity={0.35} />
          <circle cx={cx} cy={cy + 1} r={7.2} fill="#000000" opacity={0.16} />
          <circle cx={cx} cy={cy} r={6.8} fill={color.hex} stroke={color.edgeHex} strokeWidth={1.2} />
          <circle cx={cx - 1.5} cy={cy - 1.5} r={2} fill="#FFFFFF" opacity={0.32} />
        </g>
      ) : meta.texture === 'slope' ? (
        // 54200.dat: 1x1 cheese slope bevel
        <g>
          <rect
            x={rx}
            y={ry}
            width={rw}
            height={rh}
            rx={1.5}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <polygon
            points={`${rx + 1},${ry + 1} ${rx + rw - 1},${ry + 1} ${rx + rw - 1},${ry + rh * 0.55} ${rx + 1},${ry + rh * 0.2}`}
            fill="#FFFFFF"
            opacity={0.34}
          />
          <polygon
            points={`${rx + 1},${ry + rh * 0.58} ${rx + rw - 1},${ry + rh * 0.8} ${rx + rw - 1},${ry + rh - 1} ${rx + 1},${ry + rh - 1}`}
            fill="#000000"
            opacity={0.22}
          />
        </g>
      ) : meta.texture === 'curved_slope' ? (
        // 11477.dat: smooth convex curved sill / cornice molding
        <g>
          <rect
            x={rx}
            y={ry}
            width={rw}
            height={rh}
            rx={6}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <rect
            x={rx + 3}
            y={ry + 3}
            width={rw - 6}
            height={rh * 0.34}
            rx={4}
            fill="#FFFFFF"
            opacity={0.36}
          />
          <rect
            x={rx + 3}
            y={ry + rh * 0.68}
            width={rw - 6}
            height={rh * 0.24}
            rx={3}
            fill="#000000"
            opacity={0.22}
          />
        </g>
      ) : meta.texture === 'inverted_corbel' ? (
        // 24201.dat: scalloped inverted architectural corbel bracket
        <g>
          <path
            d={`M ${rx} ${ry + 1} L ${rx + rw} ${ry + 1} L ${rx + rw} ${ry + rh * 0.45} Q ${rx + rw - 6} ${ry + rh}, ${rx + rw - 12} ${ry + rh} L ${rx + 12} ${ry + rh} Q ${rx + 6} ${ry + rh}, ${rx} ${ry + rh * 0.45} Z`}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <line x1={rx + 3} y1={ry + 2.5} x2={rx + rw - 3} y2={ry + 2.5} stroke="#FFFFFF" strokeWidth={1.6} opacity={0.42} />
          <path
            d={`M ${rx + 6} ${ry + rh * 0.62} L ${rx + rw - 6} ${ry + rh * 0.62}`}
            stroke="#000000"
            strokeWidth={1.8}
            opacity={0.2}
          />
        </g>
      ) : meta.texture === 'awning_slope' ? (
        // 85984.dat: protruding angled boutique fabric shop awning
        <g>
          <polygon
            points={`${rx + 2},${ry} ${rx + rw - 2},${ry} ${rx + rw + 2},${ry + rh + 2} ${rx - 2},${ry + rh + 2}`}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          {/* Subtle boutique fabric awning stripes & lower overhang lip */}
          {[0.25, 0.5, 0.75].map((t) => (
            <line
              key={t}
              x1={rx + rw * t}
              y1={ry + 1.5}
              x2={rx + rw * t}
              y2={ry + rh + 0.5}
              stroke="#FFFFFF"
              strokeWidth={1.6}
              opacity={0.22}
            />
          ))}
          <rect
            x={rx - 1.5}
            y={ry + rh - 3}
            width={rw + 3}
            height={5}
            rx={1}
            fill="#000000"
            opacity={0.26}
          />
        </g>
      ) : meta.texture === 'half_circle_tile' ? (
        // 24246.dat: arched D-shape pediment medallion / scalloped corbel
        <g>
          <path
            d={`M ${rx + 1} ${ry + rh - 1} L ${rx + 1} ${cy} A ${rw * 0.46} ${rh * 0.48} 0 0 1 ${rx + rw - 1} ${cy} L ${rx + rw - 1} ${ry + rh - 1} Z`}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <path
            d={`M ${rx + 4} ${cy} A ${rw * 0.34} ${rh * 0.36} 0 0 1 ${rx + rw - 4} ${cy}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.6}
            opacity={0.46}
          />
        </g>
      ) : meta.texture === 'rounded_plate' ? (
        // 35480.dat: rounded capsule window sill plate with twin hollow open studs
        <g>
          <rect
            x={rx}
            y={ry + 1}
            width={rw}
            height={rh - 2}
            rx={(rh - 2) * 0.46}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <line x1={rx + 9} y1={ry + 2.8} x2={rx + rw - 9} y2={ry + 2.8} stroke="#FFFFFF" strokeWidth={1.4} opacity={0.44} />
          {[0.28, 0.72].map((pos) => (
            <g key={pos}>
              <circle cx={rx + rw * pos} cy={cy} r={6.2} fill={color.hex} stroke={color.edgeHex} strokeWidth={1.2} />
              <circle cx={rx + rw * pos} cy={cy} r={2.8} fill="#1E293B" fillOpacity={0.28} />
            </g>
          ))}
        </g>
      ) : meta.texture === 'open_round_stud' ? (
        // 85861.dat: Parisian arch scroll eyelet (round open stud)
        <g>
          <circle
            cx={cx}
            cy={cy}
            r={Math.min(rw, rh) * 0.44}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <circle cx={cx} cy={cy} r={Math.min(rw, rh) * 0.22} fill="#1E293B" fillOpacity={0.48} stroke={color.edgeHex} strokeWidth={0.9} />
          <path
            d={`M ${cx - 6} ${cy - 4} A 7 7 0 0 1 ${cx + 5} ${cy - 5}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.5}
            strokeLinecap="round"
            opacity={0.5}
          />
        </g>
      ) : meta.texture === 'inverted_slope' ? (
        // 3665.dat: heavy cantilevered 45° Detective-Office cornice dentil slope
        <g>
          <polygon
            points={`${rx},${ry} ${rx + rw},${ry} ${rx + rw - 3},${ry + rh} ${rx + 3},${ry + rh}`}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <rect x={rx + 1} y={ry + 1} width={rw - 2} height={rh * 0.36} fill="#FFFFFF" opacity={0.28} />
          <polygon
            points={`${rx + 2},${ry + rh * 0.55} ${rx + rw - 2},${ry + rh * 0.55} ${rx + rw - 3},${ry + rh} ${rx + 3},${ry + rh}`}
            fill="#000000"
            opacity={0.28}
          />
        </g>
      ) : isStuddedReliefPlate ? (
        // Stackable studded plate in relief layer (e.g. Mayan multi-layer stone base)
        <g>
          <rect
            x={rx}
            y={ry}
            width={rw}
            height={rh}
            rx={1.8}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <line x1={rx + 2} y1={ry + 1.4} x2={rx + rw - 2} y2={ry + 1.4} stroke="#FFFFFF" strokeWidth={1.3} opacity={0.38} />
          <line x1={rx + 2} y1={ry + rh - 1.4} x2={rx + rw - 2} y2={ry + rh - 1.4} stroke="#000000" strokeWidth={1.2} opacity={0.24} />
          {Array.from({ length: brick.widthStuds }).map((_, idx) => {
            const scx = rx + ((idx + 0.5) / brick.widthStuds) * rw;
            return (
              <g key={idx}>
                <circle cx={scx} cy={cy + 0.9} r={6.8} fill="#000000" opacity={0.18} />
                <circle cx={scx} cy={cy} r={6.4} fill={color.hex} stroke={color.edgeHex} strokeWidth={1.15} />
                <circle cx={scx - 1.4} cy={cy - 1.4} r={1.8} fill="#FFFFFF" opacity={0.34} />
              </g>
            );
          })}
        </g>
      ) : (
        // 3070b / 3069b / 2431 smooth tiles
        <g>
          <rect
            x={rx}
            y={ry}
            width={rw}
            height={rh}
            rx={2}
            fill={color.hex}
            stroke={strokeColor}
            strokeWidth={strokeW}
          />
          <line x1={rx + 2} y1={ry + 1.5} x2={rx + rw - 2} y2={ry + 1.5} stroke="#FFFFFF" strokeWidth={1.3} opacity={0.42} />
          <line x1={rx + 2} y1={ry + rh - 1.5} x2={rx + rw - 2} y2={ry + rh - 1.5} stroke="#000000" strokeWidth={1.2} opacity={0.2} />
          <path
            d={`M ${rx + 4} ${ry + rh - 4} L ${rx + Math.min(rw * 0.45, 22)} ${ry + 4}`}
            stroke="#FFFFFF"
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.14}
          />
        </g>
      )}
    </g>
  );
}

export function WallPreviewSVG({
  wall,
  activeWall,
  wallWidths,
  showRelief,
  onToggleRelief,
  onSelectWall,
  svgRef,
}: WallPreviewSVGProps) {
  const { lang, t } = useI18n();
  const [hoveredBrick, setHoveredBrick] = useState<PlacedBrick | null>(null);

  const { width: W, height: H } = wall.config;
  const totalPlates = H * 3;
  const wallPixelW = W * STUD_W;
  const wallPixelH = totalPlates * PLATE_H;
  const vbW = PAD_LEFT + wallPixelW + PAD_RIGHT;
  const vbH = PAD_TOP + wallPixelH + PAD_BOTTOM;

  const baseBricks = wall.bricks.filter((b) => b.layer === 'base');
  // Sort relief back-to-front so stacked outer layers (z=-26, -34) render over inner studded plates (z=-18)
  const reliefBricks = wall.bricks
    .filter((b) => b.layer === 'relief')
    .sort((a, b) => b.ldraw.z - a.ldraw.z);

  const plateToY = (plateTop: number) => PAD_TOP + (totalPlates - plateTop) * PLATE_H;

  // Determine top row base brick color for each stud column so top studs match!
  const topStudColors: number[] = Array(W).fill(wall.config.primaryColor);
  for (const b of baseBricks) {
    if (b.plateBottom + b.heightPlates === totalPlates) {
      for (let c = b.col; c < b.col + b.widthStuds; c++) {
        topStudColors[c] = b.colorCode;
      }
    }
  }

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Top Canvas Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-extrabold text-[#1E293B]">
            {t.preview.canvasTitle}
          </h2>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              showRelief
                ? 'bg-[#FFCF00]/30 text-amber-900'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {showRelief ? t.preview.reliefVisibleBadge : t.preview.reliefHiddenBadge}
          </span>
          <span
            data-testid="validation-badge"
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              wall.validation.valid
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {wall.validation.valid ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <XCircle className="h-3.5 w-3.5" />
            )}
            {wall.validation.valid
              ? t.preview.validationPassed
              : t.preview.validationFailed}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleRelief}
          data-testid="toggle-relief-btn"
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
            showRelief
              ? 'border-[#006CB7]/30 bg-blue-50/70 text-[#006CB7] hover:bg-blue-100/70'
              : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          {showRelief ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              <span>{t.preview.hideRelief}</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              <span>{t.preview.showRelief}</span>
            </>
          )}
        </button>
      </div>

      {/* Quick Wall A / B / C / D Strip with Per-Wall Dimensions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-slate-500">{t.preview.wallQuickBatch}</span>
          {(['A', 'B', 'C', 'D'] as const).map((slot) => {
            const active = activeWall === slot;
            return (
              <button
                key={slot}
                type="button"
                data-testid={`wall-tab-${slot}`}
                onClick={() => onSelectWall(slot)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#FFCF00] text-[#1E293B] shadow-2xs ring-1 ring-amber-400'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>
                  {t.app.wallSlotPrefix} {slot} ({t.controls.wallSides[slot]})
                </span>
                <span className="font-mono text-[10px] opacity-75">
                  {wallWidths[slot]}×{H}
                </span>
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-medium text-slate-400">
          {t.preview.studsFrontHint}
        </span>
      </div>

      {/* Main 2.5D Vector SVG Canvas */}
      <div className="stud-canvas-bg relative flex min-h-[380px] flex-1 items-center justify-center overflow-auto p-4 sm:p-6">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${vbW} ${vbH}`}
          className="max-h-[600px] w-full max-w-[920px] select-none drop-shadow-sm"
          role="img"
          aria-label="2.5D LEGO Wall Preview"
        >
          <defs>
            {/* 2.5D cast drop shadows for single and multi-layer SNOT surface relief pieces */}
            <filter id="reliefShadowDeep" x="-20%" y="-20%" width="150%" height="150%">
              <feDropShadow dx="2.4" dy="3.4" stdDeviation="2.1" floodColor="#0F172A" floodOpacity="0.42" />
            </filter>
            <filter id="reliefShadowMulti2" x="-25%" y="-25%" width="160%" height="160%">
              <feDropShadow dx="3.8" dy="5.0" stdDeviation="2.8" floodColor="#0F172A" floodOpacity="0.48" />
            </filter>
            <filter id="reliefShadowMulti3" x="-30%" y="-30%" width="175%" height="175%">
              <feDropShadow dx="5.2" dy="6.8" stdDeviation="3.4" floodColor="#0F172A" floodOpacity="0.54" />
            </filter>
            <filter id="reliefShadowSoft" x="-15%" y="-15%" width="140%" height="140%">
              <feDropShadow dx="1.2" dy="1.8" stdDeviation="1.1" floodColor="#0F172A" floodOpacity="0.32" />
            </filter>
            {/* Void blueprint hatch pattern */}
            <pattern id="voidGridPattern" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill="#F1F5F9" />
              <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#CBD5E1" strokeWidth="0.9" />
            </pattern>
            {/* Floor shadow */}
            <linearGradient id="floorShadow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Flush Edge Guide Lines */}
          <g opacity={0.55}>
            <line
              x1={PAD_LEFT}
              y1={PAD_TOP - 14}
              x2={PAD_LEFT}
              y2={PAD_TOP + wallPixelH + 14}
              stroke="#006CB7"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <line
              x1={PAD_LEFT + wallPixelW}
              y1={PAD_TOP - 14}
              x2={PAD_LEFT + wallPixelW}
              y2={PAD_TOP + wallPixelH + 14}
              stroke="#006CB7"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <text
              x={PAD_LEFT + wallPixelW / 2}
              y={16}
              textAnchor="middle"
              fontSize={10}
              fontWeight={700}
              fill="#64748B"
            >
              {t.preview.topStudsTag}
            </text>
          </g>

          {/* Ground Contact Shadow */}
          <rect
            x={PAD_LEFT - 6}
            y={PAD_TOP + wallPixelH}
            width={wallPixelW + 12}
            height={10}
            rx={5}
            fill="url(#floorShadow)"
          />

          {/* Top Ceiling-Ready Studs Row */}
          <g>
            {topStudColors.map((colorCode, c) => {
              const colInfo = getLDrawColor(colorCode);
              const sx = PAD_LEFT + c * STUD_W + STUD_W * 0.22;
              const sw = STUD_W * 0.56;
              return (
                <g key={`stud-${c}`}>
                  <rect
                    x={sx}
                    y={PAD_TOP - 6.5}
                    width={sw}
                    height={7.5}
                    rx={1.8}
                    fill={colInfo.hex}
                    stroke={colInfo.edgeHex}
                    strokeWidth={1}
                  />
                  <line
                    x1={sx + 2}
                    y1={PAD_TOP - 5}
                    x2={sx + sw - 2}
                    y2={PAD_TOP - 5}
                    stroke="#FFFFFF"
                    strokeWidth={1.2}
                    opacity={0.45}
                  />
                </g>
              );
            })}
          </g>

          {/* Opening VOID Cutout Backdrop */}
          {wall.openings.map((op) => {
            const ox = PAD_LEFT + op.colStart * STUD_W;
            const oy = plateToY(op.brickEnd * 3);
            const ow = op.widthStuds * STUD_W;
            const oh = op.heightBricks * BRICK_H;
            const label =
              op.kind === 'door'
                ? fmt(t.preview.doorVoidLabel, { w: op.widthStuds, h: op.heightBricks })
                : fmt(t.preview.windowVoidLabel, { w: op.widthStuds, h: op.heightBricks });

            return (
              <g key={op.id} data-testid={`void-${op.id}`}>
                <rect
                  x={ox}
                  y={oy}
                  width={ow}
                  height={oh}
                  fill="url(#voidGridPattern)"
                  stroke="#94A3B8"
                  strokeWidth={1.5}
                  strokeDasharray="5 3"
                />
                {/* Inner depth shadow around hollow frame */}
                <rect
                  x={ox + 1}
                  y={oy + 1}
                  width={ow - 2}
                  height={6}
                  fill="#0F172A"
                  opacity={0.08}
                />
                <rect
                  x={ox + ow / 2 - Math.min(ow * 0.46, 56)}
                  y={oy + oh / 2 - 12}
                  width={Math.min(ow * 0.92, 112)}
                  height={24}
                  rx={6}
                  fill="#FFFFFF"
                  fillOpacity={0.92}
                  stroke="#CBD5E1"
                  strokeWidth={1}
                />
                <text
                  x={ox + ow / 2}
                  y={oy + oh / 2 + 3.5}
                  textAnchor="middle"
                  fontSize={ow < 80 ? 8.5 : 10}
                  fontWeight={700}
                  fill="#475569"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Layer 1: Base Skeleton Bricks & Plates */}
          <g>
            {baseBricks.map((brick) => {
              const color = getLDrawColor(brick.colorCode);
              const bx = PAD_LEFT + brick.col * STUD_W;
              const by = plateToY(brick.plateBottom + brick.heightPlates);
              const bw = brick.widthStuds * STUD_W;
              const bh = brick.heightPlates * PLATE_H;
              const isHovered = hoveredBrick?.uid === brick.uid;
              const insetGlass = brick.isGlassInsert ? 6.2 : 0.5;

              return (
                <g
                  key={brick.uid}
                  onMouseEnter={() => setHoveredBrick(brick)}
                  onMouseLeave={() => setHoveredBrick(null)}
                  className="cursor-pointer"
                  opacity={color.isTransparent ? color.opacity ?? 0.78 : 1}
                >
                  <rect
                    x={bx + insetGlass}
                    y={by + insetGlass}
                    width={bw - insetGlass * 2}
                    height={bh - insetGlass * 2}
                    rx={brick.isGlassInsert ? 1 : 1.5}
                    fill={color.hex}
                    stroke={isHovered ? '#FFCF00' : color.edgeHex}
                    strokeWidth={isHovered ? 2.5 : 1.05}
                  />
                  {/* Top bevel highlight */}
                  {!brick.isGlassInsert && (
                    <line
                      x1={bx + 2}
                      y1={by + 1.6}
                      x2={bx + bw - 2}
                      y2={by + 1.6}
                      stroke="#FFFFFF"
                      strokeWidth={1.3}
                      opacity={0.34}
                      pointerEvents="none"
                    />
                  )}
                  {/* Bottom contact seam shadow */}
                  {!brick.isGlassInsert && (
                    <line
                      x1={bx + 2}
                      y1={by + bh - 1.5}
                      x2={bx + bw - 2}
                      y2={by + bh - 1.5}
                      stroke="#000000"
                      strokeWidth={1.2}
                      opacity={0.18}
                      pointerEvents="none"
                    />
                  )}
                  {/* Stained-glass sheen for translucent base bricks */}
                  {color.isTransparent && !brick.isGlassInsert && (
                    <rect
                      x={bx + 4}
                      y={by + 4}
                      width={bw - 8}
                      height={bh - 8}
                      rx={1.5}
                      fill="#FFFFFF"
                      opacity={0.22}
                      pointerEvents="none"
                    />
                  )}
                  {/* Authentic surface texture details */}
                  {renderBaseTextureDetails(brick, bx, by, bw, bh, color.edgeHex)}
                </g>
              );
            })}
          </g>

          {/* Layer 2: 2.5D Surface Relief Elements (Toggleable) */}
          {showRelief && (
            <g data-testid="relief-layer">
              {reliefBricks.map((brick) => {
                const bx = PAD_LEFT + brick.col * STUD_W;
                const by = plateToY(brick.plateBottom + brick.heightPlates);
                const bw = brick.widthStuds * STUD_W;
                const bh = brick.heightPlates * PLATE_H;
                const isHovered = hoveredBrick?.uid === brick.uid;
                return renderReliefPiece(
                  brick,
                  bx,
                  by,
                  bw,
                  bh,
                  isHovered,
                  () => setHoveredBrick(brick),
                  () => setHoveredBrick(null)
                );
              })}
            </g>
          )}

          {/* Left Brick Height Ruler */}
          <g fill="#64748B" fontSize={9.5} fontWeight={600} fontFamily="monospace">
            {Array.from({ length: H }).map((_, r) => {
              const ry = plateToY((r + 1) * 3) + BRICK_H * 0.5 + 3;
              return (
                <text key={`row-${r}`} x={PAD_LEFT - 10} y={ry} textAnchor="end">
                  {r + 1}B
                </text>
              );
            })}
          </g>

          {/* Bottom Stud Column Ruler */}
          <g fill="#64748B" fontSize={9.5} fontWeight={600} fontFamily="monospace">
            {Array.from({ length: W }).map((_, c) => {
              const cx = PAD_LEFT + (c + 0.5) * STUD_W;
              return (
                <text key={`col-${c}`} x={cx} y={PAD_TOP + wallPixelH + 22} textAnchor="middle">
                  {c + 1}
                </text>
              );
            })}
            <text x={PAD_LEFT} y={PAD_TOP + wallPixelH + 36} textAnchor="start" fontSize={9} fill="#006CB7">
              {t.preview.leftEdgeTag}
            </text>
            <text x={PAD_LEFT + wallPixelW} y={PAD_TOP + wallPixelH + 36} textAnchor="end" fontSize={9} fill="#006CB7">
              {fmt(t.preview.rightEdgeTag, { w: W })}
            </text>
          </g>
        </svg>
      </div>

      {/* Live Hover Inspection Bar */}
      <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
        {hoveredBrick ? (
          (() => {
            const meta = getPartMeta(hoveredBrick.partId);
            const color = getLDrawColor(hoveredBrick.colorCode);
            return (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="h-4 w-4 rounded-sm border border-black/15 shadow-2xs"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="font-extrabold text-[#1E293B]">
                    {lang === 'zh' ? meta.nameZh : meta.nameEn}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#006CB7] ring-1 ring-slate-200">
                    {hoveredBrick.partId}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                    {lang === 'zh' ? color.nameZh : color.nameEn} (#{color.code})
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      hoveredBrick.layer === 'relief'
                        ? 'bg-[#FFCF00]/40 text-amber-950'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {hoveredBrick.layer === 'relief'
                      ? t.preview.layerRelief
                      : t.preview.layerBase}
                  </span>
                  {hoveredBrick.isLintel && (
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                      {t.preview.lintelBadge}
                    </span>
                  )}
                  {meta.isSnot && (
                    <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">
                      {t.preview.snotBadge}
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px] text-slate-500">
                  {t.preview.ldrawCoordLabel}: ({hoveredBrick.ldraw.x},{' '}
                  {hoveredBrick.ldraw.y}, {hoveredBrick.ldraw.z})
                </span>
              </div>
            );
          })()
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Info className="h-3.5 w-3.5 text-[#006CB7]" />
            <span>{t.preview.hoverPrompt}</span>
          </div>
        )}
      </div>

      {/* Bottom Summary Metrics Bar */}
      <div className="grid grid-cols-2 divide-x divide-slate-100 border-t border-slate-100 sm:grid-cols-4">
        {[
          { label: t.preview.statTotalParts, value: wall.stats.totalParts, accent: 'text-[#006CB7]' },
          { label: t.preview.statBaseParts, value: wall.stats.baseParts, accent: 'text-[#1E293B]' },
          { label: t.preview.statReliefParts, value: wall.stats.reliefParts, accent: 'text-amber-700' },
          { label: t.preview.statUniqueLots, value: wall.stats.uniqueLots, accent: 'text-emerald-700' },
        ].map((item) => (
          <div key={item.label} className="px-4 py-2.5 text-center">
            <div className={`font-mono text-lg font-extrabold ${item.accent}`}>
              {item.value}
            </div>
            <div className="text-[11px] font-semibold text-slate-500">{item.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
