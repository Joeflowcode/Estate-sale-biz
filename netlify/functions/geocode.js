export async function handler(event) {
  const q = event.queryStringParameters?.q ?? "";
  if (!q.trim()) {
    return json(400, { error: "missing q" });
  }

  const census = new URL("https://geocoding.geo.census.gov/geocoder/locations/onelineaddress");
  census.searchParams.set("address", q);
  census.searchParams.set("benchmark", "Public_AR_Current");
  census.searchParams.set("vintage", "Current_Current");
  census.searchParams.set("format", "json");

  const res = await fetch(census);
  if (!res.ok) {
    return json(502, { error: "geocoder failed" });
  }
  const data = await res.json();
  const match = data?.result?.addressMatches?.[0];
  if (!match) {
    return json(404, { error: "no match" });
  }
  return json(200, {
    lat: match.coordinates.y,
    lng: match.coordinates.x,
    label: match.matchedAddress,
  });
}

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}
