# Online Payments Setup — Yoco Gateway (Checkout API)

## What this project uses
This site uses **Yoco Checkout API** (hosted checkout page):
1) Your server creates a checkout session
2) You redirect the customer to the **redirectUrl**
3) You confirm payment using **webhooks** (recommended) before fulfilling orders

Yoco docs:
- Accepting a payment guide (server-side): https://developer.yoco.com/guides/online-payments/accepting-a-payment
- Create checkout API reference: https://developer.yoco.com/api-reference/checkout-api/checkout/create-checkout

## Why you need a backend
You must call the Yoco Checkout API **from your server**, not from the browser, to protect your secret key. citeturn2view0turn3view0

This ZIP includes a Netlify Function:
- `netlify/functions/create-payment.js`

## Netlify setup (recommended)
1) Deploy this site to Netlify.
2) Add Environment Variables (Site settings → Environment variables):
- YOCO_SECRET_KEY=sk_test_...  (or sk_live_...)
- YOCO_SUCCESS_URL=https://YOURDOMAIN/thankyou.html
- YOCO_CANCEL_URL=https://YOURDOMAIN/cart.html
- YOCO_FAILURE_URL=https://YOURDOMAIN/cart.html
- YOCO_CLIENT_REFERENCE_PREFIX= (optional) SU-PTA-

3) In `assets/js/app.js` set:
- PAYMENT_PROVIDER = "yoco_checkout"
- PAYMENT_BACKEND_CREATE_URL = "/.netlify/functions/create-payment"

## Quick alternative (no-code)
If you don’t want API integration, you can use **Yoco Payment Page / Payment Links** and just link to it. citeturn0search14turn0search3
Set in `assets/js/app.js`:
- PAYMENT_PROVIDER = "yoco_link"
- YOCO_PAYMENT_LINK_BASE = "https://..."

## Payment confirmation (recommended next step)
Yoco recommends using **webhooks** to verify payment completion before fulfilling orders. citeturn2view0
If you want, I can add:
- a webhook endpoint
- automatic “PAID” status update in your Google Sheet
