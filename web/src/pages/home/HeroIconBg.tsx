import type { IconComponent, IconWeight } from 'reicon-react';
import {
  Anchor,
  Atom,
  Award,
  Bag,
  Battery,
  Bell,
  Bluetooth,
  Bolt,
  Book,
  Bookmark,
  Box,
  Brush,
  Bug,
  Cake,
  Calendar,
  Camera,
  Car,
  Card,
  Cat,
  Chart,
  Clapperboard,
  Clock,
  Cloud,
  Code,
  Coffee,
  Command,
  Compass,
  Confetti,
  Cookie,
  Cpu,
  Crown,
  Cup,
  Database,
  Document,
  Download,
  Drop,
  Eye,
  Feather,
  Fingerprint,
  Fire,
  Flag,
  Flash,
  Flask,
  Folder,
  Gallery,
  Gamepad,
  GhostSmile,
  Gift,
  Globe,
  Headphones,
  Heart,
  Home,
  Key,
  Lamp,
  Laptop,
  Layers,
  Leaf,
  Lightbulb,
  Link,
  LockKeyhole,
  Magnet,
  MapPoint,
  Medal,
  Message,
  Mic,
  Monitor,
  Moon,
  Music,
  Palette,
  Paperclip,
  Pen,
  Pin,
  Plane,
  Planet,
  Play,
  Puzzle,
  Radio,
  Rocket,
  Satellite,
  Search,
  Send,
  Settings,
  ShieldCheck,
  ShieldStar,
  Snowflake,
  Sparkles,
  Speaker,
  Star,
  Sticker,
  Sun,
  Tag,
  Target,
  Telescope,
  Ticket,
  Tree,
  Trophy,
  Tv,
  Ufo,
  Umbrella,
  Wallet,
} from 'reicon-react';

interface PlacedIcon {
  Icon: IconComponent;
  weight: IconWeight;
  color: string;
  x: number; // % from left
  y: number; // % from top
  scale: number;
  opacity: number;
  blur: number; // px
}

const PALETTE = [
  '#9B8AFB', // reicon violet
  '#F472B6', // rose
  '#38BDF8', // sky
  '#34D399', // emerald
  '#FBBF24', // amber
  '#FB923C', // coral
  '#818CF8', // indigo
  '#2DD4BF', // teal
  '#F87171', // crimson
  '#A3E635', // lime
];

const LEFT_ICONS: IconComponent[] = [
  Sparkles, Heart, Compass, Rocket, Camera, Bolt, Palette, ShieldCheck, Crown, Leaf,
  Music, Cloud, Code, Gift, Sun, Key, Trophy, Gamepad, Bookmark, Plane,
  Feather, Cpu, Bell, Drop, Headphones, Star, Layers, LockKeyhole, GhostSmile, Coffee,
  Planet, Magnet, Chart, Cup, Folder, MapPoint, Monitor, Pin, Send, Settings,
  Speaker, Tree, Wallet, Laptop, Bag, Battery, Bluetooth, Book, Bug, Car,
];

const RIGHT_ICONS: IconComponent[] = [
  Fire, Moon, Globe, Brush, Award, Mic, Database, Flag, Atom, Cat,
  Clock, Puzzle, Telescope, Tag, Box, Umbrella, Play, Gallery, Pen, Flash,
  Calendar, Anchor, Home, Fingerprint, Command, Confetti, Snowflake, Ufo, Ticket, Target,
  Lightbulb, Flask, Clapperboard, Document, Eye, Lamp, Link, Medal, Message, Paperclip,
  Radio, Search, Sticker, Tv, Card, Download, Cake, Cookie, Satellite, ShieldStar,
];

// 5 receding depth columns × 10 rows per side (calm, breathable perspective wings)
const DEPTHS = [0, 0.21, 0.43, 0.67, 0.92];
const OPACITIES = [0.78, 0.58, 0.4, 0.23, 0.1];
const BLURS = [0, 0, 0.3, 0.8, 1.3];
const ROWS = 10;

function buildWing(icons: IconComponent[], side: 'left' | 'right', seed: number): PlacedIcon[] {
  const placed: PlacedIcon[] = [];

  for (let col = 0; col < DEPTHS.length; col++) {
    const d = DEPTHS[col];
    const curve = Math.pow(d, 0.78);
    const xFromEdge = 2.4 + d * 21.6; // 2.4% outer edge → 22.3% inner edge
    const x = side === 'left' ? xFromEdge : 100 - xFromEdge;

    // Vertical span funnels inward from 3.5%..96.5% (tucked behind frosted header) to 28%..72%
    const topPct = 3.5 + curve * 24.5;
    const bottomPct = 96.5 - curve * 24.5;
    const scale = 1.22 - Math.pow(d, 0.88) * 0.7; // 1.22 → 0.57
    const opacity = OPACITIES[col];
    const blur = BLURS[col];

    for (let row = 0; row < ROWS; row++) {
      const idx = col * ROWS + row;
      const t = row / (ROWS - 1);
      const y = topPct + t * (bottomPct - topPct);
      const weight: IconWeight = (row + col + seed) % 2 === 0 ? 'Filled' : 'Outline';
      const color = PALETTE[(row * 3 + col * 2 + seed) % PALETTE.length];

      placed.push({
        Icon: icons[idx],
        weight,
        color,
        x,
        y,
        scale,
        opacity,
        blur,
      });
    }
  }

  return placed;
}

const DESKTOP_ICONS: PlacedIcon[] = [
  ...buildWing(LEFT_ICONS, 'left', 0),
  ...buildWing(RIGHT_ICONS, 'right', 1),
];

export default function HeroIconBg() {
  return (
    <div className="hero-icon-bg" aria-hidden="true">
      {DESKTOP_ICONS.map(({ Icon, weight, color, x, y, scale, opacity, blur }, i) => (
        <div
          key={i}
          className="hero-icon-node"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            color,
            opacity,
            filter: blur > 0 ? `blur(${blur}px)` : undefined,
            transform: `translate(-50%, -50%) scale(${scale.toFixed(3)})`,
          }}
        >
          <Icon size={22} weight={weight} />
        </div>
      ))}
    </div>
  );
}
