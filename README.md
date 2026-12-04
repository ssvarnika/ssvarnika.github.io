# S&S Varnika website

The website and catalogue admin for S&S Varnika, a saree boutique in Hyderabad. Flaunt With Confidence.

- `index.html`: the shop website (occasions, weave guide, catalogue with filters, WhatsApp enquiries, store visit, saree care).
- `admin.html`: the catalogue admin. Add sarees with photos and prices, mark them sold, and edit the store details and WhatsApp number.
- `data/catalogue.json`: the catalogue and store details. The admin writes this file for you.
- `images/sarees/`: saree photos uploaded from the admin.

No server or database is needed. GitHub Pages serves the site, and the admin saves changes straight into this repository, so the site updates about a minute after each save.

## Going live on GitHub Pages

1. Free GitHub accounts can only publish Pages from a **public** repository. Open the repository's **Settings → General → Danger Zone → Change visibility** and make it public (paid plans can keep it private).
2. Open **Settings → Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
3. After a minute or two the site is live at `https://ssvarnika.github.io/`, and the admin at `https://ssvarnika.github.io/admin.html`. (A repository named `<account>.github.io` is served at the root of that address.)
4. Optional: to use your own domain such as `ssvarnika.in`, add it under **Settings → Pages → Custom domain** and follow GitHub's DNS steps.

## Signing in to the admin

The admin needs a GitHub access key (a fine-grained personal access token) so it can save to this repository:

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Resource owner: **ssvarnika** (the organisation must allow fine-grained tokens: organisation **Settings → Personal access tokens**). Repository access: **Only select repositories** → this repository.
3. Repository permissions: **Contents → Read and write**. Generate and copy it.
4. Open `admin.html`, enter the account (`ssvarnika`), repository (`ssvarnika.github.io`), branch (`main`) and the key.

The key is kept only in that browser. Never paste it into the code or commit it. Revoke it on GitHub if a phone or laptop is lost.

Use **Try it in demo mode** to practise. Demo changes stay in that browser only.

## Offers popup and where the numbers go

New visitors see a small popup asking for their WhatsApp number to get offers. It appears once, and again after 3 days if they close it. You can switch it off or change its wording in **admin → Store details, WhatsApp and offers**.

GitHub Pages cannot store form entries, so there are two options:

- **Default (no setup):** when a customer submits, WhatsApp opens on their phone with "Please add me to your offers list" and their number, addressed to your business number. They press send, and the request lands in your WhatsApp chats. Add them to a WhatsApp broadcast list. Customers need your number saved in their contacts to receive broadcasts, so ask them to save it.
- **Google Sheet (5 minutes):** numbers are saved straight into a sheet you own.
  1. Create a Google Sheet, then choose **Extensions → Apps Script**.
  2. Replace the code with:
     ```js
     function doPost(e) {
       const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
       const p = e.parameter;
       sheet.appendRow([new Date(), p.name || '', p.whatsapp || '', p.source || '', p.page || '']);
       return ContentService.createTextOutput('ok');
     }
     ```
  3. Choose **Deploy → New deployment → Web app**. Set *Execute as* to **Me** and *Who has access* to **Anyone**, then press **Deploy** and allow access.
  4. Copy the web app link (it ends in `/exec`) and paste it into **admin → Google Sheet link for sign-ups**.

Only send offers to people who asked for them, and remove anyone who replies STOP.

## Home page banners and worn photos

- **admin → Home page banners:** upload wide photos of women wearing your sarees, with a headline and a button. They replace the illustrated slides at the top of the home page.
- **admin → Sarees:** each saree takes a main photo and an optional "worn" photo. The worn photo shows when shoppers hover over the saree, and in its detail view.

Until you upload your own banners, the home page slides, occasion tiles and offers popup use free photos of women in sarees from Unsplash (Unsplash License: free for commercial use, credit appreciated; credits are in the footer). They load from Unsplash, and illustrated women show if a photo cannot load. Your own photos of your sarees will always sell better than stock photos, so replace them as soon as you can.

## First things to fill in (admin → Store details and WhatsApp)

- WhatsApp number (with country code, e.g. 91 and the 10 digits). Every "Enquire on WhatsApp" button uses it.
- Phone, store timings, Google Maps link, Instagram, email.
- Replace the sample sarees with your own photos and prices.
