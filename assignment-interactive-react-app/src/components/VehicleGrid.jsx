import VehicleCard from './VehicleCard';

export default function VehicleGrid({
  vehicles,
  favoriteIds,
  comparedIds,
  onToggleFavorite,
  onCompare,
  onOpenDetails,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {vehicles.map((vehicle) => (
        <VehicleCard
          key={vehicle.id}
          vehicle={vehicle}
          isFavorite={favoriteIds.has(vehicle.id)}
          isCompared={comparedIds.has(vehicle.id)}
          onToggleFavorite={onToggleFavorite}
          onCompare={onCompare}
          onOpenDetails={onOpenDetails}
        />
      ))}
    </div>
  );
}
