// Netlify Function v2 — live counter feed for the supercomputer landing page.
// GET /.netlify/functions/stripe-stats?campaign=2026-05-25-launch
// Returns { total_cents, sale_count, recent_sales[] }. Never throws — counter must always render.

const TIER_BY_AMOUNT = {
  9700: "Starter",
  49700: "Pro",
  199700: "Stack",
};

// Campaign start cutoffs (unix seconds). Pacific Time → UTC.
// 2026-05-25 00:00 PT (PDT, UTC-7) = 2026-05-25 07:00 UTC = 1779692400
const CAMPAIGN_STARTS = {
  "2026-05-25-launch": 1779692400,
};

const RESPONSE_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=15",
};

function emptyPayload(errorMessage) {
  const body = { total_cents: 0, sale_count: 0, recent_sales: [] };
  if (errorMessage) body.error = errorMessage;
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: RESPONSE_HEADERS,
  });
}

function deriveTier(amountCents) {
  return TIER_BY_AMOUNT[amountCents] || "Other";
}

function extractRegion(charge) {
  const state = charge?.billing_details?.address?.state;
  return state || null;
}

async function fetchChargesPage(secretKey, params) {
  const url = `https://api.stripe.com/v1/charges?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`stripe ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

export default async (req) => {
  try {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) return emptyPayload("missing STRIPE_SECRET_KEY");

    const url = new URL(req.url);
    const campaign = url.searchParams.get("campaign") || "2026-05-25-launch";
    const createdGte = CAMPAIGN_STARTS[campaign];
    if (!createdGte) return emptyPayload(`unknown campaign: ${campaign}`);

    // Walk pages until Stripe says there's no more. Cap at 10 pages (1,000 charges) as a safety net.
    let totalCents = 0;
    let saleCount = 0;
    const allCharges = [];
    let startingAfter = null;
    const MAX_PAGES = 10;

    for (let page = 0; page < MAX_PAGES; page++) {
      const params = new URLSearchParams();
      params.set("limit", "100");
      params.set("created[gte]", String(createdGte));
      if (startingAfter) params.set("starting_after", startingAfter);

      const data = await fetchChargesPage(secretKey, params);
      const charges = data?.data || [];
      for (const charge of charges) {
        if (charge.paid !== true) continue;
        if (charge.refunded === true) continue;
        if (charge.livemode !== true) continue;
        totalCents += charge.amount || 0;
        saleCount += 1;
        allCharges.push(charge);
      }

      if (!data?.has_more || charges.length === 0) break;
      startingAfter = charges[charges.length - 1].id;
    }

    // Sort reverse-chron by created, take 50.
    allCharges.sort((a, b) => (b.created || 0) - (a.created || 0));
    const recentSales = allCharges.slice(0, 50).map((charge) => ({
      ts: charge.created,
      amount_cents: charge.amount,
      tier: deriveTier(charge.amount),
      region: extractRegion(charge),
    }));

    return new Response(
      JSON.stringify({
        total_cents: totalCents,
        sale_count: saleCount,
        recent_sales: recentSales,
      }),
      { status: 200, headers: RESPONSE_HEADERS },
    );
  } catch (err) {
    return emptyPayload(err?.message || String(err));
  }
};
