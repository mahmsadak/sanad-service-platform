import {
  Disc,
  Droplets,
  Hammer,
  Laptop,
  Paintbrush,
  Smartphone,
  SprayCan,
  Thermometer,
  Tv,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { ServiceIconKey } from '../types/sanad';

interface ServiceIconProps {
  iconKey: ServiceIconKey;
  className?: string;
}

export function ServiceIcon({ iconKey, className = 'w-5 h-5' }: ServiceIconProps) {
  switch (iconKey) {
    case 'zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'droplets':
      return <Droplets className={className} aria-hidden="true" />;
    case 'wind':
      return <Wind className={className} aria-hidden="true" />;
    case 'disc':
      return <Disc className={className} aria-hidden="true" />;
    case 'thermometer':
      return <Thermometer className={className} aria-hidden="true" />;
    case 'tv':
      return <Tv className={className} aria-hidden="true" />;
    case 'laptop':
      return <Laptop className={className} aria-hidden="true" />;
    case 'smartphone':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'hammer':
      return <Hammer className={className} aria-hidden="true" />;
    case 'sparkles':
      return <SprayCan className={className} aria-hidden="true" />;
    case 'paintbrush':
      return <Paintbrush className={className} aria-hidden="true" />;
    case 'wrench':
    default:
      return <Wrench className={className} aria-hidden="true" />;
  }
}
