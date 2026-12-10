import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
  useApiLoadingStatus,
  APILoadingStatus,
  type MapCameraChangedEvent,
} from '@vis.gl/react-google-maps';
import { User, Country } from '../types';
import { findNearbyBanksOrAgents } from '../geminiService';
import { ConciergeContext } from '../components/ConciergeDesk';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface NearbyHubProps {
  user: User;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
}

interface VerifiedPlace {
  id: string;
  name: string;
  address: string;
  location: { lat: number; lng: number };
  rating?: number;
  userRatingCount?: number;
  status?: string;
  mapsUri: string;
}

interface FallbackLinkItem {
  title: string;
  uri: string;
}

const CAPITAL_COORDS: Record<Country, { lat: number; lng: number }> = {
  Nigeria: { lat: 6.5244, lng: 3.3792 },
  Ghana: { lat: 5.6037, lng: -0.187 },
  Senegal: { lat: 14.7167, lng: -17.4677 },
};

const REGION_CODES: Record<Country, string> = {
  Nigeria: 'NG',
  Ghana: 'GH',
  Senegal: 'SN',
};

const CORRIDOR_PIN_STYLES: Record<
  Country,
  { bg: string; border: string; glyph: string; selectedBg: string; selectedBorder: string }
> = {
  Nigeria: {
    bg: '#047857',
    border: '#064E3B',
    glyph: '#FFFFFF',
    selectedBg: '#065F46',
    selectedBorder: '#F59E0B',
  },
  Ghana: {
    bg: '#B45309',
    border: '#78350F',
    glyph: '#FFFBEB',
    selectedBg: '#DC2626',
    selectedBorder: '#FACC15',
  },
  Senegal: {
    bg: '#047857',
    border: '#065F46',
    glyph: '#FEF08A',
    selectedBg: '#D97706',
    selectedBorder: '#DC2626',
  },
};

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

const isQuotaError = (err: unknown): boolean => {
  const msg = String((err as any)?.message || err || '');
  const status = String((err as any)?.status || (err as any)?.code || '');
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError') ||
    status === '429' ||
    status === 'OVER_QUERY_LIMIT' ||
    status === 'RESOURCE_EXHAUSTED'
  );
};

interface NearbyWorkspaceProps {
  user: User;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
  hasMapsKey: boolean;
  map: google.maps.Map | null;
  placesLib: google.maps.PlacesLibrary | null;
  coreLib: google.maps.CoreLibrary | null;
  apiStatus: APILoadingStatus;
}

const NearbyWorkspace: React.FC<NearbyWorkspaceProps> = ({
  user,
  onOpenConcierge,
  hasMapsKey,
  map,
  placesLib,
  coreLib,
  apiStatus,
}) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);
  const countryLabel = fr ? theme.corridorName.fr : theme.corridorName.en;
  const pinStyle = CORRIDOR_PIN_STYLES[user.country] || CORRIDOR_PIN_STYLES.Nigeria;

  const defaultQuery = fr
    ? 'Banques commerciales et agents cash à Dakar'
    : `Major commercial banks & ATMs in ${user.country}`;

  const [location, setLocation] = useState<{ lat: number; lng: number }>(
    CAPITAL_COORDS[user.country]
  );
  const [camera, setCamera] = useState<{ center: { lat: number; lng: number }; zoom: number }>({
    center: CAPITAL_COORDS[user.country],
    zoom: 12,
  });
  const [query, setQuery] = useState(defaultQuery);
  const [places, setPlaces] = useState<VerifiedPlace[]>([]);
  const [fallbackLinks, setFallbackLinks] = useState<FallbackLinkItem[]>([]);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const lastAutoSearchRef = useRef<string | null>(null);
  const inFlightKeyRef = useRef<string | null>(null);

  const selectedPlace = places.find((p) => p.id === selectedPlaceId) || null;

  // Reset corridor defaults when user switches country
  useEffect(() => {
    const capital = CAPITAL_COORDS[user.country];
    setLocation(capital);
    setCamera({ center: capital, zoom: 12 });
    setQuery(
      user.country === 'Senegal'
        ? 'Banques commerciales et agents cash à Dakar'
        : `Major commercial banks & ATMs in ${user.country}`
    );
    setPlaces([]);
    setFallbackLinks([]);
    setSelectedPlaceId(null);
    setSummaryText(null);
    setNotice(null);
    lastAutoSearchRef.current = null;
  }, [user.country]);

  const requestUserLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setNotice(
        fr
          ? 'La géolocalisation n’est pas disponible sur ce navigateur. Coordonnées de la capitale utilisées.'
          : `Geolocation is unavailable on this browser. Using ${user.country} capital coordinates.`
      );
      return;
    }

    setLocating(true);
    setNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(coords);
        setCamera({ center: coords, zoom: 14 });
        if (map) {
          map.panTo(coords);
          map.setZoom(14);
        }
        setLocating(false);
      },
      () => {
        const fallback = CAPITAL_COORDS[user.country];
        setLocation(fallback);
        setCamera({ center: fallback, zoom: 12 });
        setNotice(
          fr
            ? 'Autorisation GPS refusée. Coordonnées de Dakar utilisées par défaut.'
            : `Location permission declined. Using ${user.country} capital city coordinates.`
        );
        setLocating(false);
      },
      { timeout: 8000, maximumAge: 60000 }
    );
  }, [fr, map, user.country]);

  const handleCameraChanged = useCallback((ev: MapCameraChangedEvent) => {
    setCamera({
      center: ev.detail.center,
      zoom: ev.detail.zoom,
    });
  }, []);

  const fitMapToPlaces = useCallback(
    (found: VerifiedPlace[], origin: { lat: number; lng: number }) => {
      if (!map || found.length === 0) return;
      if (coreLib?.LatLngBounds) {
        const bounds = new coreLib.LatLngBounds();
        bounds.extend(origin);
        found.forEach((p) => bounds.extend(p.location));
        map.fitBounds(bounds, 56);
      } else {
        map.panTo(found[0].location);
        map.setZoom(13);
      }
    },
    [map, coreLib]
  );

  const runSearch = useCallback(
    async (specificQuery?: string, coordsOverride?: { lat: number; lng: number }) => {
      const searchQuery = (specificQuery ?? query).trim();
      if (!searchQuery) return;
      if (specificQuery) setQuery(specificQuery);

      const activeLocation = coordsOverride || location;
      const reqKey = `${user.country}:${activeLocation.lat.toFixed(3)},${activeLocation.lng.toFixed(3)}:${searchQuery}`;
      if (inFlightKeyRef.current === reqKey) return;
      inFlightKeyRef.current = reqKey;

      setLoading(true);
      setNotice(null);
      setSelectedPlaceId(null);

      let foundPlaces: VerifiedPlace[] = [];
      let placesLookupSucceeded = false;

      // 1. Primary live lookup via Google Maps Places API (New) Place.searchByText
      if (hasMapsKey && placesLib?.Place?.searchByText) {
        try {
          const request: google.maps.places.SearchByTextRequest = {
            textQuery: searchQuery,
            fields: [
              'id',
              'displayName',
              'formattedAddress',
              'location',
              'rating',
              'userRatingCount',
              'businessStatus',
              'googleMapsURI',
            ],
            locationBias: {
              center: activeLocation,
              radius: 15000,
            },
            language: fr ? 'fr' : 'en',
            region: REGION_CODES[user.country],
            maxResultCount: 10,
          };

          const response = await placesLib.Place.searchByText(request);
          const rawPlaces = Array.isArray(response?.places) ? response.places : [];
          placesLookupSucceeded = true;

          foundPlaces = rawPlaces
            .map((p): VerifiedPlace | null => {
              if (!p?.location) return null;
              const lat = typeof p.location.lat === 'function' ? p.location.lat() : Number((p.location as any).lat);
              const lng = typeof p.location.lng === 'function' ? p.location.lng() : Number((p.location as any).lng);
              if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

              const name =
                p.displayName ||
                (fr ? 'Point de Service Financier Vérifié' : 'Verified Financial Service Point');
              const fallbackDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                `${lat},${lng}`
              )}${p.id ? `&destination_place_id=${encodeURIComponent(p.id)}` : ''}`;

              return {
                id: p.id || `${lat}-${lng}-${name}`,
                name,
                address: p.formattedAddress || countryLabel,
                location: { lat, lng },
                rating: typeof p.rating === 'number' ? p.rating : undefined,
                userRatingCount:
                  typeof p.userRatingCount === 'number' ? p.userRatingCount : undefined,
                status: p.businessStatus || undefined,
                mapsUri: p.googleMapsURI || fallbackDirectionsUrl,
              };
            })
            .filter((item): item is VerifiedPlace => Boolean(item));

          setPlaces(foundPlaces);
          setFallbackLinks([]);
          if (foundPlaces.length > 0) {
            fitMapToPlaces(foundPlaces, activeLocation);
          } else {
            setSummaryText(null);
            setNotice(
              fr
                ? 'Aucun établissement trouvé dans ce rayon. Essayez une requête plus large ou une autre ville.'
                : 'No matching branches or agents found in this area. Try a broader query or another neighborhood.'
            );
          }
        } catch (err) {
          console.error('Google Maps Places search error:', err);
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
        }
      }

      setLoading(false);

      if (placesLookupSucceeded && foundPlaces.length === 0) {
        inFlightKeyRef.current = null;
        return;
      }

      // 2. Server-side AI Area Summary (strictly grounded in the live Google Maps places above,
      //    or resilient server grounding fallback if Places API wasn't available).
      setSummaryLoading(true);
      try {
        const verifiedInput = foundPlaces.map((p) => ({
          name: p.name,
          address: p.address,
          rating: p.rating,
          userRatingCount: p.userRatingCount,
          status: p.status,
          mapsUri: p.mapsUri,
        }));

        const res = await findNearbyBanksOrAgents(
          activeLocation,
          searchQuery,
          user.country,
          verifiedInput.length > 0 ? verifiedInput : undefined
        );

        setSummaryText(res.text || null);

        if (foundPlaces.length === 0 && Array.isArray(res.grounding) && res.grounding.length > 0) {
          const links: FallbackLinkItem[] = res.grounding
            .filter((chunk: any) => chunk?.maps?.uri)
            .map((chunk: any) => ({
              title:
                chunk.maps.title ||
                (fr ? 'Point de Service Financier Vérifié' : 'Verified Financial Service Point'),
              uri: chunk.maps.uri,
            }));
          setFallbackLinks(links);
        }
      } catch (err) {
        console.error('Area summary error:', err);
        if (foundPlaces.length === 0) {
          setNotice(
            fr
              ? 'Impossible de joindre le service de recherche pour le moment. Veuillez réessayer.'
              : 'Unable to reach location lookup right now. Please try again.'
          );
        }
      } finally {
        setSummaryLoading(false);
        inFlightKeyRef.current = null;
      }
    },
    [query, location, user.country, hasMapsKey, placesLib, fr, countryLabel, fitMapToPlaces]
  );

  // Trigger a single initial lookup per corridor once the Places library is ready
  const initialKey = `${user.country}:${Boolean(placesLib)}:${hasMapsKey}`;
  useEffect(() => {
    if (!hasMapsKey || !placesLib) return;
    if (lastAutoSearchRef.current === initialKey) return;
    lastAutoSearchRef.current = initialKey;
    const initialQuery =
      user.country === 'Senegal'
        ? 'Banques commerciales et agents cash à Dakar'
        : `Major commercial banks & ATMs in ${user.country}`;
    void runSearch(initialQuery, CAPITAL_COORDS[user.country]);
  }, [initialKey, hasMapsKey, placesLib, user.country, runSearch]);

  const handleSelectPlace = (place: VerifiedPlace) => {
    setSelectedPlaceId(place.id);
    if (map) {
      map.panTo(place.location);
      const currentZoom = map.getZoom() ?? 12;
      if (currentZoom < 15) map.setZoom(15);
    }
  };

  const quickFilters = fr
    ? [
        'Banques commerciales à Dakar, Sénégal',
        'Distributeurs automatiques (GAB) 24/7 à Dakar',
        'Agents Wave & Orange Money à Dakar',
        'Bureaux de change agréés à Dakar',
      ]
    : [
        `Commercial banks in ${user.country}`,
        `24/7 ATM cash points in ${user.country}`,
        `Mobile money agents in ${user.country}`,
        `Foreign exchange bureaus in ${user.country}`,
      ];

  const mapsLoadFailed =
    !hasMapsKey ||
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold ${theme.primaryText}`}>
            {fr ? 'Localisateur d’Agences & Points Cash Vérifiés' : 'Verified Branch & Cash Agent Locator'} · {countryLabel}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mt-1">
            {fr ? 'Hub Financier à Proximité' : 'Nearby Financial Hub'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {fr
              ? 'Trouvez des agences bancaires fiables, GAB et partenaires dépôt / retrait sur la carte interactive.'
              : 'Find trusted bank branches, ATMs, and verified cash-in / cash-out partners on the live interactive map.'}
          </p>
        </div>
        {onOpenConcierge && (
          <button
            onClick={() =>
              onOpenConcierge({
                topic: fr ? 'Assistance Agences & Points Cash' : 'Cash Agent & Branch Assistance',
              })
            }
            className={`self-start md:self-auto px-4 py-2.5 ${theme.softBg} ${theme.softHover} ${theme.primaryText} border ${theme.softBorder} rounded-xl font-bold text-xs transition-all`}
          >
            {fr ? 'Besoin d’aide pour un retrait ?' : 'Need Cash-Out Help?'}
          </button>
        )}
      </header>

      <div className="relative overflow-hidden bg-white p-6 md:p-8 rounded-3xl border border-[#EAE4D8] shadow-sm space-y-6">
        <div className="absolute top-0 left-0 right-0 h-1" style={{ background: theme.topStripeGradient }} />

        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              placeholder={
                fr
                  ? 'Rechercher agences, GAB ou agents partenaires Zynctra...'
                  : 'Search branches, ATMs, or Zynctra partner agents...'
              }
              className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-2xl pl-12 pr-4 py-4 text-sm font-semibold text-slate-800 ${theme.ringFocus} focus:bg-white outline-none transition-all`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runSearch()}
            />
          </div>
          <div className="flex gap-2.5 shrink-0">
            <button
              type="button"
              onClick={requestUserLocation}
              disabled={locating}
              className="px-4 py-4 rounded-2xl bg-[#FAF8F4] hover:bg-[#F3EFE6] border border-[#E5DFD3] text-slate-700 font-bold text-xs transition-all flex items-center gap-2 disabled:opacity-50"
              title={fr ? 'Centrer sur ma position GPS' : 'Center on my GPS location'}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
              </svg>
              <span>{locating ? (fr ? 'GPS...' : 'Locating...') : fr ? 'Ma Position' : 'My Location'}</span>
            </button>
            <button
              type="button"
              onClick={() => runSearch()}
              disabled={loading}
              className={`${theme.primaryBg} ${theme.primaryHover} text-white px-7 py-4 rounded-2xl font-bold text-xs shadow-md transition-all disabled:opacity-50`}
            >
              {loading
                ? fr
                  ? 'Recherche en cours...'
                  : 'Searching Maps...'
                : fr
                ? 'Rechercher à Proximité'
                : 'Search Nearby'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {quickFilters.map((qf) => (
            <button
              key={qf}
              type="button"
              onClick={() => runSearch(qf)}
              className={`px-3.5 py-2 rounded-xl bg-[#FAF8F4] ${theme.softHover} border border-[#EAE4D8] text-xs font-semibold text-slate-700 transition-all`}
            >
              {qf}
            </button>
          ))}
        </div>

        {notice && (
          <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-xl">
            {notice}
          </p>
        )}

        {/* Live Interactive Google Map */}
        <div className="rounded-2xl overflow-hidden border border-[#EAE4D8] bg-[#FAF8F4] relative">
          {mapsLoadFailed ? (
            <div className="h-[360px] flex flex-col items-center justify-center text-center p-6 space-y-2">
              <p className="font-bold text-slate-800 text-sm">
                {fr
                  ? 'La carte interactive est temporairement indisponible.'
                  : 'Interactive map is temporarily unavailable.'}
              </p>
              <p className="text-xs text-slate-500 max-w-md">
                {fr
                  ? 'Vous pouvez toujours utiliser la recherche ci-dessus pour obtenir les recommandations et liens d’itinéraire vérifiés.'
                  : 'You can still use the search above to retrieve verified area summaries and directions links.'}
              </p>
            </div>
          ) : (
            <div className="h-[420px] md:h-[460px] w-full">
              <GoogleMap
                center={camera.center}
                zoom={camera.zoom}
                onCameraChanged={handleCameraChanged}
                mapId="DEMO_MAP_ID"
                gestureHandling="greedy"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                className="w-full h-full"
              >
                {/* Active search anchor / user position */}
                <AdvancedMarker
                  position={location}
                  title={fr ? 'Votre position de référence' : 'Your reference location'}
                >
                  <div className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-md ring-4 ring-blue-500/25" />
                </AdvancedMarker>

                {/* Verified Google Maps Places markers */}
                {places.map((place, index) => {
                  const isSelected = place.id === selectedPlaceId;
                  return (
                    <AdvancedMarker
                      key={place.id}
                      position={place.location}
                      title={place.name}
                      zIndex={isSelected ? 50 : 10 + index}
                      onClick={() => handleSelectPlace(place)}
                    >
                      <Pin
                        background={isSelected ? pinStyle.selectedBg : pinStyle.bg}
                        borderColor={isSelected ? pinStyle.selectedBorder : pinStyle.border}
                        glyphColor={pinStyle.glyph}
                        scale={isSelected ? 1.25 : 1}
                      />
                    </AdvancedMarker>
                  );
                })}

                {selectedPlace && (
                  <InfoWindow
                    position={selectedPlace.location}
                    pixelOffset={[0, -34]}
                    onCloseClick={() => setSelectedPlaceId(null)}
                  >
                    <div className="max-w-[240px] p-1 space-y-1.5 text-slate-900">
                      <p className="font-bold text-sm leading-snug">{selectedPlace.name}</p>
                      <p className="text-xs text-slate-600 leading-snug">{selectedPlace.address}</p>
                      {typeof selectedPlace.rating === 'number' && (
                        <p className="text-xs font-semibold text-amber-700">
                          ★ {selectedPlace.rating.toFixed(1)}
                          {selectedPlace.userRatingCount ? ` (${selectedPlace.userRatingCount})` : ''}
                        </p>
                      )}
                      <a
                        href={selectedPlace.mapsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-1 text-xs font-bold text-emerald-700 hover:underline"
                      >
                        {fr ? 'Ouvrir l’itinéraire sur Google Maps →' : 'Open directions in Google Maps →'}
                      </a>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </div>
          )}
        </div>

        {/* Area Summary + Verified Locations */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start pt-2">
          <div className="xl:col-span-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-slate-900">
              {fr ? 'Résumé de la Zone' : 'Area Summary'}
            </h3>
            {summaryLoading ? (
              <div className={`relative overflow-hidden bg-gradient-to-br ${theme.heroGradient} p-6 rounded-2xl text-white text-sm space-y-2`}>
                <div className="absolute top-0 left-0 right-0 h-1" style={{ background: theme.topStripeGradient }} />
                <p className="font-semibold">
                  {fr ? 'Synthèse des emplacements vérifiés...' : 'Summarizing verified nearby locations...'}
                </p>
              </div>
            ) : summaryText ? (
              <div className={`relative overflow-hidden bg-gradient-to-br ${theme.heroGradient} p-6 rounded-2xl text-white text-sm leading-relaxed space-y-4`}>
                <div className="absolute top-0 left-0 right-0 h-1" style={{ background: theme.topStripeGradient }} />
                <div className="whitespace-pre-wrap">{summaryText}</div>
                <button
                  type="button"
                  onClick={() => setSummaryText(null)}
                  className={`text-xs font-semibold ${theme.heroLabelText} hover:underline`}
                >
                  {fr ? 'Effacer le résumé' : 'Clear Summary'}
                </button>
              </div>
            ) : (
              <div className="py-12 px-6 rounded-2xl bg-[#FAF8F4] border border-dashed border-[#E2DACB] text-center space-y-2">
                <p className="font-semibold text-sm text-slate-700">
                  {fr ? 'Aucune synthèse affichée' : 'No summary displayed'}
                </p>
                <p className="text-xs text-slate-500">
                  {fr
                    ? 'Choisissez un filtre rapide ci-dessus ou recherchez un quartier.'
                    : 'Pick a quick filter above or search any neighborhood.'}
                </p>
              </div>
            )}
          </div>

          <div className="xl:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {fr ? 'Emplacements Vérifiés' : 'Verified Locations'}
              </h3>
              {places.length > 0 && (
                <span className="text-xs font-semibold text-slate-500">
                  {places.length} {fr ? 'résultats sur la carte' : 'pinned on map'}
                </span>
              )}
            </div>

            {places.length > 0 ? (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1 luxury-scrollbar">
                {places.map((place) => {
                  const isSelected = place.id === selectedPlaceId;
                  return (
                    <div
                      key={place.id}
                      onClick={() => handleSelectPlace(place)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectPlace(place);
                        }
                      }}
                      className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer ${
                        isSelected
                          ? `bg-white ${theme.softBorder} ring-2 ring-emerald-500/20 shadow-md`
                          : 'bg-[#FAF8F4] border-[#EAE4D8] hover:border-slate-300'
                      }`}
                    >
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-900 text-base">{place.name}</h4>
                        <p className="text-xs text-slate-600">{place.address}</p>
                        <div className="flex flex-wrap items-center gap-3 pt-0.5">
                          <span className={`text-xs ${theme.primaryText} font-semibold`}>
                            {place.status === 'OPERATIONAL'
                              ? fr
                                ? 'Opérationnel · Google Maps'
                                : 'Operational · Google Maps'
                              : fr
                              ? 'Emplacement Vérifié'
                              : 'Verified Location'}
                          </span>
                          {typeof place.rating === 'number' && (
                            <span className="text-xs font-semibold text-amber-700">
                              ★ {place.rating.toFixed(1)}
                              {place.userRatingCount ? ` (${place.userRatingCount})` : ''}
                            </span>
                          )}
                        </div>
                      </div>
                      <a
                        href={place.mapsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className={`px-5 py-2.5 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs text-center transition-all shrink-0`}
                      >
                        {fr ? 'Itinéraire' : 'Open Directions'}
                      </a>
                    </div>
                  );
                })}
              </div>
            ) : fallbackLinks.length > 0 ? (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1 luxury-scrollbar">
                {fallbackLinks.map((item, i) => (
                  <div
                    key={i}
                    className="bg-[#FAF8F4] p-5 rounded-2xl border border-[#EAE4D8] hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-900 text-base">{item.title}</h4>
                      <p className={`text-xs ${theme.primaryText} font-medium`}>
                        {fr ? 'Référence Régionale Vérifiée' : 'Verified Regional Reference'}
                      </p>
                    </div>
                    <a
                      href={item.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`px-5 py-2.5 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs text-center transition-all shrink-0`}
                    >
                      {fr ? 'Ouvrir le lien' : 'Open Link'}
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 px-6 rounded-2xl bg-[#FAF8F4] border border-dashed border-[#E2DACB] text-center space-y-2">
                <p className="font-semibold text-sm text-slate-700">
                  {loading
                    ? fr
                      ? 'Chargement des agences et points cash...'
                      : 'Loading nearby branches and cash points...'
                    : fr
                    ? 'Les points vérifiés apparaîtront ici'
                    : 'Verified pins will appear here'}
                </p>
                <p className="text-xs text-slate-500">
                  {fr
                    ? 'Appuyez sur Rechercher à Proximité pour découvrir les banques et agents ouverts.'
                    : 'Tap Search Nearby to discover open banks and agents.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ConnectedNearbyWorkspace: React.FC<NearbyHubProps> = ({ user, onOpenConcierge }) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const coreLib = useMapsLibrary('core');
  const apiStatus = useApiLoadingStatus();

  return (
    <NearbyWorkspace
      user={user}
      onOpenConcierge={onOpenConcierge}
      hasMapsKey={true}
      map={map}
      placesLib={placesLib}
      coreLib={coreLib}
      apiStatus={apiStatus}
    />
  );
};

const NearbyHub: React.FC<NearbyHubProps> = ({ user, onOpenConcierge }) => {
  const hasMapsKey = Boolean(MAPS_API_KEY);
  const fr = isFrench(user.country);

  if (!hasMapsKey) {
    return (
      <NearbyWorkspace
        user={user}
        onOpenConcierge={onOpenConcierge}
        hasMapsKey={false}
        map={null}
        placesLib={null}
        coreLib={null}
        apiStatus={APILoadingStatus.FAILED}
      />
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['places', 'marker']}
      language={fr ? 'fr' : 'en'}
      region={REGION_CODES[user.country]}
    >
      <ConnectedNearbyWorkspace user={user} onOpenConcierge={onOpenConcierge} />
    </APIProvider>
  );
};

export default NearbyHub;
