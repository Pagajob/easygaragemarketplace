import { useState, useEffect } from 'react';
import { Vehicle, Reservation } from '../types/vehicle';
import { X, CreditCard, User, Phone, Mail, FileText, AlertCircle, Info } from 'lucide-react';
import Calendar from './Calendar';
import { fetchReservationsByVehicle, getBlockedDates, calculatePrice } from '../services/reservationApi';

interface BookingModalProps {
  vehicle: Vehicle;
  onClose: () => void;
  onSubmit: (bookingData: BookingFormData) => void;
}

export interface BookingFormData {
  startDate: string;
  endDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  licenseNumber: string;
  licenseYears: number;
  driverAge: number;
  depositPercentage: number;
}

export default function BookingModal({ vehicle, onClose, onSubmit }: BookingModalProps) {
  const [formData, setFormData] = useState<BookingFormData>({
    startDate: '',
    endDate: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    licenseNumber: '',
    licenseYears: 0,
    driverAge: 18,
    depositPercentage: 30,
  });

  const [errors, setErrors] = useState<string[]>([]);
  const [selectingStart, setSelectingStart] = useState(true);
  const [blockedDates, setBlockedDates] = useState<Date[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReservations = async () => {
      const reservations = await fetchReservationsByVehicle(vehicle._id);
      const blocked = getBlockedDates(reservations);
      setBlockedDates(blocked);
      setLoading(false);
    };

    loadReservations();
  }, [vehicle._id]);

  const handleDateSelect = (date: string) => {
    if (selectingStart) {
      setFormData({ ...formData, startDate: date, endDate: '' });
      setSelectingStart(false);
    } else {
      if (date > formData.startDate) {
        setFormData({ ...formData, endDate: date });
      } else {
        setFormData({ ...formData, startDate: date, endDate: '' });
      }
    }
  };

  const pricing = formData.startDate && formData.endDate
    ? calculatePrice(formData.startDate, formData.endDate, vehicle.price_24h, vehicle.price_weekend)
    : null;

  const depositAmount = pricing ? Math.round(pricing.total * (formData.depositPercentage / 100)) : 0;

  const validateForm = () => {
    const newErrors: string[] = [];

    if (!formData.startDate || !formData.endDate) {
      newErrors.push('Veuillez sélectionner les dates de location');
    }

    if (!formData.customerName.trim()) {
      newErrors.push('Le nom est obligatoire');
    }

    if (!formData.customerEmail.trim() || !formData.customerEmail.includes('@')) {
      newErrors.push('Un email valide est obligatoire');
    }

    if (!formData.customerPhone.trim()) {
      newErrors.push('Le téléphone est obligatoire');
    }

    if (!formData.licenseNumber.trim()) {
      newErrors.push('Le numéro de permis est obligatoire');
    }

    if (formData.driverAge < vehicle.min_driver_age) {
      newErrors.push(`L'âge minimum requis est ${vehicle.min_driver_age} ans`);
    }

    if (formData.licenseYears < vehicle.min_license_years) {
      newErrors.push(`Le permis doit être détenu depuis au moins ${vehicle.min_license_years} ans`);
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-y-auto border border-purple-500/30 shadow-2xl">
        <div className="sticky top-0 bg-gradient-to-br from-gray-900 via-purple-900/30 to-gray-900 border-b border-purple-500/30 px-8 py-6 flex items-center justify-between rounded-t-3xl backdrop-blur-sm">
          <div>
            <h2 className="text-2xl font-bold text-white">Réserver ce véhicule</h2>
            <p className="text-gray-300 mt-1">
              {vehicle.make} {vehicle.model} - {vehicle.organization_name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-purple-600/20 rounded-full transition-colors"
          >
            <X size={24} className="text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          {errors.length > 0 && (
            <div className="mb-6 bg-red-900/30 border border-red-500/50 rounded-2xl p-4">
              <div className="flex gap-3">
                <AlertCircle className="text-red-400 flex-shrink-0" size={20} />
                <div className="flex-1">
                  <h4 className="font-semibold text-red-300 mb-2">Erreurs de validation</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {errors.map((error, idx) => (
                      <li key={idx} className="text-sm text-red-200">{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <span className="bg-purple-600 w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                  Sélectionnez vos dates
                </h3>
                {loading ? (
                  <div className="bg-gray-900/50 rounded-3xl p-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                    <p className="mt-4 text-gray-400">Chargement du calendrier...</p>
                  </div>
                ) : (
                  <>
                    <Calendar
                      blockedDates={blockedDates}
                      selectedStartDate={formData.startDate}
                      selectedEndDate={formData.endDate}
                      onDateSelect={handleDateSelect}
                      selectingStart={selectingStart}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, startDate: '', endDate: '' });
                        setSelectingStart(true);
                      }}
                      className="mt-3 text-sm text-purple-400 hover:text-purple-300 transition-colors"
                    >
                      Réinitialiser les dates
                    </button>
                  </>
                )}
              </div>

              {pricing && (
                <div className="bg-gradient-to-br from-purple-900/30 to-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
                  <h3 className="font-semibold text-white mb-4">Récapitulatif du tarif</h3>
                  <div className="space-y-3">
                    {pricing.isWeekend ? (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Pack Week-end</span>
                        <span className="font-medium text-white">{pricing.total}€</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-300">Durée</span>
                          <span className="font-medium text-white">
                            {Math.ceil((new Date(formData.endDate).getTime() - new Date(formData.startDate).getTime()) / (1000 * 60 * 60 * 24))} jours
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-300">Prix par jour</span>
                          <span className="font-medium text-white">{vehicle.price_24h}€</span>
                        </div>
                        {pricing.discount > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-green-400">Remise longue durée</span>
                            <span className="font-medium text-green-400">-{pricing.discount}%</span>
                          </div>
                        )}
                      </>
                    )}
                    <div className="border-t border-purple-500/30 pt-3 flex justify-between items-center">
                      <span className="font-semibold text-white">Total location</span>
                      <span className="text-2xl font-bold text-purple-400">{Math.round(pricing.total)}€</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Caution (restituée)</span>
                      <span className="font-medium text-gray-300">{vehicle.deposit}€</span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                      Acompte à régler maintenant
                    </label>
                    <input
                      type="range"
                      min="30"
                      max="100"
                      step="10"
                      value={formData.depositPercentage}
                      onChange={(e) => setFormData({ ...formData, depositPercentage: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
                    />
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm text-gray-400">30% minimum</span>
                      <span className="text-lg font-bold text-purple-400">{formData.depositPercentage}% = {depositAmount}€</span>
                      <span className="text-sm text-gray-400">100%</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Le solde de {Math.round(pricing.total - depositAmount)}€ sera à régler lors de la prise en charge
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <span className="bg-purple-600 w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                  Vos informations
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                      <User size={18} />
                      Nom complet
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-gray-800/50 border border-purple-500/30 text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                      placeholder="Jean Dupont"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                      <Mail size={18} />
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.customerEmail}
                      onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-gray-800/50 border border-purple-500/30 text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                      placeholder="jean.dupont@email.com"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                      <Phone size={18} />
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.customerPhone}
                      onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-gray-800/50 border border-purple-500/30 text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                      placeholder="+33 6 12 34 56 78"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                      <FileText size={18} />
                      Numéro de permis
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.licenseNumber}
                      onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-gray-800/50 border border-purple-500/30 text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                      placeholder="123456789"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-300 mb-2 block">
                        Votre âge
                      </label>
                      <input
                        type="number"
                        required
                        min={vehicle.min_driver_age}
                        value={formData.driverAge}
                        onChange={(e) => setFormData({ ...formData, driverAge: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-3 rounded-2xl bg-gray-800/50 border border-purple-500/30 text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                      />
                      <p className="text-xs text-gray-500 mt-1">Min: {vehicle.min_driver_age} ans</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-300 mb-2 block">
                        Années de permis
                      </label>
                      <input
                        type="number"
                        required
                        min={vehicle.min_license_years}
                        value={formData.licenseYears}
                        onChange={(e) => setFormData({ ...formData, licenseYears: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-3 rounded-2xl bg-gray-800/50 border border-purple-500/30 text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                      />
                      <p className="text-xs text-gray-500 mt-1">Min: {vehicle.min_license_years} ans</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-900/30 border border-blue-500/30 rounded-2xl p-4">
                <div className="flex gap-3">
                  <Info className="text-blue-400 flex-shrink-0" size={20} />
                  <div className="text-sm text-blue-200">
                    <p className="font-semibold mb-1">Easygarage Approved</p>
                    <p>État des lieux photos et contrat envoyés automatiquement par email</p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={!pricing}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white py-4 rounded-full font-semibold text-lg hover:from-purple-700 hover:to-purple-800 transition-all shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <CreditCard size={20} />
                Payer {depositAmount}€ avec Stripe
              </button>

              <p className="text-center text-xs text-gray-500">
                Paiement sécurisé par Stripe
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
