import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { findNearbyBanksOrAgents } from '../geminiService';
import { ConciergeContext } from '../components/ConciergeDesk';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface NearbyHubProps {
  user: User;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
}

const NearbyHub: React.FC<NearbyHubProps> = ({ user, onOpenConcierge }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);
  const countryLabel = fr ? theme.corridorName.fr : theme.corridorName.en;

  const defaultQuery = fr
    ? 'Principales banques commerciales et agents cash au Sénégal'
    : `Major commercial banks & cash agents in ${user.country}`;

  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [query, setQuery] = useState(defaultQuery);
  const [results, setResults] = useState<{ text: string; grounding: any } | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setQuery(
      user.country === 'Senegal'
        ? 'Principales banques commerciales et agents cash au Sénégal'
        : `Major commercial banks & cash agents in ${user.country}`
    );
    setResults(null);

    const fallbacks = {
      Nigeria: { lat: 6.5244, lng: 3.3792 },
      Ghana: { lat: 5.6037, lng: -0.187 },
      Senegal: { lat: 14.7167, lng: -17.4677 },
    };
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {
          setLocation(fallbacks[user.country]);
          setNotice(
            user.country === 'Senegal'
              ? 'Coordonnées de la capitale (Dakar) utilisées par défaut.'
              : `Using ${user.country} capital city coordinates.`
          );
        }
      );
    } else {
      setLocation(fallbacks[user.country]);
    }
  }, [user.country]);

  const handleSearch = async (specificQuery?: string) => {
    const searchQuery = specificQuery || query;
    if (specificQuery) setQuery(specificQuery);
    if (!location) {
      setNotice(fr ? 'Acquisition de votre position régionale...' : 'Acquiring regional location...');
      return;
    }
    setLoading(true);
    setNotice(null);
    try {
      const prompt = fr ? `${searchQuery}. Réponds uniquement en français.` : searchQuery;
      const res = await findNearbyBanksOrAgents(location, prompt);
      setResults(res);
    } catch {
      setNotice(
        fr
          ? 'Impossible de joindre la recherche cartographique pour le moment. Veuillez réessayer.'
          : 'Unable to reach maps lookup right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const quickFilters = fr
    ? [
        'Banques commerciales au Sénégal',
        'Distributeurs automatiques (GAB) 24/7 à Dakar',
        'Agents Wave & Orange Money au Sénégal',
        'Bureaux de change agréés au Sénégal',
      ]
    : [
        `Commercial banks in ${user.country}`,
        `24/7 ATM cash points in ${user.country}`,
        `Mobile money agents in ${user.country}`,
        `Foreign exchange bureaus in ${user.country}`,
      ];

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
              ? 'Trouvez des agences bancaires fiables, GAB et partenaires dépôt / retrait près de chez vous.'
              : 'Find trusted bank branches, ATMs, and verified cash-in / cash-out partners near you.'}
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
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button
            onClick={() => handleSearch()}
            disabled={loading}
            className={`${theme.primaryBg} ${theme.primaryHover} text-white px-8 py-4 rounded-2xl font-bold text-xs shadow-md transition-all disabled:opacity-50`}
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

        <div className="flex flex-wrap gap-2">
          {quickFilters.map(qf => (
            <button
              key={qf}
              onClick={() => handleSearch(qf)}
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

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start pt-2">
          <div className="xl:col-span-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-slate-900">
              {fr ? 'Résumé de la Zone' : 'Area Summary'}
            </h3>
            {results ? (
              <div className={`relative overflow-hidden bg-gradient-to-br ${theme.heroGradient} p-6 rounded-2xl text-white text-sm leading-relaxed space-y-4`}>
                <div className="absolute top-0 left-0 right-0 h-1" style={{ background: theme.topStripeGradient }} />
                <div className="whitespace-pre-wrap">{results.text}</div>
                <button
                  onClick={() => setResults(null)}
                  className={`text-xs font-semibold ${theme.heroLabelText} hover:underline`}
                >
                  {fr ? 'Effacer le résumé' : 'Clear Summary'}
                </button>
              </div>
            ) : (
              <div className="py-12 px-6 rounded-2xl bg-[#FAF8F4] border border-dashed border-[#E2DACB] text-center space-y-2">
                <p className="font-semibold text-sm text-slate-700">
                  {fr ? 'Aucune recherche lancée' : 'No search run yet'}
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
            <h3 className="font-display text-lg font-bold text-slate-900">
              {fr ? 'Emplacements Vérifiés' : 'Verified Locations'}
            </h3>
            {results?.grounding?.length > 0 ? (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1 luxury-scrollbar">
                {results.grounding.map(
                  (chunk: any, i: number) =>
                    chunk.maps && (
                      <div
                        key={i}
                        className="bg-[#FAF8F4] p-5 rounded-2xl border border-[#EAE4D8] hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <h4 className="font-bold text-slate-900 text-base">
                            {chunk.maps.title ||
                              (fr ? 'Point de Service Financier Vérifié' : 'Verified Financial Service Point')}
                          </h4>
                          <p className={`text-xs ${theme.primaryText} font-medium`}>
                            {fr ? 'Partenaire Régional Vérifié' : 'Verified Regional Partner'}
                          </p>
                        </div>
                        <a
                          href={chunk.maps.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`px-5 py-2.5 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs text-center transition-all shrink-0`}
                        >
                          {fr ? 'Itinéraire' : 'Open Directions'}
                        </a>
                      </div>
                    )
                )}
              </div>
            ) : (
              <div className="py-12 px-6 rounded-2xl bg-[#FAF8F4] border border-dashed border-[#E2DACB] text-center space-y-2">
                <p className="font-semibold text-sm text-slate-700">
                  {fr ? 'Les points vérifiés apparaîtront ici' : 'Verified pins will appear here'}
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

export default NearbyHub;
