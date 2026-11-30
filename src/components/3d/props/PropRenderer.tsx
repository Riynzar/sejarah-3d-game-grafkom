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
      return <House color={prop.color} />;
    case 'fence':
      return <Fence />;
    case 'car':
      return <Car color={prop.color} />;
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
