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
3. After a minute or two the site is live at `https://<your-account>.github.io/ss-varnika/`, and the admin at `.../ss-varnika/admin.html`.
4. Optional: to use your own domain such as `ssvarnika.in`, add it under **Settings → Pages → Custom domain** and follow GitHub's DNS steps.

## Signing in to the admin

The admin needs a GitHub access key (a fine-grained personal access token) so it can save to this repository:

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Repository access: **Only select repositories** → this repository.
3. Repository permissions: **Contents → Read and write**. Generate and copy it.
4. Open `admin.html`, enter the account, repository (`ss-varnika`), branch (`main`) and the key.

The key is kept only in that browser. Never paste it into the code or commit it. Revoke it on GitHub if a phone or laptop is lost.

Use **Try it in demo mode** to practise. Demo changes stay in that browser only.

## First things to fill in (admin → Store details and WhatsApp)

- WhatsApp number (with country code, e.g. 91 and the 10 digits). Every "Enquire on WhatsApp" button uses it.
- Phone, store timings, Google Maps link, Instagram, email.
- Replace the sample sarees with your own photos and prices.
