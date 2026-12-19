import * as Location from 'expo-location';
import { formatGeocode, getCurrentAddress } from '../src/services/location';

jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}));

beforeEach(() => jest.clearAllMocks());

describe('getCurrentAddress', () => {
  it('handles a denied permission without reading the location', async () => {
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied', canAskAgain: false });

    await expect(getCurrentAddress()).resolves.toEqual({ status: 'denied', canAskAgain: false });
    expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
  });

  it('reports when location services are off', async () => {
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true });
    Location.hasServicesEnabledAsync.mockResolvedValue(false);

    await expect(getCurrentAddress()).resolves.toEqual({ status: 'services-off' });
  });

  it('returns coordinates and a readable address when granted', async () => {
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true });
    Location.hasServicesEnabledAsync.mockResolvedValue(true);
    Location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 10.3157, longitude: 123.8854 } });
    Location.reverseGeocodeAsync.mockResolvedValue([
      { streetNumber: '12', street: 'Colon St', district: 'Pari-an', city: 'Cebu City', region: 'Central Visayas' },
    ]);

    await expect(getCurrentAddress()).resolves.toEqual({
      status: 'ok',
      coords: { latitude: 10.3157, longitude: 123.8854 },
      address: '12 Colon St, Pari-an, Cebu City, Central Visayas',
    });
  });

  it('still returns coordinates when reverse geocoding fails', async () => {
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.hasServicesEnabledAsync.mockResolvedValue(true);
    Location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 1, longitude: 2 } });
    Location.reverseGeocodeAsync.mockRejectedValue(new Error('offline'));

    const result = await getCurrentAddress();
    expect(result).toEqual({ status: 'ok', coords: { latitude: 1, longitude: 2 }, address: '' });
  });

  it('never throws', async () => {
    Location.requestForegroundPermissionsAsync.mockRejectedValue(new Error('boom'));
    await expect(getCurrentAddress()).resolves.toEqual({ status: 'error', message: 'boom' });
  });
});

it('formatGeocode drops empty and duplicate parts', () => {
  expect(formatGeocode({ name: 'Cebu City', city: 'Cebu City', region: 'Central Visayas' })).toBe(
    'Cebu City, Central Visayas',
  );
  expect(formatGeocode(null)).toBe('');
});
