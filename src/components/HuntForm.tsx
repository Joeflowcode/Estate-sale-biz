import { CATEGORIES } from "../categories.ts";
import { feedStubMessage } from "../data/feedStub.ts";
import type { CategoryId, DataSource, HuntInput } from "../types.ts";

interface Props {
  hunt: HuntInput;
  locating: boolean;
  onChange: (patch: Partial<HuntInput>) => void;
  onLocate: () => void;
  onDemoFill: () => void;
}

export default function HuntForm({
  hunt,
  locating,
  onChange,
  onLocate,
  onDemoFill,
}: Props) {
  const toggleCat = (id: CategoryId) => {
    const has = hunt.categories.includes(id);
    onChange({
      categories: has
        ? hunt.categories.filter((c) => c !== id)
        : [...hunt.categories, id],
    });
  };

  const setSource = (source: DataSource) => onChange({ source });

  return (
    <>
      <section className="panel">
        <label className="field">
          <span>Start from (house / hotel)</span>
          <input
            type="text"
            autoComplete="street-address"
            placeholder="1980 Madras St SE, Salem, OR 97306"
            value={hunt.startAddress}
            onChange={(e) => onChange({ startAddress: e.target.value })}
          />
        </label>
        <div className="row">
          <button type="button" className="btn btn-ghost" onClick={onLocate} disabled={locating}>
            {locating ? "Locating…" : "Use my location"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={onDemoFill}>
            Salem demo
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="row">
          <label className="field">
            <span>City (optional)</span>
            <input
              type="text"
              placeholder="Salem"
              value={hunt.city}
              onChange={(e) => onChange({ city: e.target.value })}
            />
          </label>
          <label className="field">
            <span>ZIP (optional)</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="97306"
              value={hunt.zip}
              onChange={(e) => onChange({ zip: e.target.value })}
            />
          </label>
        </div>
        <div className="row">
          <label className="field">
            <span>Window start</span>
            <input
              type="date"
              value={hunt.windowStart}
              onChange={(e) => onChange({ windowStart: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Window end</span>
            <input
              type="date"
              value={hunt.windowEnd}
              onChange={(e) => onChange({ windowEnd: e.target.value })}
            />
          </label>
        </div>
        <p className="hint">Defaults to this weekend. Demo listings are Sat–Sun Aug 15–16 2026.</p>
      </section>

      <section className="panel">
        <p className="legend">Hunt list — tap what you’re chasing</p>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chip ${hunt.categories.includes(c.id) ? "on" : ""}`}
              onClick={() => toggleCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <p className="hint">Leave empty to route every listing. Inferred tags still count as a match.</p>
        <div className="toggle">
          <div>
            <p className="legend" style={{ marginBottom: 0 }}>
              Half-day mode
            </p>
            <p className="hint" style={{ margin: 0 }}>
              Drops far early-close outliers (Independence on the Salem demo).
            </p>
          </div>
          <button
            type="button"
            className={hunt.halfDay ? "on" : ""}
            aria-pressed={hunt.halfDay}
            onClick={() => onChange({ halfDay: !hunt.halfDay })}
          />
        </div>
      </section>

      <section className="panel">
        <p className="legend">Listings</p>
        <div className="sources">
          {(["demo", "paste", "feed"] as DataSource[]).map((s) => (
            <button
              key={s}
              type="button"
              className={`source ${hunt.source === s ? "on" : ""}`}
              onClick={() => setSource(s)}
            >
              {s === "demo" ? "Demo JSON" : s === "paste" ? "Paste list" : "Feed stub"}
            </button>
          ))}
        </div>
        {hunt.source === "demo" ? (
          <p className="hint">
            Bundled Salem, OR weekend. No scraper. Works offline for the seed stops.
          </p>
        ) : null}
        {hunt.source === "paste" ? (
          <label className="field">
            <span>One sale per line: Name | address | hours | tags</span>
            <textarea
              placeholder={
                "Lion Heart | 860 Salem Heights Ave S, Salem, OR 97302 | Sat 9-1 | antiques, books"
              }
              value={hunt.pasteText}
              onChange={(e) => onChange({ pasteText: e.target.value })}
            />
          </label>
        ) : null}
        {hunt.source === "feed" ? <p className="disabled-note">{feedStubMessage()}</p> : null}
      </section>
    </>
  );
}
