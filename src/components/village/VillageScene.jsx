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
import SeasonProps from '@/components/village/SeasonProps';
import SoundControl from '@/components/ui/SoundControl';
import PhaseDebug from '@/components/village/PhaseDebug';
import InfoCards from '@/components/village/InfoCards';
import ViewToggle from '@/components/ui/ViewToggle';
import WeatherSky, {
  WeatherRain,
  PondRipples,
} from '@/components/village/WeatherFX';
import {
  CoconutPalm,
  BetelNutPalm,
  BambooGrove,
    MangoTree,
      ShimulTree,
} from '@/components/village/Vegetation';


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
    <div className="village-world">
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
        <CoconutPalm style={{ left: '7%', height: 'calc(13 * var(--vu))' }} />
        <BetelNutPalm style={{ left: '19%', height: 'calc(12 * var(--vu))', animationDelay: '-2s' }} />
        <CoconutPalm style={{ left: '38%', height: 'calc(14 * var(--vu))', animationDelay: '-4s' }} />
        <BambooGrove style={{ left: '44%', height: 'calc(10 * var(--vu))' }} />
        <BetelNutPalm style={{ left: '59%', height: 'calc(12 * var(--vu))', animationDelay: '-5s' }} />
        <CoconutPalm style={{ left: '76%', height: 'calc(12 * var(--vu))', animationDelay: '-1s' }} />
        <BambooGrove className="veg-hide-sm" style={{ left: '90%', height: 'calc(10 * var(--vu))' }} />
      </div>

      {/* Trees and Village Houses */}
      <div className="house-layer">
        <ShimulTree  className="tree-one" />
        <ShimulTree className="tree-two" />
        <ShimulTree  className="tree-three" />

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
        <CoconutPalm style={{ left: '3%', height: 'calc(32 * var(--vu))' }} />
                <MangoTree style={{ left: '35%', height: 'calc(27 * var(--vu))' }} />
        <BambooGrove style={{ left: '30%', height: 'calc(20 * var(--vu))', animationDelay: '-2s' }} />
        <BetelNutPalm style={{ left: '52%', height: 'calc(28 * var(--vu))', animationDelay: '-4s' }} />
        <CoconutPalm
          className="veg-hide-sm"
          style={{ left: '58%', height: 'calc(26 * var(--vu))', animationDelay: '-1s' }}
        />
        <BambooGrove
          className="veg-hide-sm"
          style={{ left: '68%', height: 'calc(17 * var(--vu))', animationDelay: '-6s' }}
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
                <CoconutPalm style={{ left: '-8%', height: 'calc(68 * var(--vu))' }} />
        <BetelNutPalm
          className="veg-hide-sm"
          style={{ left: '22%', height: 'calc(44 * var(--vu))', animationDelay: '-3s' }}
        />
        <BambooGrove style={{ right: '-2%', height: 'calc(36 * var(--vu))', animationDelay: '-5s' }} />
      </div>
      <SeasonProps />
            <PhaseDebug />
      {/* Atmosphere */}
           <NightShade />
<HouseLights />
<StallGlow />
<InfoCards />
<WeatherRain />

<div className="scene-vignette" />
</div>

{/* UI */}
<ClockPanel />
<WeatherPanel />
<PrayerPanel />
<TimerWidget />
            <SettingsPanel />
               <SoundControl />
               <ViewToggle />
            <StickyNotes />
      <MiniCalendar />
      <div className="scene-note">
        A little world of rural Bangladesh
      </div>

    </section>
  );
}
