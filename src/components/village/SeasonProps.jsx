'use client';

import './seasons.css';
import { useEffect, useRef, useState } from 'react';
import { getSeason } from '@/lib/season';
import { getNow } from '@/lib/night';
import { dhakaYMD } from '@/lib/sun';
import Khejur from '@/components/village/Khejur';

export function useSeason() {
  const [season, setSeason] = useState(null);

  useEffect(() => {
    const update = () => setSeason(getSeason());
    update();
    const id = setInterval(update, 60000); // মধ্যরাতে ঋতু বদলালে ধরবে
    return () => clearInterval(id);
  }, []);

  return season;
}

// শিমুলের অবস্থা: full | shedding | budding | bloom
function shimulStage(key) {
  if (key === 'boshonto') return 'bloom';
  if (key !== 'shit') return 'full';
  return dhakaYMD(getNow()).m === 2 ? 'budding' : 'shedding';
}

export default function SeasonProps() {
  const ref = useRef(null);
  const season = useSeason();

  // দৃশ্যের মূল উপাদানে ঋতুর নাম বসায়; CSS সেখান থেকেই রঙ বদলায়
  useEffect(() => {
    if (!season || !ref.current) return;
    const scene = ref.current.closest('.village-scene');
    if (!scene) return;
    scene.dataset.season = season.look; // যে চেহারা দেখানো হচ্ছে
    scene.dataset.seasonReal = season.key; // আসল ঋতু
    scene.dataset.shimul = shimulStage(season.key);
  }, [season]);

  return (
    <div
      ref={ref}
      className="season-props"
      data-look={season ? season.look : undefined}
      hidden={!season}
      aria-hidden="true"
    >
      {/* শীত (পৌষ-মাঘ): খেজুর গাছ, রসের হাঁড়ি ও গাছি */}
      {season && <Khejur sap={season.key === 'shit'} />}
    </div>
  );
}