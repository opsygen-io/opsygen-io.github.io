# Connect the Partner Request form to Azure Functions

The Partners form sends a JSON `POST` request when `VITE_PARTNER_FORM_ENDPOINT` is configured. Without this setting, it keeps the email-draft fallback.

## 1. Create the Function

1. In Azure, create a **Function App** using the Node.js 20 runtime (or use your existing Function App).
2. Create an **HTTP trigger** function named `partner-request`.
3. Use route `partner-request`, producing this endpoint:

   `https://YOUR_FUNCTION_APP.azurewebsites.net/api/partner-request`

4. For a browser-only public website, use anonymous HTTP access and protect the endpoint with validation, rate limiting, and bot protection. Do not put a Function access key in React code or GitHub Pages.

The function can send email, create a CRM record, or store the request. That implementation is independent of the website contract below.

## 2. Accept this request contract

Method: `POST`

Header: `Content-Type: application/json`

Example payload:

```json
{
  "company": "Example Cloud Ltd.",
  "website": "https://example.com",
  "name": "Alex Smith",
  "email": "alex@example.com",
  "country": "Canada",
  "type": "Managed Service Provider",
  "markets": "Canada, United States",
  "notes": "Customer opportunity details",
  "marketplaces": ["Microsoft Azure Marketplace", "AWS Marketplace"],
  "applications": ["Managed Elastic Observability & APM"],
  "source": "www.opsygen.io",
  "submittedAt": "2026-12-21T12:00:00.000Z"
}
```

Validate company, name, and email again on the server. Never trust browser validation alone.

Return any `2xx` status for success, preferably:

```json
{ "success": true, "requestId": "YOUR_REQUEST_ID" }
```

Return `400` for invalid input and `500` for server failures. The website displays a generic failure message and does not expose server error details.

## 3. Configure CORS

In the Function App's **CORS** settings:

- Allow `https://www.opsygen.io` and, if used, `https://opsygen.io`.
- Add `http://localhost:3000` only for local testing; remove it in production.
- Allow `POST` and `OPTIONS`.
- Allow the `Content-Type` header.

No browser credentials or cookies are required.

## 4. Add the GitHub secret

In `opsygen-io/opsygen-io.github.io`, open **Settings → Secrets and variables → Actions → New repository secret**:

- Name: `VITE_PARTNER_FORM_ENDPOINT`
- Value: `https://YOUR_FUNCTION_APP.azurewebsites.net/api/partner-request`

The deployment workflow exposes this secret to Vite during `yarn build`. After adding or changing it, rerun the deployment workflow or push another commit. A build is required because Vite embeds public environment variables in the static JavaScript.

## 5. Local testing

Create `.env.local` in the project root:

```dotenv
VITE_PARTNER_FORM_ENDPOINT=https://YOUR_FUNCTION_APP.azurewebsites.net/api/partner-request
```

Restart `npm run dev` or `yarn dev` after changing environment variables. Never commit `.env.local`.

Test the Function independently:

```bash
curl -i -X POST "https://YOUR_FUNCTION_APP.azurewebsites.net/api/partner-request" \
  -H "Content-Type: application/json" \
  -d '{"company":"Example Cloud","website":"https://example.com","name":"Alex","email":"alex@example.com","country":"Canada","type":"Managed Service Provider","markets":"Canada","notes":"Test","marketplaces":["Microsoft Azure Marketplace"],"applications":["Managed Elastic Observability & APM"],"source":"www.opsygen.io","submittedAt":"2026-12-21T12:00:00.000Z"}'
```

Then test the website's submitting, success, and failure states.

## Production checklist

- Validate and sanitize all fields on the server.
- Store email-provider and database credentials only in Function App settings or Azure Key Vault.
- Add rate limiting and Cloudflare Turnstile/reCAPTCHA verification.
- Do not log sensitive customer-opportunity details unnecessarily.
- Add a privacy notice and retention policy.
- Monitor failures and alert the operations team.
- Remove localhost CORS origins after testing.
