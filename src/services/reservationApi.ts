import { Reservation } from '../types/vehicle';

const BASE_URL = 'https://app.base44.com/api/apps/68da84aca844db7bb5ada5ae/entities/Reservation';
const API_KEY = '0f5c5232d1af4e32ae3122780c3ec973';

export async function fetchReservations(): Promise<Reservation[]> {
  try {
    const response = await fetch(BASE_URL, {
      headers: {
        'api_key': API_KEY,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching reservations:', error);
    return [];
  }
}

export async function fetchReservationsByVehicle(vehicleId: string): Promise<Reservation[]> {
  try {
    const reservations = await fetchReservations();
    return reservations.filter(
      reservation =>
        reservation.vehicle_id === vehicleId &&
        reservation.status !== 'cancelled'
    );
  } catch (error) {
    console.error('Error fetching reservations by vehicle:', error);
    return [];
  }
}

export async function createReservation(reservationData: Partial<Reservation>): Promise<Reservation | null> {
  try {
    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'api_key': API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(reservationData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating reservation:', error);
    return null;
  }
}

export function getBlockedDates(reservations: Reservation[]): Date[] {
  const blockedDates: Date[] = [];

  reservations.forEach(reservation => {
    const startDate = new Date(reservation.start_date);
    const endDate = new Date(reservation.end_date);

    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      blockedDates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
  });

  return blockedDates;
}

export function isDateBlocked(date: Date, blockedDates: Date[]): boolean {
  return blockedDates.some(
    blockedDate =>
      blockedDate.getFullYear() === date.getFullYear() &&
      blockedDate.getMonth() === date.getMonth() &&
      blockedDate.getDate() === date.getDate()
  );
}

export function isWeekendPack(startDate: string, endDate: string): boolean {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const isFriday = start.getDay() === 5;
  const isSunday = end.getDay() === 0;
  const is48Hours = diffDays === 2;

  return isFriday && isSunday && is48Hours;
}

export function calculateDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function calculateDiscount(days: number): number {
  if (days === 1) return 0;
  if (days === 2) return 0.05;
  if (days >= 3 && days <= 5) return 0.15;
  if (days >= 6 && days <= 9) return 0.20;
  if (days >= 10 && days <= 15) return 0.20;
  if (days >= 16 && days <= 25) return 0.25;
  if (days >= 26 && days <= 30) return 0.30;
  if (days >= 31) return 0.35;
  return 0;
}

export function calculatePrice(
  startDate: string,
  endDate: string,
  priceDay: number,
  priceWeekend: number
): { total: number; discount: number; isWeekend: boolean } {
  if (isWeekendPack(startDate, endDate)) {
    return {
      total: priceWeekend,
      discount: 0,
      isWeekend: true
    };
  }

  const days = calculateDays(startDate, endDate);
  const discount = calculateDiscount(days);
  const basePrice = days * priceDay;
  const total = basePrice * (1 - discount);

  return {
    total: Math.round(total * 100) / 100,
    discount: Math.round(discount * 100),
    isWeekend: false
  };
}
