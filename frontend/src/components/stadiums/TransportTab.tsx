import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, Clock, CreditCard, Lightbulb, Smartphone, Wallet, Car, Users,
  Map, Copy, Check, TrainFront, Plane, ExternalLink,
} from 'lucide-react';
import type { StadiumDetail } from '../../types';
import { SectionCard } from './SectionCard';
import { StadiumLeafletMap } from './StadiumLeafletMap';

interface TransportTabProps {
  stadium: StadiumDetail;
  mapsUrl: string;
}

// Small uppercase label used above each group of details
const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">{children}</p>
);

// Coloured pill for a metro / train / bus line
const LinePill: React.FC<{ text: string; colour: 'green' | 'blue' | 'amber' }> = ({ text, colour }) => {
  const colours = {
    green: 'bg-green-50 text-green-700 border-green-200',
    blue:  'bg-blue-50 text-blue-700 border-blue-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
  };
  return (
    <span className={`${colours[colour]} border text-sm font-medium px-3 py-1 rounded-full`}>{text}</span>
  );
};

// Transport tab (Phase 26, STAD-DETAIL-03).
// Top: a 3-card grid — Public Transit, Driving & Parking, Address — 1 column on mobile.
// Below: the full transport guide from v2.2 (map, airport, travel times, budget, payment,
// pro tips, apps, community tips). Each section only renders when its data exists.
export const TransportTab: React.FC<TransportTabProps> = ({ stadium, mapsUrl }) => {
  // Tracks whether the central station address was just copied — resets after 2 s
  const [stationCopied, setStationCopied] = useState(false);

  const {
    name, city, primaryTeam, latitude, longitude,
    nearbyMetros, nearbyTrains, nearbyBuses,
    walkingTimeFromCenter, publicTransportInfo, parkingInfo,
    travelTimesInfo, paymentInfo,
    proTips, recommendedApps,
    budgetCheap, budgetStandard, budgetComfort,
    gettingTherePosts,
    travelTimes, budgetBreakdown, paymentDetails,
    centralStation, airportTransport,
  } = stadium;

  // Null-guard arrays — pre-migration rows may have null instead of []
  const metros = nearbyMetros ?? [];
  const trains = nearbyTrains ?? [];
  const buses  = nearbyBuses  ?? [];
  const tips   = proTips       ?? [];
  const apps   = recommendedApps ?? [];
  const communityTips = gettingTherePosts ?? [];

  const hasPublicTransit = metros.length > 0 || trains.length > 0 || buses.length > 0 ||
    walkingTimeFromCenter || publicTransportInfo || centralStation;
  const hasDriving = parkingInfo || travelTimes?.taxi;
  const hasBudget = budgetCheap || budgetStandard || budgetComfort;

  return (
    <div className="space-y-5">
      {/* ── 3-card grid: Public Transit / Driving & Parking / Address ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Public Transit */}
        <SectionCard icon={<TrainFront className="w-5 h-5" />} title="Public Transit">
          {hasPublicTransit ? (
            <div className="space-y-4">
              {/* Nearest central station — shown with a copy-to-clipboard button */}
              {centralStation && (
                <div className="bg-slate-50 border border-slate-100 rounded-lg px-3 py-3">
                  <Label>Nearest Station</Label>
                  <p className="text-sm text-gray-700">{centralStation}</p>
                  <button
                    onClick={() => {
                      // Use the native Clipboard API to copy the address
                      navigator.clipboard.writeText(centralStation).then(() => {
                        setStationCopied(true);
                        // Reset the "Copied!" state after 2 seconds
                        setTimeout(() => setStationCopied(false), 2000);
                      });
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-3 py-1.5 transition-colors"
                    aria-label="Copy station address"
                  >
                    {stationCopied
                      ? <><Check className="w-3.5 h-3.5 text-green-600" /><span className="text-green-600">Copied!</span></>
                      : <><Copy className="w-3.5 h-3.5" />Copy</>
                    }
                  </button>
                </div>
              )}

              {metros.length > 0 && (
                <div>
                  <Label>Metro</Label>
                  <div className="flex flex-wrap gap-2">
                    {metros.map(line => <LinePill key={line} text={line} colour="green" />)}
                  </div>
                </div>
              )}

              {trains.length > 0 && (
                <div>
                  <Label>Train</Label>
                  <div className="flex flex-wrap gap-2">
                    {trains.map(line => <LinePill key={line} text={line} colour="blue" />)}
                  </div>
                </div>
              )}

              {buses.length > 0 && (
                <div>
                  <Label>Bus</Label>
                  <div className="flex flex-wrap gap-2">
                    {buses.map(line => <LinePill key={line} text={line} colour="amber" />)}
                  </div>
                </div>
              )}

              {walkingTimeFromCenter && (
                <div>
                  <Label>Walking</Label>
                  <p className="text-sm text-gray-700">{walkingTimeFromCenter}</p>
                </div>
              )}

              {publicTransportInfo && (
                <p className="text-sm text-green-800 bg-green-50 border border-green-100 rounded-lg px-3 py-2">
                  {publicTransportInfo}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500">Public transport details haven't been added yet.</p>
          )}
        </SectionCard>

        {/* Driving & Parking */}
        <SectionCard icon={<Car className="w-5 h-5" />} title="Driving & Parking">
          {hasDriving ? (
            <div className="space-y-4">
              {travelTimes?.taxi && (
                <div>
                  <Label>Taxi from centre</Label>
                  <p className="text-sm text-gray-700">{travelTimes.taxi}</p>
                </div>
              )}
              {parkingInfo && (
                <div>
                  <Label>Parking</Label>
                  <p className="text-sm text-gray-700 leading-relaxed">{parkingInfo}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500">Driving and parking details haven't been added yet.</p>
          )}
        </SectionCard>

        {/* Address — always available, since every stadium has a name and city */}
        <SectionCard icon={<MapPin className="w-5 h-5" />} title="Address">
          <p className="text-sm font-semibold text-gray-800">{name}</p>
          <p className="text-sm text-gray-600 mb-4">{city}</p>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-3 rounded-lg text-sm transition-colors min-h-[48px]"
          >
            <ExternalLink className="w-4 h-4" />
            Open in Google Maps
          </a>
        </SectionCard>
      </div>

      {/* ── Map (Interactive Leaflet + OSM tiles) ─── */}
      {latitude != null && longitude != null && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-6 pt-5 pb-3">
            <Map className="w-5 h-5 text-green-700" />
            <h2 className="text-base font-bold text-gray-800">Location</h2>
          </div>
          <StadiumLeafletMap stadiumName={name} latitude={latitude} longitude={longitude} />
        </div>
      )}

      {/* ── From Airport ─── */}
      {airportTransport && (
        <SectionCard icon={<Plane className="w-5 h-5" />} title="From the Airport">
          <div className="space-y-3">
            {/* Metro route from airport */}
            {airportTransport.metro && (
              <div>
                <Label>Metro</Label>
                {airportTransport.metro.steps.length > 0 && (
                  <ul className="space-y-0.5 mb-1">
                    {airportTransport.metro.steps.map((step, i) => (
                      <li key={i} className="text-sm text-gray-700">{step}</li>
                    ))}
                  </ul>
                )}
                <p className="text-xs text-gray-500">
                  {airportTransport.metro.time} · {airportTransport.metro.cost}
                </p>
              </div>
            )}

            {/* Taxi from airport */}
            {airportTransport.taxi && (
              <div className="flex items-baseline justify-between bg-gray-50 rounded-lg px-4 py-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Taxi</p>
                <p className="text-sm text-gray-700">
                  {airportTransport.taxi.time} · {airportTransport.taxi.cost}
                </p>
              </div>
            )}

            {/* Rideshare from airport */}
            {airportTransport.rideshare && (
              <div className="flex items-start justify-between bg-gray-50 rounded-lg px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-0.5">Rideshare</p>
                  {airportTransport.rideshare.surgeWarning && (
                    <p className="text-xs text-amber-600 mt-1">{airportTransport.rideshare.surgeWarning}</p>
                  )}
                </div>
                <p className="text-sm text-gray-700 ml-4 text-right">
                  {airportTransport.rideshare.time} · {airportTransport.rideshare.cost}
                </p>
              </div>
            )}
          </div>
        </SectionCard>
      )}

      {/* ── Travel Times — prefer structured travelTimes JSON, fallback to string ─── */}
      {(travelTimes || travelTimesInfo) && (
        <SectionCard icon={<Clock className="w-5 h-5" />} title="Travel Times">
          {travelTimes ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {travelTimes.metro && (
                <div className="bg-green-50 border border-green-100 rounded-lg p-3 text-center">
                  <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-1">Metro</p>
                  <p className="text-sm text-green-800 font-medium">{travelTimes.metro}</p>
                </div>
              )}
              {travelTimes.bus && (
                <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-center">
                  <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">Bus</p>
                  <p className="text-sm text-amber-800 font-medium">{travelTimes.bus}</p>
                </div>
              )}
              {travelTimes.taxi && (
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-center">
                  <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1">Taxi</p>
                  <p className="text-sm text-blue-800 font-medium">{travelTimes.taxi}</p>
                </div>
              )}
              {travelTimes.walking && (
                <div className="bg-purple-50 border border-purple-100 rounded-lg p-3 text-center">
                  <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1">Walking</p>
                  <p className="text-sm text-purple-800 font-medium">{travelTimes.walking}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-700 leading-relaxed">{travelTimesInfo}</p>
          )}
        </SectionCard>
      )}

      {/* ── Budget Breakdown — prefer structured budgetBreakdown JSON, fallback to strings ─── */}
      {(budgetBreakdown || hasBudget) && (
        <SectionCard icon={<Wallet className="w-5 h-5" />} title="Budget Breakdown">
          {budgetBreakdown ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-green-50 border border-green-100 rounded-lg p-4">
                <p className="text-xs font-bold text-green-700 uppercase tracking-wide mb-1">Budget</p>
                <p className="text-sm text-green-800 font-semibold">{budgetBreakdown.budget.cost}</p>
                <p className="text-xs text-green-700 mt-1">{budgetBreakdown.budget.how}</p>
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-1">Standard</p>
                <p className="text-sm text-blue-800 font-semibold">{budgetBreakdown.standard.cost}</p>
                <p className="text-xs text-blue-700 mt-1">{budgetBreakdown.standard.how}</p>
              </div>
              <div className="bg-purple-50 border border-purple-100 rounded-lg p-4">
                <p className="text-xs font-bold text-purple-700 uppercase tracking-wide mb-1">Comfort</p>
                <p className="text-sm text-purple-800 font-semibold">{budgetBreakdown.comfort.cost}</p>
                <p className="text-xs text-purple-700 mt-1">{budgetBreakdown.comfort.how}</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {budgetCheap && (
                <div className="bg-green-50 border border-green-100 rounded-lg p-4">
                  <p className="text-xs font-bold text-green-700 uppercase tracking-wide mb-1">Budget</p>
                  <p className="text-sm text-green-800 leading-snug">{budgetCheap}</p>
                </div>
              )}
              {budgetStandard && (
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                  <p className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-1">Standard</p>
                  <p className="text-sm text-blue-800 leading-snug">{budgetStandard}</p>
                </div>
              )}
              {budgetComfort && (
                <div className="bg-purple-50 border border-purple-100 rounded-lg p-4">
                  <p className="text-xs font-bold text-purple-700 uppercase tracking-wide mb-1">Comfort</p>
                  <p className="text-sm text-purple-800 leading-snug">{budgetComfort}</p>
                </div>
              )}
            </div>
          )}
        </SectionCard>
      )}

      {/* ── Payment & Tickets — prefer structured paymentDetails JSON, fallback to string ─── */}
      {(paymentDetails || paymentInfo) && (
        <SectionCard icon={<CreditCard className="w-5 h-5" />} title="Payment & Tickets">
          {paymentDetails ? (
            <div className="space-y-3">
              {paymentDetails.acceptedCards.length > 0 && (
                <div>
                  <Label>Accepted</Label>
                  <div className="flex flex-wrap gap-2">
                    {paymentDetails.acceptedCards.map(card => <LinePill key={card} text={card} colour="green" />)}
                  </div>
                </div>
              )}
              {paymentDetails.recommendedTravelCard && (
                <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
                  <p className="text-xs font-semibold text-blue-700 uppercase tracking-widest mb-1">Recommended Card</p>
                  <p className="text-sm text-blue-800">{paymentDetails.recommendedTravelCard}</p>
                </div>
              )}
              {paymentDetails.tips && (
                <p className="text-sm text-gray-600 leading-relaxed">{paymentDetails.tips}</p>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-700 leading-relaxed">{paymentInfo}</p>
          )}
        </SectionCard>
      )}

      {/* ── Pro Tips ─── */}
      {tips.length > 0 && (
        <SectionCard icon={<Lightbulb className="w-5 h-5" />} title="Pro Tips">
          <ul className="space-y-3">
            {tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-3">
                {/* Numbered badge */}
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-50 text-green-700 text-xs font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <p className="text-sm text-gray-700 leading-relaxed">{tip}</p>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {/* ── Recommended Apps ─── */}
      {apps.length > 0 && (
        <SectionCard icon={<Smartphone className="w-5 h-5" />} title="Recommended Apps">
          <div className="flex flex-wrap gap-2">
            {apps.map(app => (
              <span
                key={app}
                className="bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium px-4 py-2 rounded-full"
              >
                {app}
              </span>
            ))}
          </div>
        </SectionCard>
      )}

      {/* ── Community Tips — GETTING_THERE posts from FanBase (top 3) ─── */}
      {primaryTeam && (
        <SectionCard icon={<Users className="w-5 h-5" />} title="Community Tips">
          {communityTips.length > 0 ? (
            <div className="space-y-4">
              {communityTips.slice(0, 3).map(post => (
                <div key={post.id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                  <p className="text-sm font-semibold text-gray-800 mb-1">{post.title}</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{post.body}</p>

                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                    {post.transportType && (
                      <span className="bg-gray-100 px-2 py-0.5 rounded-full">{post.transportType}</span>
                    )}
                    {post.travelCost && <span>{post.travelCost}</span>}
                    {post.travelTime && <span>{post.travelTime} min</span>}
                    <span>by {post.authorName}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-gray-500 mb-2">No transport tips yet.</p>
              <Link
                to={`/fanbase/team/${primaryTeam.id}?tab=getting-there`}
                className="text-sm font-medium text-green-600 hover:text-green-700"
              >
                Share your experience on FanBase →
              </Link>
            </div>
          )}

          {communityTips.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <Link
                to={`/fanbase/team/${primaryTeam.id}?tab=getting-there`}
                className="text-sm font-medium text-green-600 hover:text-green-700"
              >
                View all tips in FanBase →
              </Link>
            </div>
          )}
        </SectionCard>
      )}
    </div>
  );
};
