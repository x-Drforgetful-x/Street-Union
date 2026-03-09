# Street Union

Premium street-food website ready for GitHub.

## Includes
- Responsive static site
- PWA support (installable app)
- Yoco Checkout API integration scaffold
- Google Apps Script integration scaffold
- 3D showcase using Three.js
- Netlify serverless function for Yoco checkout

## Run locally
Use a local server, not file://

Python:
python -m http.server 8080

Then open:
http://localhost:8080

## Deploy
Recommended: Netlify

Required setup:
1. Paste your Google Apps Script Web App URL into `assets/js/app.js`
2. Set Yoco env vars in Netlify:
   - YOCO_SECRET_KEY
   - YOCO_SUCCESS_URL
   - YOCO_CANCEL_URL
   - YOCO_FAILURE_URL
3. Keep:
   - PAYMENT_PROVIDER = "yoco_checkout"
   - PAYMENT_BACKEND_CREATE_URL = "/.netlify/functions/create-payment"

## Notes
- PWA install works on HTTPS or localhost
- Online payment needs hosting, not local HTML opening
