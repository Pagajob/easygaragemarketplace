import { useState } from 'react';
import { Vehicle } from './types/vehicle';
import Marketplace from './components/Marketplace';
import VehicleDetail from './components/VehicleDetail';
import OwnerProfile from './components/OwnerProfile';
import BookingModal, { BookingFormData } from './components/BookingModal';

type View =
  | { type: 'marketplace' }
  | { type: 'vehicle'; vehicle: Vehicle }
  | { type: 'owner'; ownerName: string }
  | { type: 'booking'; vehicle: Vehicle };

function App() {
  const [view, setView] = useState<View>({ type: 'marketplace' });

  const handleVehicleClick = (vehicle: Vehicle) => {
    setView({ type: 'vehicle', vehicle });
  };

  const handleOwnerClick = (ownerName: string) => {
    setView({ type: 'owner', ownerName });
  };

  const handleBookClick = (vehicle: Vehicle) => {
    setView({ type: 'booking', vehicle });
  };

  const handleBookingSubmit = (bookingData: BookingFormData) => {
    const vehicle = view.type === 'booking' ? view.vehicle : null;
    if (!vehicle) return;

    const startDate = new Date(bookingData.startDate);
    const endDate = new Date(bookingData.endDate);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const amount = days * vehicle.price_24h;

    alert(
      `Réservation confirmée!\n\n` +
      `Véhicule: ${vehicle.make} ${vehicle.model}\n` +
      `Client: ${bookingData.customerName}\n` +
      `Email: ${bookingData.customerEmail}\n` +
      `Durée: ${days} jours\n` +
      `Montant: ${amount}€\n\n` +
      `Vous allez être redirigé vers Stripe pour le paiement.\n` +
      `L'état des lieux photos et le contrat seront envoyés à ${bookingData.customerEmail}`
    );

    setView({ type: 'marketplace' });
  };

  const handleCloseBooking = () => {
    if (view.type === 'booking') {
      setView({ type: 'vehicle', vehicle: view.vehicle });
    }
  };

  const handleBackToMarketplace = () => {
    setView({ type: 'marketplace' });
  };

  return (
    <div className="min-h-screen">
      {view.type === 'marketplace' && (
        <Marketplace
          onVehicleClick={handleVehicleClick}
          onOwnerClick={handleOwnerClick}
        />
      )}

      {view.type === 'vehicle' && (
        <VehicleDetail
          vehicle={view.vehicle}
          onBack={handleBackToMarketplace}
          onBook={() => handleBookClick(view.vehicle)}
        />
      )}

      {view.type === 'owner' && (
        <OwnerProfile
          ownerName={view.ownerName}
          onVehicleClick={handleVehicleClick}
          onBack={handleBackToMarketplace}
        />
      )}

      {view.type === 'booking' && (
        <BookingModal
          vehicle={view.vehicle}
          onClose={handleCloseBooking}
          onSubmit={handleBookingSubmit}
        />
      )}
    </div>
  );
}

export default App;
