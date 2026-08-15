import type { RouteStop } from "../types.ts";
import { categoryLabel } from "../categories.ts";
import { appleMapsUrl } from "../geo/mapsLinks.ts";
import { fullAddress } from "../geo/geocode.ts";

interface Props {
  stop: RouteStop;
  variant?: "route" | "leftover" | "skipped";
}

export default function StopCard({ stop, variant = "route" }: Props) {
  const addr = fullAddress(stop);
  const roleClass =
    stop.role === "FIRST" ? "first" : stop.role === "LAST" ? "last" : "next";

  return (
    <article className={`stop ${variant === "route" ? "" : variant}`.trim()}>
      <div className="drive">
        {stop.driveMinutesFromPrev} min
        <br />
        {stop.driveMilesFromPrev} mi
        {stop.eta ? (
          <>
            <br />
            eta {stop.eta}
          </>
        ) : null}
      </div>
      <div className="shields">
        {variant === "route" ? (
          <span className={`shield ${roleClass}`}>{stop.role}</span>
        ) : variant === "leftover" ? (
          <span className="shield next">SUNDAY</span>
        ) : (
          <span className="shield last">SKIP</span>
        )}
        {stop.lastCall ? <span className="stamp">LAST CALL</span> : null}
      </div>
      <h2>{stop.name}</h2>
      <p className="addr">{addr}</p>
      <p className="meta">
        {stop.hoursLabel}
        <br />
        {stop.closeLabel}
      </p>
      <div className="tags">
        {stop.tags.map((t) => (
          <span className="tag" key={t.category}>
            {categoryLabel(t.category)}
            {t.inferred ? <small>inferred</small> : null}
          </span>
        ))}
        {stop.extras?.map((e) => (
          <span className="tag" key={e}>
            {e}
          </span>
        ))}
      </div>
      <p className="why">{stop.why}</p>
      <div className="maps">
        <a href={stop.mapsUrl} target="_blank" rel="noreferrer">
          Google Maps
        </a>
        <a href={appleMapsUrl(addr)} target="_blank" rel="noreferrer">
          Apple Maps
        </a>
      </div>
    </article>
  );
}
