import { Vehicle } from '../types/vehicle';
import { getOrganizationName } from './organizationApi';

const BASE_URL = 'https://app.base44.com/api/apps/68da84aca844db7bb5ada5ae/entities/Vehicle';
const API_KEY = '0f5c5232d1af4e32ae3122780c3ec973';

export async function fetchMarketplaceVehicles(): Promise<Vehicle[]> {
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

    const data = await response.json();
    const vehicles = data.filter((vehicle: Vehicle) => vehicle.published_on_marketplace === true);

    const vehiclesWithOrgNames = await Promise.all(
      vehicles.map(async (vehicle: Vehicle) => {
        const orgName = await getOrganizationName(vehicle.organization_id);
        return { ...vehicle, organization_name: orgName };
      })
    );

    return vehiclesWithOrgNames;
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    return [];
  }
}

export async function fetchVehicleById(id: string): Promise<Vehicle | null> {
  try {
    const response = await fetch(`${BASE_URL}/${id}`, {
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
    console.error('Error fetching vehicle:', error);
    return null;
  }
}

export async function fetchVehiclesByOrganization(organizationName: string): Promise<Vehicle[]> {
  try {
    const vehicles = await fetchMarketplaceVehicles();
    return vehicles.filter(vehicle => vehicle.organization_name === organizationName);
  } catch (error) {
    console.error('Error fetching vehicles by organization:', error);
    return [];
  }
}

export async function searchVehicles(filters: {
  city?: string;
  make?: string;
  minPrice?: number;
  maxPrice?: number;
}): Promise<Vehicle[]> {
  try {
    const vehicles = await fetchMarketplaceVehicles();

    return vehicles.filter(vehicle => {
      if (filters.city && vehicle.marketplace_city !== filters.city) return false;
      if (filters.make && vehicle.make !== filters.make) return false;
      if (filters.minPrice && vehicle.price_24h < filters.minPrice) return false;
      if (filters.maxPrice && vehicle.price_24h > filters.maxPrice) return false;
      return true;
    });
  } catch (error) {
    console.error('Error searching vehicles:', error);
    return [];
  }
}
