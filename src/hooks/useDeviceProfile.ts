import { useEffect, useState } from 'react';
import type { DeviceProfile, InputProfile } from '../core/types';

function detectDevice(): DeviceProfile {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1280) return 'tablet';
  return 'desktop';
}

function detectInitialInput(): InputProfile {
  if (typeof window === 'undefined') return 'pointer';
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  return coarse ? 'touch' : 'pointer';
}

export function useDeviceProfile(): {
  deviceProfile: DeviceProfile;
  inputProfile: InputProfile;
} {
  const [deviceProfile, setDeviceProfile] = useState<DeviceProfile>(detectDevice);
  const [inputProfile, setInputProfile] = useState<InputProfile>(detectInitialInput);

  useEffect(() => {
    const onResize = () => {
      setDeviceProfile(detectDevice());
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setInputProfile('touch');
      } else if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        setInputProfile('pointer');
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return { deviceProfile, inputProfile };
}
