import { useState } from "react";
import { readSignsFromPhoto } from "../lib/readSigns";
import { formatSignSales, type SignSale } from "../lib/signs";

interface SignSnapProps {
  city: string;
  zip: string;
  windowStart: string;
  windowEnd: string;
  pasted: string;
  busy: boolean;
  onPasted: (value: string) => void;
  onRoute: (list: string) => void;
}

function PhotoInput({
  label,
  capture,
  disabled,
  onFile,
}: {
  label: string;
  capture?: boolean;
  disabled: boolean;
  onFile: (file: File) => void;
}) {
  return (
    <label className={capture ? "file-btn camera" : "file-btn"}>
      {label}
      <input
        type="file"
        accept="image/*"
        capture={capture ? "environment" : undefined}
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
    </label>
  );
}

export function SignSnap(props: SignSnapProps) {
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [sales, setSales] = useState<SignSale[] | null>(null);
  const [rawText, setRawText] = useState<string | null>(null);
  const [preview, setPreview] = useState("");

  async function handleFile(file: File) {
    setReading(true);
    setError("");
    setNote("");
    setSales(null);
    setRawText(null);
    const url = URL.createObjectURL(file);
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current);
      return url;
    });
    try {
      const result = await readSignsFromPhoto(file, {
        city: props.city,
        zip: props.zip,
        windowStart: props.windowStart,
        windowEnd: props.windowEnd,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNote(result.note);
      if (result.sales.length > 0) setSales(result.sales);
      else setRawText(result.rawText);
    } finally {
      setReading(false);
    }
  }

  function listText() {
    if (sales && sales.length > 0) return formatSignSales(sales);
    return rawText?.trim() ?? "";
  }

  function updateSale(index: number, patch: Partial<SignSale>) {
    setSales((current) =>
      current?.map((sale, i) => (i === index ? { ...sale, ...patch } : sale)) ?? null,
    );
  }

  function discard() {
    setSales(null);
    setRawText(null);
    setNote("");
    setError("");
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current);
      return "";
    });
  }

  const extracted = listText();

  return (
    <section className="card sign-snap">
      <p className="section-label">Pole signs</p>
      <p className="empty">
        Snap 3–4 garage sale signs on a light post. AI reads each one into a
        list, then Maps gets one efficient loop.
      </p>
      <div className="actions">
        <PhotoInput
          label="Snap pole signs"
          capture
          disabled={reading || props.busy}
          onFile={(file) => void handleFile(file)}
        />
        <PhotoInput
          label="Choose a photo"
          disabled={reading || props.busy}
          onFile={(file) => void handleFile(file)}
        />
      </div>
      {reading ? <p className="empty">Reading signs…</p> : null}
      {error ? <p className="error">{error}</p> : null}
      {preview ? (
        <img className="sign-preview" src={preview} alt="Signs you snapped" />
      ) : null}
      {note ? <p className="empty">{note}</p> : null}

      {sales ? (
        <div className="ocr-review">
          <p className="section-label">Check each sale</p>
          {sales.map((sale, index) => (
            <div className="sign-card" key={`${sale.address}-${index}`}>
              <label className="field">
                <span>Name</span>
                <input
                  type="text"
                  value={sale.name}
                  onChange={(event) => updateSale(index, { name: event.target.value })}
                />
              </label>
              <label className="field">
                <span>Address</span>
                <input
                  type="text"
                  value={sale.address}
                  onChange={(event) => updateSale(index, { address: event.target.value })}
                />
              </label>
              <label className="field">
                <span>Hours</span>
                <input
                  type="text"
                  value={sale.hoursText}
                  onChange={(event) => updateSale(index, { hoursText: event.target.value })}
                />
              </label>
              <button
                type="button"
                className="ghost"
                onClick={() =>
                  setSales((current) => current?.filter((_, i) => i !== index) ?? null)
                }
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      ) : rawText !== null ? (
        <div className="ocr-review">
          <p className="section-label">Check the photo text</p>
          <textarea
            value={rawText}
            onChange={(event) => setRawText(event.target.value)}
          />
        </div>
      ) : null}

      {extracted ? (
        <div className="stop-actions" style={{ marginTop: "0.75rem" }}>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              props.onPasted(props.pasted ? `${props.pasted}\n\n${extracted}` : extracted);
              discard();
            }}
          >
            Add to list
          </button>
          <button
            type="button"
            disabled={props.busy}
            onClick={() => {
              props.onPasted(extracted);
              props.onRoute(extracted);
              discard();
            }}
          >
            {props.busy ? "Building…" : "Route these"}
          </button>
        </div>
      ) : null}
      {sales || rawText !== null ? (
        <button type="button" className="ghost" onClick={discard}>
          Discard
        </button>
      ) : null}
    </section>
  );
}
