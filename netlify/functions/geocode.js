export default async (request) => {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  if (!q.trim()) {
    return Response.json({ error: "missing q" }, { status: 400 });
  }

  const census = new URL("https://geocoding.geo.census.gov/geocoder/locations/onelineaddress");
  census.searchParams.set("address", q);
  census.searchParams.set("benchmark", "Public_AR_Current");
  census.searchParams.set("vintage", "Current_Current");
  census.searchParams.set("format", "json");

  const res = await fetch(census);
  if (!res.ok) {
    return Response.json({ error: "geocoder failed" }, { status: 502 });
  }
  const data = await res.json();
  const match = data?.result?.addressMatches?.[0];
  if (!match) {
    return Response.json({ error: "no match" }, { status: 404 });
  }
  return Response.json({
    lat: match.coordinates.y,
    lng: match.coordinates.x,
    label: match.matchedAddress,
  });
};

export const config = {
  path: "/api/geocode",
};
