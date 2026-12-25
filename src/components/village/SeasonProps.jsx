'use client';

import './seasons.css';
import { useEffect, useRef, useState } from 'react';
import { getSeason } from '@/lib/season';
import { getSpring } from '@/lib/phenology';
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

export default function SeasonProps() {
  const ref = useRef(null);
  const season = useSeason();

  // দৃশ্যের মূল উপাদানে ঋতুর নাম বসায়
  useEffect(() => {
    if (!season || !ref.current) return;
    const scene = ref.current.closest('.village-scene');
    if (!scene) return;
    scene.dataset.season = season.look;
    scene.dataset.seasonReal = season.key;
  }, [season]);

  // বসন্তের রঙের মাত্রা; CSS এই মান ধরে রং মেশায়
  useEffect(() => {
    const update = () => {
      const scene = ref.current?.closest('.village-scene');
      scene?.style.setProperty('--spring', getSpring().toFixed(3));
    };
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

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