import ClockPanel from '@/components/ui/ClockPanel';
import PaddyDetails from '@/components/village/Paddy';
import Mist from '@/components/village/Mist';
import Ducks from '@/components/village/Ducks';
import Sun from '@/components/village/Sun';
import WeatherPanel from '@/components/village/WeatherPanel';
import SettingsPanel from '@/components/ui/SettingsPanel';
import NightSky from '@/components/village/NightSky';
import NightShade from '@/components/village/NightShade';
import HouseLights from '@/components/village/HouseLights';
import StickyNotes from '@/components/ui/StickyNotes';
import MiniCalendar from '@/components/ui/MiniCalendar';
import { FlyingBirds, HouseSmoke, Dew } from '@/components/village/Life';
import { RoadLife, StallGlow } from '@/components/village/Daily';
import PrayerPanel from '@/components/village/PrayerPanel';
import TimerWidget from '@/components/ui/TimerWidget';
import WeatherSky, {
  WeatherRain,
  PondRipples,
} from '@/components/village/WeatherFX';
import {
  CoconutPalm,
  BetelNutPalm,
  BambooGrove,
} from '@/components/village/Vegetation';
function Bird({ className = '' }) {
  return (
    <svg className={`bird ${className}`} viewBox="0 0 48 20" aria-hidden="true">
      <path
        d="M2 15 Q12 1 23 12 Q34 1 46 15"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function House({ className = '' }) {
  return (
    <div className={`house ${className}`} aria-hidden="true">
      <div className="house-roof" />
      <div className="house-body">
        <span className="house-door" />
        <span className="house-window" />
      </div>
    </div>
  );
}

function Tree({ className = '' }) {
  return (
    <div className={`village-tree ${className}`} aria-hidden="true">
      <div className="tree-trunk" />
      <i className="tree-crown crown-one" />
      <i className="tree-crown crown-two" />
      <i className="tree-crown crown-three" />
    </div>
  );
}

export default function VillageScene() {
  return (
    <section
      className="village-scene"
      aria-label="Illustrated rural Bangladesh landscape"
    >
      {/* Sky */}
      <div className="sky-layer">
        <NightSky />
        <Sun />
        <div className="cloud cloud-one" />
        <div className="cloud cloud-two" />
        <FlyingBirds />
        <WeatherSky />
      </div>

      {/* Distant Village (tree line only; old CSS palms replaced by far vegetation below) */}
      <div className="far-distance">
        <div className="distant-tree-line" />
      </div>

      {/* Paddy Fields */}
            <div className="field-layer">
        <div className="field-back" />
        <div className="field-front" />
        <PaddyDetails />
        <div className="field-lines" />
      </div>

      {/* Vegetation: FAR layer (horizon) */}
      <div className="veg-layer veg-far">
        <CoconutPalm style={{ left: '7%', height: '13svh' }} />
        <BetelNutPalm style={{ left: '19%', height: '12svh', animationDelay: '-2s' }} />
        <CoconutPalm style={{ left: '38%', height: '14svh', animationDelay: '-4s' }} />
        <BambooGrove style={{ left: '44%', height: '10svh' }} />
        <BetelNutPalm style={{ left: '59%', height: '12svh', animationDelay: '-5s' }} />
        <CoconutPalm style={{ left: '76%', height: '12svh', animationDelay: '-1s' }} />
        <BambooGrove className="veg-hide-sm" style={{ left: '90%', height: '10svh' }} />
      </div>

      {/* Trees and Village Houses */}
      <div className="house-layer">
        <Tree className="tree-one" />
        <Tree className="tree-two" />
        <Tree className="tree-three" />

        <House className="house-one" />
        <House className="house-two" />
        <House className="house-three" />
        <House className="house-four" />
        <House className="house-five" />
      </div>
      <HouseSmoke />
      {/* Pond */}
      <div className="pond-layer">
        <div className="pond-shine" />
         <Ducks />
         <PondRipples />
      </div>
      <Mist />
      {/* Vegetation: MID layer (between field and road) */}
      <div className="veg-layer veg-mid">
        <CoconutPalm style={{ left: '3%', height: '32svh' }} />
        <BambooGrove style={{ left: '30%', height: '20svh', animationDelay: '-2s' }} />
        <BetelNutPalm style={{ left: '44%', height: '28svh', animationDelay: '-4s' }} />
        <CoconutPalm
          className="veg-hide-sm"
          style={{ left: '58%', height: '26svh', animationDelay: '-1s' }}
        />
        <BambooGrove
          className="veg-hide-sm"
          style={{ left: '68%', height: '17svh', animationDelay: '-6s' }}
        />
      </div>

      {/* Horizontal Village Road */}
      <div className="road-layer">
        <div className="road-edge" />
      </div>
      <RoadLife />
      {/* Foreground */}
      <div className="foreground-layer">
        <div className="grass grass-a" />
        <div className="grass grass-b" />
        <div className="grass grass-c" />
        <div className="grass grass-d" />
        <div className="foreground-shadow" />
      </div>
      <Dew />
      {/* Vegetation: NEAR layer (frame edges) */}
      <div className="veg-layer veg-near">
                <CoconutPalm style={{ left: '-8%', height: '68svh' }} />
        <BetelNutPalm
          className="veg-hide-sm"
          style={{ left: '22%', height: '44svh', animationDelay: '-3s' }}
        />
        <BambooGrove style={{ right: '-2%', height: '36svh', animationDelay: '-5s' }} />
      </div>

      {/* Atmosphere */}
            <NightShade />
            <HouseLights />
      <StallGlow />
       <WeatherRain />
      <div className="scene-vignette" />

      {/* UI */}
      <ClockPanel />
      <WeatherPanel />
        <PrayerPanel />
        <TimerWidget />
            <SettingsPanel />
            <StickyNotes />
      <MiniCalendar />
      <div className="scene-note">
        A little world of rural Bangladesh
      </div>

      <div className="starter-label">
        WINTER SCENE · VISUAL FOUNDATION
      </div>
    </section>
  );
}
