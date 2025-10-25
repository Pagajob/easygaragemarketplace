import { useState, useEffect } from 'react';
import { Vehicle } from '../types/vehicle';
import { fetchMarketplaceVehicles } from '../services/vehicleApi';
import VehicleCard from './VehicleCard';
import { Search, SlidersHorizontal, Car } from 'lucide-react';

interface MarketplaceProps {
  onVehicleClick: (vehicle: Vehicle) => void;
  onOwnerClick: (ownerName: string) => void;
}

export default function Marketplace({ onVehicleClick, onOwnerClick }: MarketplaceProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedMake, setSelectedMake] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchMarketplaceVehicles();
        if (!Array.isArray(data)) throw new Error('Réponse inattendue du serveur');
        if (!alive) return;
        setVehicles(data);
        setFilteredVehicles(data);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message || 'Impossible de charger les véhicules');
        setVehicles([]);
        setFilteredVehicles([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let filtered = vehicles;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(v =>
        (v.make || '').toLowerCase().includes(q) ||
        (v.model || '').toLowerCase().includes(q) ||
        (v.owner_name || '').toLowerCase().includes(q)
      );
    }
    if (selectedCity) filtered = filtered.filter(v => v.marketplace_city === selectedCity);
    if (selectedMake) filtered = filtered.filter(v => v.make === selectedMake);

    setFilteredVehicles(filtered);
  }, [searchTerm, selectedCity, selectedMake, vehicles]);

  const cities = [...new Set(vehicles.map(v => v.marketplace_city).filter(Boolean))].sort();
  const makes  = [...new Set(vehicles.map(v => v.make).filter(Boolean))].sort();
  const organizations = [...new Set(vehicles.map(v => v.organization_name).filter(Boolean))].sort();

  return (
    <div
      className="min-h-screen text-white relative bg-gradient-to-br from-black via-[#0b001a] to-[#2a003f]"
      style={{
        backgroundImage:
          'radial-gradient(1200px 600px at 10% -10%, rgba(125,0,255,.15) 0%, rgba(0,0,0,0) 70%), radial-gradient(1000px 500px at 110% 10%, rgba(90,0,160,.18) 0%, rgba(0,0,0,0) 70%), linear-gradient(135deg,#000 0%,#0b001a 40%,#2a003f 100%)',
      }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-40 mix-blend-screen">
        <div className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full blur-[120px] bg-fuchsia-600/20" />
        <div className="absolute -bottom-24 -right-24 w-[520px] h-[520px] rounded-full blur-[120px] bg-purple-700/20" />
      </div>

      {/* HERO + Search */}
      <div className="relative">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="text-center mb-10">
            <h1 className="text-5xl md:text-6xl font-semibold tracking-tight mb-4">Easygarage</h1>
            <p className="text-lg md:text-xl text-white/70">Location de véhicules sécurisée avec garages certifiés</p>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="rounded-3xl p-2 shadow-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
              <div className="flex gap-2">
                <div className="flex-1 flex items-center px-4">
                  <Search className="text-white/50" size={20} />
                  <input
                    type="text"
                    placeholder="Rechercher une marque, modèle ou garage..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-3 outline-none bg-transparent placeholder-white/40 text-white"
                  />
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`px-6 py-3 rounded-2xl font-medium transition-all flex items-center gap-2 border backdrop-blur-md ${
                    showFilters ? 'bg-white/15 border-white/20' : 'bg-white/8 border-white/10 hover:bg-white/15'
                  }`}
                >
                  <SlidersHorizontal size={20} />
                  Filtres
                </button>
              </div>

              {showFilters && (
                <div className="grid md:grid-cols-2 gap-4 mt-4 p-4 border-t border-white/10">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Ville</label>
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl border bg-white/5 border-white/15 text-white outline-none focus:border-white/40"
                    >
                      <option className="bg-gray-900" value="">Toutes les villes</option>
                      {cities.map(city => <option className="bg-gray-900" key={city} value={city}>{city}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Marque</label>
                    <select
                      value={selectedMake}
                      onChange={(e) => setSelectedMake(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl border bg-white/5 border-white/15 text-white outline-none focus:border-white/40"
                    >
                      <option className="bg-gray-900" value="">Toutes les marques</option>
                      {makes.map(make => <option className="bg-gray-900" key={make} value={make}>{make}</option>)}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {organizations.length > 0 && (
              <div className="mt-6">
                <p className="text-sm text-white/60 mb-3">Garages partenaires :</p>
                <div className="flex flex-wrap gap-2">
                  {organizations.map(org => (
                    <button
                      key={org}
                      onClick={() => onOwnerClick(org)}
                      className="bg-white/8 border border-white/10 hover:bg-white/15 hover:border-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium transition-all"
                    >
                      {org}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Message d'erreur si besoin */}
          {error && (
            <div className="max-w-3xl mx-auto mt-6 rounded-2xl border border-red-400/30 bg-red-500/10 text-red-200 px-4 py-3">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Liste véhicules */}
      <div className="relative">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-semibold">
              {filteredVehicles.length} véhicule{filteredVehicles.length > 1 ? 's' : ''} disponible{filteredVehicles.length > 1 ? 's' : ''}
            </h2>
            {(selectedCity || selectedMake || searchTerm) && (
              <button
                onClick={() => { setSearchTerm(''); setSelectedCity(''); setSelectedMake(''); }}
                className="text-sm font-medium text-white/70 hover:text-white"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>

          {loading ? (
            // Skeleton simple (3 cards)
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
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
          ) : filteredVehicles.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVehicles.map((vehicle) => (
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
              <h3 className="text-xl font-semibold mb-2">Aucun véhicule trouvé</h3>
              <p className="text-white/60 mb-6">Essayez de modifier vos critères de recherche</p>
              <button
                onClick={() => { setSearchTerm(''); setSelectedCity(''); setSelectedMake(''); }}
                className="px-6 py-3 rounded-full font-medium transition-all bg-white text-black hover:bg-white/90"
              >
                Voir tous les véhicules
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Features */}
      <div className="relative py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
              <div className="bg-white/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Car size={32} />
              </div>
              <h3 className="text-lg font-semibold mb-2">Garages certifiés</h3>
              <p className="text-white/60">Tous nos loueurs sont approuvés Easygarage</p>
            </div>
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
              <div className="bg-white/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Search size={32} />
              </div>
              <h3 className="text-lg font-semibold mb-2">État des lieux photos</h3>
              <p className="text-white/60">Envoyé automatiquement par email</p>
            </div>
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
              <div className="bg-white/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <SlidersHorizontal size={32} />
              </div>
              <h3 className="text-lg font-semibold mb-2">Contrat sécurisé</h3>
              <p className="text-white/60">Pas de litige, tout est documenté</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
