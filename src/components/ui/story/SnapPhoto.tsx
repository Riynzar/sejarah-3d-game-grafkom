import { Camera } from 'lucide-react';
import { useGameStore } from '../../../store/useGameStore';

/**
 * Efek cekrek kamera: kilatan putih lalu cetakan foto hitam-putih hasil jepretan adegan 3D.
 * Fotonya diambil langsung dari kamera sinematik (lihat CinematicDirector → snap).
 */
export function SnapPhoto() {
  const photo = useGameStore((s) => s.photo);
  if (!photo) return null;
  return (
    <>
      <div key={`f-${photo.url.length}`} className="flash-once pointer-events-none fixed inset-0 z-[60] bg-white" />
      <div className="pointer-events-none fixed right-[4vw] top-[12vh] z-[61] w-[min(22rem,44vw)]">
        <div className="photo-drop rotate-[-3deg] bg-[#f4efe6] p-2.5 pb-9 shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
          {photo.url ? (
            <img src={photo.url} alt={photo.caption} className="photo-develop aspect-[4/3] w-full object-cover" />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#7b7166] text-paper">
              <Camera className="h-10 w-10" />
            </div>
          )}
          <div className="mt-2 text-center font-reading text-[12px] italic leading-tight text-[#4a3b2e]">{photo.caption}</div>
        </div>
      </div>
    </>
  );
}
