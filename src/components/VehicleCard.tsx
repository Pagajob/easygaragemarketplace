import { Vehicle } from '../types/vehicle';
import { MapPin, Fuel, Gauge } from 'lucide-react';

interface VehicleCardProps {
  vehicle: Vehicle;
  onClick: () => void;
}

export default function VehicleCard({ vehicle, onClick }: VehicleCardProps) {
  const mainImage =
    vehicle.marketplace_images?.[0] ||
    vehicle.photo_url ||
    '/placeholder-car.jpg';

  const price = vehicle.price_24h;

  return (
    <div
      onClick={onClick}
      className="
        group relative rounded-3xl overflow-hidden
        bg-white/5 border border-white/10 backdrop-blur-xl
        shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]
        hover:border-white/20 hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.7)]
        transition-all duration-300 cursor-pointer
        transform hover:-translate-y-1
      "
    >
      {/* Image */}
      <div className="relative h-56 md:h-64 overflow-hidden">
        <img
          src={mainImage}
          alt={`${vehicle.make ?? ''} ${vehicle.model ?? ''}`.trim() || 'Véhicule'}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          onError={(e) => {
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&h=600&fit=crop';
          }}
        />
        {/* Dégradé lisibilité */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

        {/* Ville */}
        {vehicle.marketplace_city && (
          <div
            className="
              absolute top-4 right-4
              bg-white/12 border border-white/20 backdrop-blur-md
              px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg
              text-white
            "
          >
            <MapPin size={16} className="opacity-80" />
            <span className="text-sm font-medium">{vehicle.marketplace_city}</span>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-5 md:p-6">
        <div className="mb-3 md:mb-4">
          <h3 className="text-xl md:text-2xl font-semibold text-white">
            {vehicle.make} {vehicle.model}
          </h3>
          {vehicle.year && <p className="text-sm text-white/60">{vehicle.year}</p>}
        </div>

        {/* Specs */}
        <div className="flex flex-wrap items-center gap-3 md:gap-4 mb-5 text-sm text-white/80">
          {vehicle.fuel_type && (
            <div
              className="
                flex items-center gap-2 px-3 py-1.5 rounded-full
                bg-white/6 border border-white/10 backdrop-blur
              "
            >
              <Fuel size={18} className="opacity-80" />
              <span>{vehicle.fuel_type}</span>
            </div>
          )}
          {vehicle.horsepower && (
            <div
              className="
                flex items-center gap-2 px-3 py-1.5 rounded-full
                bg-white/6 border border-white/10 backdrop-blur
              "
            >
              <Gauge size={18} className="opacity-80" />
              <span>{vehicle.horsepower} ch</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <div>
            <p className="text-xs text-white/60 mb-1">À partir de</p>
            {typeof price === 'number' ? (
              <p className="text-2xl font-semibold text-white">
                {price}€
                <span className="text-sm font-normal text-white/60">/jour</span>
              </p>
            ) : (
              <p className="text-base font-medium text-white/80">
                Tarif sur demande
              </p>
            )}
          </div>

          <button
            className="
              px-5 md:px-6 py-2.5 rounded-2xl font-medium transition-all
              bg-white text-black hover:bg-white/90
              shadow-[0_8px_20px_-6px_rgba(255,255,255,0.25)]
            "
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
          >
            Réserver
          </button>
        </div>
      </div>
    </div>
  );
}
