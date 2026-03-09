// Netlify Function: create-payment (YOCO Checkout API)
//
// This function creates a Yoco checkout session from your server and returns { ok:true, redirectUrl }.
// IMPORTANT: Never expose your secret key in frontend code.
//
// Docs:
// - Create checkout: POST https://payments.yoco.com/api/checkouts  (amount in cents, currency ZAR)
// - Auth: Authorization: Bearer <token>
//
// Env vars you must set in Netlify:
// YOCO_SECRET_KEY=sk_test_... or sk_live_...
// YOCO_SUCCESS_URL=https://YOURDOMAIN/thankyou.html
// YOCO_CANCEL_URL=https://YOURDOMAIN/cart.html
// YOCO_FAILURE_URL=https://YOURDOMAIN/cart.html
//
// Optional:
// YOCO_TEST_MODE=true   (informational only; Yoco decides mode by key type)
// YOCO_CLIENT_REFERENCE_PREFIX=SU-PTA-

exports.handler = async (event) => {
  try{
    const body = JSON.parse(event.body || "{}");

    const secret = process.env.YOCO_SECRET_KEY;
    if(!secret){
      return { statusCode: 500, body: JSON.stringify({ ok:false, error:"Missing YOCO_SECRET_KEY env var" }) };
    }

    // amount in cents (integer)
    const amountCents = Math.round(Number(body.amount || 0) * 100);
    if(!amountCents || amountCents <= 0){
      return { statusCode: 400, body: JSON.stringify({ ok:false, error:"Invalid amount" }) };
    }

    const payload = {
      amount: amountCents,
      currency: "ZAR",
      successUrl: process.env.YOCO_SUCCESS_URL || undefined,
      cancelUrl: process.env.YOCO_CANCEL_URL || undefined,
      failureUrl: process.env.YOCO_FAILURE_URL || undefined,
      metadata: {
        reference: body.reference || "",
        phone: body.customerPhone || ""
      },
      clientReferenceId: (process.env.YOCO_CLIENT_REFERENCE_PREFIX || "") + (body.reference || ""),
      externalId: body.reference || ""
    };

    // Remove undefined keys
    Object.keys(payload).forEach((k)=> payload[k] === undefined && delete payload[k]);

    const res = await fetch("https://payments.yoco.com/api/checkouts",{
      method:"POST",
      headers:{
        "Authorization": `Bearer ${secret}`,
        "Content-Type":"application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(()=> ({}));

    if(!res.ok){
      return { statusCode: res.status, body: JSON.stringify({ ok:false, error:"Yoco error", details:data }) };
    }

    if(!data.redirectUrl){
      return { statusCode: 500, body: JSON.stringify({ ok:false, error:"No redirectUrl returned", details:data }) };
    }

    return { statusCode: 200, body: JSON.stringify({ ok:true, redirectUrl: data.redirectUrl, id: data.id }) };

  }catch(err){
    return { statusCode: 500, body: JSON.stringify({ ok:false, error: String(err) }) };
  }
};
