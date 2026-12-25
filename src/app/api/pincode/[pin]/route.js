// City, district and state for an Indian PIN code, from India Post's public directory (cached for a day).
export const revalidate = 86400;

export async function GET(_request, { params }) {
  const pin = String(params.pin || "");
  if (!/^[1-9][0-9]{5}$/.test(pin)) return Response.json({ error: "Enter a valid 6-digit PIN code." }, { status: 400 });
  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(6000) });
    const [result] = await response.json();
    const offices = result?.Status === "Success" ? result.PostOffice || [] : [];
    if (!offices.length) return Response.json({ error: "We could not find this PIN code." }, { status: 404 });
    // Prefer a post office that delivers; its district is the city most people write.
    const main = offices.find((o) => o.DeliveryStatus === "Delivery") || offices[0];
    return Response.json({
      pin,
      city: main.District,
      state: main.State,
      areas: [...new Set(offices.map((o) => o.Name))].slice(0, 12),
    }, { headers: { "Cache-Control": "public, max-age=86400" } });
  } catch {
    return Response.json({ error: "PIN code lookup is unavailable right now. Please type your city and state." }, { status: 503 });
  }
}
