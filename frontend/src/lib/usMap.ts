// Approximate state centers. Alaska and Hawaii are placed in the lower-left
// corner, as is usual on US maps.
const states: Record<string, { name: string; lat: number; lon: number }> = {
  AL: { name: "alabama", lat: 32.8, lon: -86.8 },
  AK: { name: "alaska", lat: 26.5, lon: -119 },
  AZ: { name: "arizona", lat: 34.3, lon: -111.7 },
  AR: { name: "arkansas", lat: 34.8, lon: -92.4 },
  CA: { name: "california", lat: 37.2, lon: -119.5 },
  CO: { name: "colorado", lat: 39, lon: -105.5 },
  CT: { name: "connecticut", lat: 41.6, lon: -72.7 },
  DE: { name: "delaware", lat: 39, lon: -75.5 },
  DC: { name: "district of columbia", lat: 38.9, lon: -77 },
  FL: { name: "florida", lat: 28.6, lon: -82.4 },
  GA: { name: "georgia", lat: 32.6, lon: -83.4 },
  HI: { name: "hawaii", lat: 25.5, lon: -114 },
  ID: { name: "idaho", lat: 44.4, lon: -114.6 },
  IL: { name: "illinois", lat: 40, lon: -89.2 },
  IN: { name: "indiana", lat: 39.9, lon: -86.3 },
  IA: { name: "iowa", lat: 42.1, lon: -93.5 },
  KS: { name: "kansas", lat: 38.5, lon: -98.4 },
  KY: { name: "kentucky", lat: 37.5, lon: -85.3 },
  LA: { name: "louisiana", lat: 31, lon: -92 },
  ME: { name: "maine", lat: 45.4, lon: -69.2 },
  MD: { name: "maryland", lat: 39.1, lon: -76.8 },
  MA: { name: "massachusetts", lat: 42.3, lon: -71.8 },
  MI: { name: "michigan", lat: 44.3, lon: -85.4 },
  MN: { name: "minnesota", lat: 46.3, lon: -94.3 },
  MS: { name: "mississippi", lat: 32.7, lon: -89.7 },
  MO: { name: "missouri", lat: 38.4, lon: -92.5 },
  MT: { name: "montana", lat: 47, lon: -109.6 },
  NE: { name: "nebraska", lat: 41.5, lon: -99.8 },
  NV: { name: "nevada", lat: 39.3, lon: -116.6 },
  NH: { name: "new hampshire", lat: 43.7, lon: -71.6 },
  NJ: { name: "new jersey", lat: 40.2, lon: -74.7 },
  NM: { name: "new mexico", lat: 34.4, lon: -106.1 },
  NY: { name: "new york", lat: 42.9, lon: -75.5 },
  NC: { name: "north carolina", lat: 35.6, lon: -79.4 },
  ND: { name: "north dakota", lat: 47.5, lon: -100.5 },
  OH: { name: "ohio", lat: 40.3, lon: -82.8 },
  OK: { name: "oklahoma", lat: 35.6, lon: -97.5 },
  OR: { name: "oregon", lat: 43.9, lon: -120.6 },
  PA: { name: "pennsylvania", lat: 40.9, lon: -77.8 },
  RI: { name: "rhode island", lat: 41.7, lon: -71.6 },
  SC: { name: "south carolina", lat: 33.9, lon: -80.9 },
  SD: { name: "south dakota", lat: 44.4, lon: -100.2 },
  TN: { name: "tennessee", lat: 35.9, lon: -86.4 },
  TX: { name: "texas", lat: 31.5, lon: -99.3 },
  UT: { name: "utah", lat: 39.3, lon: -111.7 },
  VT: { name: "vermont", lat: 44.1, lon: -72.7 },
  VA: { name: "virginia", lat: 37.5, lon: -78.9 },
  WA: { name: "washington", lat: 47.4, lon: -120.4 },
  WV: { name: "west virginia", lat: 38.6, lon: -80.6 },
  WI: { name: "wisconsin", lat: 44.6, lon: -90 },
  WY: { name: "wyoming", lat: 43, lon: -107.6 },
};

function findState(input: string) {
  const s = input.trim();
  return states[s.toUpperCase()] ?? Object.values(states).find((st) => st.name === s.toLowerCase());
}

export interface CityCount { city: string; state: string; count: number; }
export interface MapPin extends CityCount { x: number; y: number; }

// Positions are approximate: cities are spread around the center of their state.
export function toMapPins(locations: CityCount[]): MapPin[] {
  const seen = new Map<string, number>();
  return locations.flatMap((loc) => {
    const st = findState(loc.state);
    if (!st) return [];
    const n = seen.get(st.name) ?? 0;
    seen.set(st.name, n + 1);
    const angle = n * 2.4;
    const radius = n === 0 ? 0 : 1.5 + Math.sqrt(n) * 1.2;
    return [{
      ...loc,
      x: 8 + ((st.lon + 124.7) / 57.8) * 80 + Math.cos(angle) * radius,
      y: 18 + ((49 - st.lat) / 24.5) * 64 + Math.sin(angle) * radius * 2,
    }];
  });
}
