import { Badge } from './Badge';

export interface BadgeData {
  icon: string;
  name: string;
  description: string;
  variant?: 'gold' | 'silver' | 'bronze' | 'special';
  earned?: boolean;
}

interface BadgeGridProps {
  badges: BadgeData[];
}

export function BadgeGrid({ badges }: BadgeGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8 p-4">
      {badges.map((badge, index) => (
        <div key={index} className="flex justify-center">
          <Badge
            icon={badge.icon}
            name={badge.name}
            description={badge.description}
            variant={badge.variant}
            earned={badge.earned}
          />
        </div>
      ))}
    </div>
  );
}