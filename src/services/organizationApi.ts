export interface Organization {
  _id: string;
  name: string;
  siret?: string;
  address?: string;
  logo_url?: string;
  currency?: string;
  subscription_plan?: string;
  subscription_start_date?: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  stripe_session_id?: string;
  vehicles_count?: number;
  reservations_count_month?: number;
  pdf_count_month?: number;
  owner_email?: string;
}

const BASE_URL = 'https://app.base44.com/api/apps/68da84aca844db7bb5ada5ae/entities/Organization';
const API_KEY = '0f5c5232d1af4e32ae3122780c3ec973';

let organizationsCache: Organization[] | null = null;

export async function fetchOrganizations(): Promise<Organization[]> {
  if (organizationsCache) {
    return organizationsCache;
  }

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

    organizationsCache = await response.json();
    return organizationsCache || [];
  } catch (error) {
    console.error('Error fetching organizations:', error);
    return [];
  }
}

export async function getOrganizationById(orgId: string): Promise<Organization | null> {
  try {
    const organizations = await fetchOrganizations();
    return organizations.find(org => org._id === orgId) || null;
  } catch (error) {
    console.error('Error fetching organization:', error);
    return null;
  }
}

export async function getOrganizationName(orgId: string): Promise<string> {
  const org = await getOrganizationById(orgId);
  return org?.name || 'Garage';
}
