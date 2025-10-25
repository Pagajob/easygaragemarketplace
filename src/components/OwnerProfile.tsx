import { useEffect, useMemo, useState } from 'react';
import { Vehicle } from '../types/vehicle';
import { fetchVehiclesByOrganization } from '../services/vehicleApi';
import VehicleCard from './VehicleCard';
import { MapPin, Car, ArrowLeft, Shield } from 'lucide-react';

interface OwnerProfileProps {
  ownerName: string;
  onVehicleClick: (vehicle: Vehicle) => void;
  onBack: () => void;
  onContactGarage?: (ownerName: string) => void; // optionnel
}

export default function OwnerProfile({
  ownerName,
  onVehicleClick,
  onBack,
  onContactGarage,
}: OwnerProfileProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Avatar = initiales du nom (simple & clean)
  const initials = useMemo(() => {
    const parts = (ownerName || '').trim().split(/\s+/).slice(0, 2);
    return parts.map(p => p[0]?.toUpperCase() ?? '').join('') || 'EG';
  }, [ownerName]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchVehiclesByOrganization(ownerName);
        if (!alive) return;
        setVehicles(Array.isArray(data) ? data : []);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message || 'Impossible de charger les véhicules');
        setVehicles([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [ownerName]);

  const cities = useMemo(
    () => [...new Set(vehicles.map(v => v.marketplace_city).filter(Boolean as any))] as string[],
    [vehicles]
  );

  return (
    <div
      className="
        min-h-screen text-white relative
        bg-gradient-to-br from-black via-[#0b001a] to-[#2a003f]
      "
      style={{
        backgroundImage:
          'radial-gradient(1200px 600px at 10% -10%, rgba(125,0,255,.15) 0%, rgba(0,0,0,0) 70%), radial-gradient(1000px 500px at 110% 10%, rgba(90,0,160,.18) 0%, rgba(0,0,0,0) 70%), linear-gradient(135deg,#000 0%,#0b001a 40%,#2a003f 100%)',
      }}
    >
      {/* glows subtils */}
      <div className="pointer-events-none absolute inset-0 opacity-40 mix-blend-screen">
        <div className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full blur-[120px] bg-fuchsia-600/20" />
        <div className="absolute -bottom-24 -right-24 w-[520px] h-[520px] rounded-full blur-[120px] bg-purple-700/20" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-8">
        {/* Back */}
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 mb-8 rounded-full px-4 py-2 bg-white/8 border border-white/10 hover:bg-white/15 hover:border-white/20 backdrop-blur-md transition-all"
        >
          <ArrowLeft size={18} />
          <span className="font-medium">Retour</span>
        </button>

        {/* Header */}
        <div className="rounded-3xl p-6 md:p-8 mb-8 bg-white/5 border border-white/10 backdrop-blur-xl shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-start gap-4">
              {/* Avatar initials */}
              <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/10 grid place-items-center text-xl font-semibold">
                {initials}
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-2">
                  {ownerName}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-white/80">
                  <span className="inline-flex items-center gap-2">
                    <Car size={18} className="opacity-80" />
                    {vehicles.length} véhicule{vehicles.length > 1 ? 's' : ''} disponible{vehicles.length > 1 ? 's' : ''}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Shield size={18} className="text-fuchsia-300" />
                    <span className="font-medium text-white">Easygarage Approved</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              {onContactGarage && (
                <button
                  onClick={() => onContactGarage(ownerName)}
                  className="px-5 py-2.5 rounded-2xl font-medium bg-white text-black hover:bg-white/90 transition-all"
                >
                  Contacter le garage
                </button>
              )}
              <div className="px-5 py-2.5 rounded-2xl font-medium bg-white/8 border border-white/10">
                {vehicles.length} véhicule{vehicles.length > 1 ? 's' : ''} au total
              </div>
            </div>
          </div>

          {/* Villes */}
          {cities.length > 0 && (
            <div className="mt-5 flex items-center gap-2 flex-wrap">
              <MapPin size={18} className="opacity-70" />
              <span className="text-white/80">Disponible à :</span>
              <div className="flex flex-wrap gap-2">
                {cities.map((city) => (
                  <span key={city} className="px-4 py-2 rounded-full text-sm font-medium bg-white/6 border border-white/10 text-white/90">
                    {city}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Erreur */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-400/30 bg-red-500/10 text-red-200 px-4 py-3">
            {error}
          </div>
        )}

        {/* Liste véhicules */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-3xl overflow-hidden bg-white/5 border border-white/10 backdrop-blur-xl animate-pulse">
                <div className="h-56 md:h-64 bg-white/10" />
                <div className="p-6 space-y-4">
                  <div className="h-6 bg-white/10 rounded" />
                  <div className="h-4 bg-white/10 rounded w-1/2" />
                  <div className="h-10 bg-white/10 rounded mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : vehicles.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle._id}
                vehicle={vehicle}
                onClick={() => onVehicleClick(vehicle)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
            <Car size={48} className="mx-auto text-white/50 mb-4" />
            <p className="text-white/80">Aucun véhicule disponible pour ce loueur</p>
          </div>
        )}
      </div>
    </div>
  );
}
