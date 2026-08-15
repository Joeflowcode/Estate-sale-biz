import { useMemo, useState } from "react";
import HuntForm from "./components/HuntForm.tsx";
import StopCard from "./components/StopCard.tsx";
import { demoBundle, loadSales } from "./data/adapter.ts";
import { geocodeAddress, reverseGeocode } from "./geo/geocode.ts";
import { planWeekend } from "./route/planner.ts";
import { thisWeekend } from "./route/weekend.ts";
import type { HuntInput, WeekendPlan } from "./types.ts";

const weekend = thisWeekend();
const demo = demoBundle();

const initial: HuntInput = {
  startAddress: "",
  city: "",
  zip: "",
  windowStart: weekend.start,
  windowEnd: weekend.end,
  categories: [],
  halfDay: false,
  source: "demo",
  pasteText: "",
};

export default function App() {
  const [hunt, setHunt] = useState<HuntInput>(initial);
  const [plan, setPlan] = useState<WeekendPlan | null>(null);
  const [error, setError] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [locating, setLocating] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [sourceNote, setSourceNote] = useState(demo.sourceNote);

  const patch = (next: Partial<HuntInput>) => {
    setHunt((h) => ({ ...h, ...next }));
  };

  const onDemoFill = () => {
    patch({
      startAddress: demo.startSuggestion.address,
      city: "Salem",
      zip: "97306",
      windowStart: demo.weekend.start,
      windowEnd: demo.weekend.end,
      source: "demo",
      categories: ["electronics", "vintage-clothes"],
    });
  };

  const onLocate = () => {
    if (!navigator.geolocation) {
      setError("This browser won’t share location. Type the start address.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const label = await reverseGeocode(coords);
        patch({ startAddress: label });
        setLocating(false);
      },
      () => {
        setError("Location denied. Type the start address instead.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };

  const onPlan = async () => {
    setError("");
    setPlanning(true);
    try {
      if (!hunt.startAddress.trim()) {
        throw new Error("Add a starting address (or use location).");
      }
      const startQuery = [
        hunt.startAddress.trim(),
        hunt.startAddress.toLowerCase().includes(hunt.city.trim().toLowerCase())
          ? ""
          : hunt.city.trim(),
        hunt.startAddress.includes(hunt.zip.trim()) ? "" : hunt.zip.trim(),
      ]
        .filter(Boolean)
        .join(", ");
      const start = await geocodeAddress(startQuery);
      if (!start) {
        throw new Error("Could not geocode that start address. Try a full street + city + ZIP.");
      }
      const loaded = await loadSales(hunt);
      setWarnings(loaded.warnings);
      setSourceNote(loaded.sourceNote);
      const next = planWeekend({
        start: { ...start, label: start.label || hunt.startAddress },
        sales: loaded.sales,
        windowStart: hunt.windowStart,
        windowEnd: hunt.windowEnd,
        categories: hunt.categories,
        halfDay: hunt.halfDay,
      });
      setPlan(next);
      document.getElementById("route")?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      setPlan(null);
      setError(err instanceof Error ? err.message : "Could not build a route.");
    } finally {
      setPlanning(false);
    }
  };

  const subtitle = useMemo(() => {
    if (!plan?.stops.length) return "Type a start, pick a hunt, drive first → last.";
    return `${plan.stops.length} Saturday stops from ${plan.start.label}`;
  }, [plan]);

  return (
    <div className="app">
      <header className="mast">
        <div>
          <h1>SWEEP</h1>
          <p>{subtitle}</p>
        </div>
        <div className="ticket">Weekend · picker order · no account</div>
      </header>

      <p className="banner">
        Built for resellers who actually drive it: earliest close first, on-the-way stops
        kept, Sunday leftovers parked. <strong>Not a moving company.</strong> Listings come
        from bundled demo JSON, a list you paste, or a licensed feed stub — never a
        production scrape.
      </p>

      <HuntForm
        hunt={hunt}
        locating={locating}
        onChange={patch}
        onLocate={onLocate}
        onDemoFill={onDemoFill}
      />

      {error ? <div className="err">{error}</div> : null}
      {warnings.map((w) => (
        <div className="err" key={w}>
          {w}
        </div>
      ))}

      <div id="route">
        {plan ? (
          <>
            <p className="hint">{sourceNote}</p>
            {plan.notes.map((n) => (
              <p className="hint" key={n}>
                {n}
              </p>
            ))}
            {plan.stops.length ? (
              <>
                <h2 className="section-h">Saturday — first → last</h2>
                <a
                  className="full-route"
                  href={plan.multiStopMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open full route in Maps
                </a>
                {plan.stops.map((stop) => (
                  <StopCard key={stop.id} stop={stop} />
                ))}
              </>
            ) : (
              <p className="disabled-note">
                No matching sales for that hunt. Paste a weekend list for any US city, or
                tap Salem demo.
              </p>
            )}
            {plan.leftovers.length ? (
              <>
                <h2 className="section-h">Sunday leftovers</h2>
                <p className="hint">
                  Still in the window, but they would yank Saturday off the earliest-close
                  sweep.
                </p>
                {plan.leftovers.map((stop) => (
                  <StopCard key={stop.id} stop={stop} variant="leftover" />
                ))}
              </>
            ) : null}
            {plan.skipped.length ? (
              <>
                <h2 className="section-h">Half-day skips</h2>
                {plan.skipped.map((stop) => (
                  <StopCard key={stop.id} stop={stop} variant="skipped" />
                ))}
              </>
            ) : null}
          </>
        ) : null}
      </div>

      <div className="sticky-cta">
        <div className="inner">
          <button type="button" className="btn btn-stamp" onClick={onPlan} disabled={planning}>
            {planning ? "Plotting…" : "Plot first → last"}
          </button>
        </div>
      </div>
    </div>
  );
}
