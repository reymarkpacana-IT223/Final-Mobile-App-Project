import * as Location from 'expo-location';

export function formatGeocode(place) {
  if (!place) return '';
  const street = [place.streetNumber, place.street].filter(Boolean).join(' ');
  return [place.name !== street ? place.name : null, street, place.district, place.city, place.region]
    .filter(Boolean)
    .filter((part, i, all) => all.indexOf(part) === i) // drop duplicates
    .join(', ');
}

/**
 * Asks for location permission and reads the current position.
 * Never throws; returns one of:
 *   { status: 'ok', coords: { latitude, longitude }, address }
 *   { status: 'denied', canAskAgain }   – user said no
 *   { status: 'services-off' }          – GPS / location services are off
 *   { status: 'error', message }
 */
export async function getCurrentAddress() {
  try {
    const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return { status: 'denied', canAskAgain };

    const servicesOn = await Location.hasServicesEnabledAsync();
    if (!servicesOn) return { status: 'services-off' };

    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const coords = { latitude: position.coords.latitude, longitude: position.coords.longitude };

    let address = '';
    try {
      const [place] = await Location.reverseGeocodeAsync(coords);
      address = formatGeocode(place);
    } catch {
      // Reverse geocoding can fail (no internet / not supported); coordinates are still useful.
    }
    return { status: 'ok', coords, address };
  } catch (e) {
    return { status: 'error', message: e?.message || 'Could not get your location.' };
  }
}
