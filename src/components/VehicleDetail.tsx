import { useEffect, useMemo, useState } from 'react';
import { Vehicle } from '../types/vehicle';
import {
  MapPin, Fuel, Gauge, Calendar, Shield, AlertCircle, ArrowLeft, Check,
  ChevronLeft, ChevronRight
} from 'lucide-react';

interface VehicleDetailProps {
  vehicle: Vehicle;
  onBack: () => void;
  onBook: () => void;
  onViewFleet?: (ownerName?: string) => void; // <- optionnel
}

export default function VehicleDetail({ vehicle, onBack, onBook, onViewFleet }: VehicleDetailProps) {
  const [selectedImage, setSelectedImage] = useState(0);

  // --- NEW: dates & pricing ---
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const toDate = (s?: string) => (s ? new Date(`${s}T00:00:00`) : null);
  const fmtEuro = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n);

  const start = toDate(startDate);
  const end = toDate(endDate);

  // Nombre de jours (fin exclusive)
  const days = useMemo(() => {
    if (!start || !end) return 0;
    const diff = end.getTime() - start.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [start, end]);

  // Exception pack week-end : 48h exactement, vendredi -> dimanche
  const isExactWeekendPack = useMemo(() => {
    if (!start || !end) return false;
    const diffDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays === 2 && start.getDay() === 5 && end.getDay() === 0; // 5=ven, 0=dim
  }, [start, end]);

  // Barème remises
  const discountRateForDays = (d: number) => {
    if (d <= 0) return 0;
    if (d === 1) return 0.00;
    if (d === 2) return 0.05;
    if (d >= 3 && d <= 5) return 0.15;
    if (d >= 6 && d <= 15) return 0.20; // 6–9 et 10–15 : -20%
    if (d >= 16 && d <= 25) return 0.25;
    if (d >= 26 && d <= 30) return 0.30;
    return 0.35; // 31+
  };

  const pricing = useMemo(() => {
    const priceDay = Number(vehicle.price_24h || 0);
    const priceWeekend = Number(vehicle.price_weekend || 0);

    if (!days || days <= 0 || !priceDay) {
      return { isWeekendPack: false, base: 0, discountRate: 0, discount: 0, total: 0 };
    }

    if (isExactWeekendPack && vehicle.price_weekend) {
      return { isWeekendPack: true, base: priceWeekend, discountRate: 0, discount: 0, total: priceWeekend };
    }

    const rate = discountRateForDays(days);
    const base = priceDay * days;
    const discount = Math.round(base * rate);
    const total = base - discount;
    return { isWeekendPack: false, base, discountRate: rate, discount, total };
  }, [days, isExactWeekendPack, vehicle.price_24h, vehicle.price_weekend]);

  // ----------------------------

  const images = useMemo(() => {
    if (vehicle?.marketplace_images?.length) return vehicle.marketplace_images.slice(0, 10);
    if (vehicle?.photo_url) return [vehicle.photo_url];
    return ['https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1200&h=800&fit=crop'];
  }, [vehicle]);

  const features = vehicle?.marketplace_features || [];
  const fmt = (n?: number | null) =>
    typeof n === 'number' && !Number.isNaN(n) ? n.toLocaleString('fr-FR') : '—';

  // nav clavier
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (images.length < 2) return;
      if (e.key === 'ArrowRight') setSelectedImage((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft')  setSelectedImage((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [images.length]);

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

      <div className="relative max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 mb-8 rounded-full px-4 py-2 bg-white/8 border border-white/10 hover:bg-white/15 hover:border-white/20 backdrop-blur-md transition-all"
        >
          <ArrowLeft size={18} />
          <span className="font-medium">Retour aux véhicules</span>
        </button>

        <div className="grid lg:grid-cols-[2fr,1fr] gap-8">
          {/* gauche */}
          <div>
            {/* Galerie */}
            <div className="relative overflow-hidden rounded-3xl mb-4 bg-white/5 border border-white/10 backdrop-blur-xl group">
              <img
                src={images[selectedImage]}
                alt={`${vehicle.make} ${vehicle.model}`}
                className="w-full h-[26rem] md:h-[28rem] object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

              {/* flèches discrètes */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setSelectedImage((i) => (i - 1 + images.length) % images.length)}
                    className="
                      absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full
                      bg-black/35 hover:bg-black/55 border border-white/10 backdrop-blur
                      grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity
                    "
                    aria-label="Image précédente"
                  >
                    <ChevronLeft size={20} className="text-white/90" />
                  </button>
                  <button
                    onClick={() => setSelectedImage((i) => (i + 1) % images.length)}
                    className="
                      absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full
                      bg-black/35 hover:bg-black/55 border border-white/10 backdrop-blur
                      grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity
                    "
                    aria-label="Image suivante"
                  >
                    <ChevronRight size={20} className="text-white/90" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-3 mb-6">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`rounded-2xl overflow-hidden aspect-video relative group border ${
                      selectedImage === idx ? 'border-white/40' : 'border-white/10'
                    } bg-white/5 backdrop-blur hover:border-white/30 transition-all`}
                    aria-label={`Vue ${idx + 1}`}
                  >
                    <img src={img} alt={`Vue ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform" />
                    {selectedImage === idx && <div className="absolute inset-0 ring-2 ring-white/60 rounded-2xl pointer-events-none" />}
                  </button>
                ))}
              </div>
            )}

            {/* Description */}
            {vehicle.marketplace_description && (
              <section className="rounded-3xl p-6 md:p-7 mb-8 bg-white/5 border border-white/10 backdrop-blur-xl">
                <h3 className="text-xl font-semibold mb-3">À propos de ce véhicule</h3>
                <p className="text-white/80 leading-relaxed">{vehicle.marketplace_description}</p>
              </section>
            )}

            {/* Équipements */}
            {features.length > 0 && (
              <section className="rounded-3xl p-6 md:p-7 mb-10 bg-white/5 border border-white/10 backdrop-blur-xl">
                <h3 className="text-xl font-semibold mb-4">Équipements</h3>
                <div className="flex flex-wrap gap-2">
                  {features.map((feature, idx) => (
                    <span key={idx} className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-white/6 border border-white/10 text-white/90">
                      <Check size={16} className="text-emerald-400" />
                      {feature}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Infos */}
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              <div className="rounded-2xl p-4 bg-white/6 border border-white/10">
                <div className="flex gap-3">
                  <Shield className="text-fuchsia-300 flex-shrink-0" size={22} />
                  <div>
                    <h4 className="font-semibold mb-1">Easygarage Approved</h4>
                    <p className="text-sm text-white/80">État des lieux photos et contrat envoyés automatiquement par email.</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl p-4 bg-white/4 border border-white/10">
                <div className="flex gap-3">
                  <AlertCircle className="text-white/80 flex-shrink-0" size={18} />
                  <div className="text-sm text-white/80">
                    <p className="mb-1">Âge minimum : <strong className="text-white">{fmt(vehicle.min_driver_age)}</strong> ans</p>
                    <p>Permis requis : <strong className="text-white">{fmt(vehicle.min_license_years)}</strong> ans</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Conditions en bas */}
            <section className="rounded-3xl p-6 md:p-7 mb-10 bg-white/5 border border-white/10 backdrop-blur-xl">
              <h3 className="text-xl font-semibold mb-4">Conditions de location</h3>
              <div className="space-y-3">
                <Row label="Prix 24h" value={`${fmt(vehicle.price_24h)}€`} />
                <Row label="Prix weekend" value={`${fmt(vehicle.price_weekend)}€`} />
                <Row label="Caution" value={`${fmt(vehicle.deposit)}€`} />
                <Row label="Kilométrage journalier" value={vehicle.unlimited_km ? 'Illimité' : `${fmt(vehicle.daily_km_included)} km`} />
                {!vehicle.unlimited_km && <Row label="Prix km supplémentaire" value={`${fmt(vehicle.price_per_extra_km)}€`} />}
              </div>
            </section>
          </div>

          {/* droite (sticky) */}
          <aside className="lg:sticky lg:top-8 h-fit">
            <div className="rounded-3xl p-6 md:p-8 bg-white/5 border border-white/10 backdrop-blur-xl shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]">
              {/* Titre + specs */}
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-3">
                {vehicle.make} {vehicle.model}
              </h1>
              <div className="flex flex-wrap gap-2 text-sm mb-6">
                {vehicle.marketplace_city && <Chip icon={<MapPin size={16} />} label={vehicle.marketplace_city} />}
                {vehicle.year && <Chip icon={<Calendar size={16} />} label={`${vehicle.year}`} />}
                {vehicle.fuel_type && <Chip icon={<Fuel size={16} />} label={vehicle.fuel_type} />}
                {vehicle.horsepower && <Chip icon={<Gauge size={16} />} label={`${vehicle.horsepower} ch`} />}
              </div>

              {/* Sélection des dates (dark) */}
              <div className="mb-5">
                <label className="flex items-center gap-2 text-sm font-medium text-white/85 mb-2">
                  <Calendar size={18} /> Dates de location
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      type="date"
                      min={todayStr}
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        if (endDate && e.target.value && endDate < e.target.value) setEndDate('');
                      }}
                      className="w-full px-4 py-3 rounded-2xl bg-white/10 text-white
                                 border border-white/15 focus:border-white/40 outline-none
                                 placeholder-white/60 [color-scheme:dark]"
                    />
                    <p className="text-xs text-white/60 mt-1">Début</p>
                  </div>
                  <div>
                    <input
                      type="date"
                      min={startDate || todayStr}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-white/10 text-white
                                 border border-white/15 focus:border-white/40 outline-none
                                 placeholder-white/60 [color-scheme:dark]"
                    />
                    <p className="text-xs text-white/60 mt-1">Fin</p>
                  </div>
                </div>
              </div>

              {/* Prix dynamique */}
              <div className="rounded-2xl p-5 bg-white/6 border border-white/10 backdrop-blur mb-6">
                <p className="text-sm text-white/70 mb-2">Calcul du tarif</p>

                {startDate && endDate && days > 0 ? (
                  <>
                    {!pricing.isWeekendPack ? (
                      <div className="space-y-2 text-sm">
                        <Line label="Durée" value={`${days} jour${days > 1 ? 's' : ''}`} />
                        <Line label="Prix par jour" value={`${fmtEuro(Number(vehicle.price_24h || 0))}€`} />
                        <Line label="Sous-total" value={`${fmtEuro(pricing.base)}€`} />
                        {pricing.discountRate > 0 && (
                          <Line label={`Remise (${Math.round(pricing.discountRate * 100)}%)`} value={`- ${fmtEuro(pricing.discount)}€`} accent />
                        )}
                        <div className="border-t border-white/10 pt-3 flex justify-between items-center">
                          <span className="font-semibold">Total</span>
                          <span className="text-2xl font-semibold">{fmtEuro(pricing.total)}€</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 text-sm">
                        <Line label="Pack week-end (ven → dim)" value={`${fmtEuro(Number(vehicle.price_weekend || 0))}€`} />
                        <div className="border-t border-white/10 pt-3 flex justify-between items-center">
                          <span className="font-semibold">Total</span>
                          <span className="text-2xl font-semibold">{fmtEuro(pricing.total)}€</span>
                        </div>
                      </div>
                    )}
                    <p className="mt-3 text-xs text-white/70">
                      Caution (restituée) : <span className="text-white">{fmtEuro(Number(vehicle.deposit || 0))}€</span>
                    </p>
                  </>
                ) : (
                  <p className="text-white/80 text-sm">Sélectionnez des dates pour voir le total.</p>
                )}
              </div>

              {/* CTA principal */}
              <button
                onClick={onBook}
                className="w-full py-3.5 rounded-2xl text-lg font-semibold bg-white text-black hover:bg-white/90 shadow-[0_12px_30px_-10px_rgba(255,255,255,0.35)] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={!startDate || !endDate || days <= 0}
              >
                {startDate && endDate && days > 0
                  ? `Réserver maintenant — ${fmtEuro(pricing.total)}€`
                  : 'Réserver maintenant'}
              </button>

              {/* Proposé par + Voir la flotte */}
              <div className="mt-6 p-5 rounded-2xl bg-white/4 border border-white/10">
                <p className="text-sm text-white/80 mb-2">Proposé par</p>
                <p className="font-medium">{vehicle.organization_name || 'Garage partenaire'}</p>

                <button
                  onClick={() => onViewFleet?.(vehicle.organization_name)}
                  className="mt-4 w-full py-2.5 rounded-xl font-medium bg-white/90 text-black hover:bg-white transition-all"
                >
                  Voir la flotte
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

/* helpers UI */
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-white/70">{label}</span>
      <span className="font-medium text-white">{value}</span>
    </div>
  );
}
function Chip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/6 border border-white/10 text-white/90">
      {icon}
      {label}
    </span>
  );
}
function Line({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-white/70">{label}</span>
      <span className={`font-medium ${accent ? 'text-emerald-300' : 'text-white'}`}>{value}</span>
    </div>
  );
}
