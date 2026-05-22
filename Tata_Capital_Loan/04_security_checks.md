# Security Checks Before Opening the Attachment

CKYC notifications are a common phishing vector. Run through these before opening the PDF.

## 1. Sender domain mismatch — investigate

| Display From | Actual From |
|---|---|
| `Updates@tatacapital.in` | `TCHFLFinnonecommunication@tatacapital.com` |

- The **legitimate Tata Capital domain is `tatacapital.com`**. `tatacapital.in` is **not** an official Tata Capital domain and is a known impersonation pattern.
- However, the actual underlying sender shown (`...@tatacapital.com`) **is** the correct domain. The display name spoofing the `.in` domain is suspicious by itself.
- **Action:** Open Gmail → "Show original" and inspect:
  - `Return-Path:` header — should be a `tatacapital.com` (or its mail vendor) address
  - `Received-SPF:` — should be `pass`
  - `DKIM-Signature:` — should be `pass` for `tatacapital.com`
  - `Authentication-Results:` — look for `dmarc=pass`

If SPF / DKIM / DMARC fail, treat the email as phishing.

## 2. Did you actually apply?

- Did you (or anyone authorized for DATAFX Pvt Ltd) submit a loan application with **Tata Capital Housing Finance**?
- If no — this is unsolicited. Do not open the attachment.
- If yes — proceed with caution and verify via independent channel (next item).

## 3. Verify via independent channel

- Call **1860-267-6060** — but **look up that number yourself** (e.g., from `tatacapital.com`), not from the email.
- Ask them to confirm:
  - Whether a CKYC registration with ID `80053747848233` exists against your customer account
  - Which entity name they have on file (DATA FX DIGITALS vs DATAFX PRIVATE LIMITED)
  - The expected date of incorporation used as PDF password

## 4. CKYC ID format

- `80053747848233` is 14 digits — **the correct CKYC ID length**, so the format itself is valid. (Not proof of legitimacy.)

## 5. Opening the PDF safely

If you decide to open it:

- Open in a sandboxed PDF viewer (e.g., Chrome's built-in PDF viewer, not Adobe Reader with JavaScript enabled).
- **Do not click any links** inside the PDF (especially links promising "update KYC", "verify account", etc.).
- **Do not call phone numbers** found inside the PDF — use the number from the official website.
- **Do not re-enter the password into any login form** — the password is only for the PDF itself.

## 6. Likely password

If DATA FX DIGITALS = DATAFX Pvt Ltd:

```
22122022
```

(22 December 2022 in ddmmyyyy format.)

If that fails, the entity is something else and the email may not match your records — escalate to Tata Capital customer care.

## 7. If it turns out to be phishing

- Report to Tata Capital: `phishing@tatacapital.com` (verify on their website)
- Forward to: `report.phishing@cert-in.org.in` (CERT-In, India)
- Report on Gmail (3-dot menu → Report phishing)
- Do not download / open the attachment
