import { memo } from 'react';
import type { PropDef } from '../../../data/types';
import {
  Bed,
  Cabinet,
  Chair,
  Desk,
  LabBench,
  LongTable,
  Microphone,
  PaperStack,
  Plant,
  Rug,
  Shelf,
  Table,
  TubeRadio,
  Typewriter,
} from './Furniture';
import * as F2 from './Furniture2';
import { BambooCluster, Barrel, Car, Crate, Fence, GatePillars, House, LampPost, Tree } from './Outdoor';

function PropMesh({ prop }: { prop: PropDef }) {
  switch (prop.type) {
    case 'desk':
      return <Desk color={prop.color} />;
    case 'table':
      return <Table color={prop.color} />;
    case 'long_table':
      return <LongTable color={prop.color} />;
    case 'chair':
      return <Chair color={prop.color} />;
    case 'cabinet':
      return <Cabinet color={prop.color} />;
    case 'shelf':
      return <Shelf color={prop.color} />;
    case 'jar_shelf':
      return <Shelf color={prop.color} jars />;
    case 'radio':
      return <TubeRadio />;
    case 'typewriter':
      return <Typewriter />;
    case 'lamp_post':
      return <LampPost />;
    case 'crate':
      return <Crate />;
    case 'barrel':
      return <Barrel />;
    case 'bamboo_cluster':
      return <BambooCluster />;
    case 'tree':
      return <Tree />;
    case 'house':
      return <House color={prop.color} flag={prop.flag} />;
    case 'fence':
      return <Fence />;
    case 'car':
      return <Car color={prop.color} flag={prop.flag} />;
    case 'rug':
      return <Rug color={prop.color} />;
    case 'plant':
      return <Plant />;
    case 'lab_bench':
      return <LabBench />;
    case 'bed':
      return <Bed />;
    case 'microphone':
      return <Microphone />;
    case 'gate':
      return <GatePillars />;
    case 'paper_stack':
      return <PaperStack />;
    case 'sofa':
      return <F2.Sofa color={prop.color} color2={prop.color2} />;
    case 'armchair':
      return <F2.Armchair color={prop.color} color2={prop.color2} />;
    case 'coffee_table':
      return <F2.CoffeeTable color={prop.color} />;
    case 'bookshelf':
      return <F2.Bookshelf color={prop.color} />;
    case 'wall_clock':
      return <F2.GrandClock />;
    case 'frame':
      return <F2.Frame color={prop.color} color2={prop.color2} text={prop.text} />;
    case 'sideboard':
      return <F2.Sideboard color={prop.color} />;
    case 'piano':
      return <F2.Piano />;
    case 'stairs':
      return <F2.Stairs color={prop.color} />;
    case 'bench':
      return <F2.Bench color={prop.color} />;
    case 'bale':
      return <F2.Bale />;
    case 'altar':
      return <F2.Altar />;
    case 'gentong':
      return <F2.Gentong />;
    case 'sack':
      return <F2.Sack />;
    case 'stove':
      return <F2.Stove />;
    case 'vitrine':
      return <F2.Vitrine color2={prop.color2} />;
    case 'stanchion':
      return <F2.Stanchion />;
    case 'info_panel':
      return <F2.InfoPanel text={prop.text} color={prop.color} />;
    case 'notice_board':
      return <F2.NoticeBoard text={prop.text} />;
    case 'microscope':
      return <F2.Microscope />;
    case 'sink':
      return <F2.Sink />;
    case 'podium':
      return <F2.Podium color={prop.color} />;
    case 'phone_table':
      return <F2.PhoneTable />;
    case 'filing_cabinet':
      return <F2.FilingCabinet />;
    case 'hat_rack':
      return <F2.HatRack />;
    case 'wastebasket':
      return <F2.Wastebasket flag={prop.flag} />;
    case 'standing_lamp':
      return <F2.StandingLamp />;
    case 'bicycle':
      return <F2.Bicycle />;
    case 'well':
      return <F2.Well />;
    case 'chicken_coop':
      return <F2.ChickenCoop />;
    case 'haystack':
      return <F2.Haystack />;
    case 'cart':
      return <F2.Cart />;
    case 'veranda':
      return <F2.Veranda color={prop.color} flag={prop.flag} />;
    case 'door':
      return <F2.Door color={prop.color} flag={prop.flag} />;
    case 'window_wall':
      return <F2.WindowWall color={prop.color} />;
    case 'flag_pole_bamboo':
      return <F2.FlagPoleBamboo flag={prop.flag} />;
    case 'radio_set':
      return <F2.RadioSet />;
    case 'lantern':
      return <F2.Lantern />;
    case 'rice_field':
      return <F2.RiceField color={prop.color} />;
    case 'shop_front':
      return <F2.ShopFront text={prop.text} color={prop.color} />;
    case 'banner':
      return <F2.Banner text={prop.text} color={prop.color} />;
  }
}

/** Render daftar properti ruangan berdasarkan data peristiwa. */
export const PropRenderer = memo(function PropRenderer({ props }: { props: PropDef[] }) {
  return (
    <>
      {props.map((p, i) => (
        <group
          key={`${p.type}-${i}`}
          position={[p.position[0], 0, p.position[1]]}
          rotation={[0, ((p.rotation ?? 0) * Math.PI) / 180, 0]}
          scale={p.scale ?? 1}
        >
          <PropMesh prop={p} />
        </group>
      ))}
    </>
  );
});
