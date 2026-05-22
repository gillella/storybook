# Conversation Log

Verbatim record of the Q&A that produced this project, for context / future reference.

---

## Turn 1 — User

> company CIN is : U72900TG2022PTC

## Turn 1 — Assistant (summary)

- Noted CIN provided was only 15 of 21 characters (missing 6-digit registration number).
- Asked what to do with it; user chose "Look it up / fetch company info".

## Turn 2 — Assistant (search results)

Searched the CIN prefix. Decoded the format:

| Segment | Value | Meaning |
|---|---|---|
| `U` | Unlisted | Not listed on stock exchange |
| `72900` | Industry code | Other computer-related / IT consultancy |
| `TG` | Telangana | State |
| `2022` | 2022 | Year of incorporation |
| `PTC` | Private Limited | Company type |
| `??????` | Missing | ROC registration number |

Returned several candidate companies (Heylon, Ingeniator, Bhavisya, TTD Software, etc.) and asked for either the full CIN or the company name.

---

## Turn 3 — User

> can you search for Datafx to find out these details

## Turn 3 — Assistant

Searched `"Datafx" CIN U72900TG2022PTC`. Located:

- **DATAFX PRIVATE LIMITED** — CIN `U72900TG2022PTC169544`
- Incorporated 22 Dec 2022
- ROC Hyderabad, status Active
- Registered at Plot No 50, Sy 23(P) 316/P, Diamond Heights, Gopanpally, Hyderabad — 500046
- Directors: BALISVARAMMA GILLELLA, MOUNIKA MEDIKONDA
- NIC 7290 (computer-related activities)
- Authorized / paid-up capital: ₹1,00,000

---

## Turn 4 — User

Shared a CKYC notification email from `TCHFLFinnonecommunication@tatacapital.com` (display: `Updates@tatacapital.in`):

- Subject: "CKYC NOTIFICATION : 80053747848233"
- Says KYC of "**DATA FX DIGITALS**" submitted through Tata Capital Housing Finance Limited has been registered with the Central KYC Registry.
- Attachment is password-protected with **date of incorporation in ddmmyyyy** format.

Asked to search for the company and details.

## Turn 4 — Assistant

- No separate MCA registration found for "DATA FX DIGITALS".
- Concluded it is most likely a **trade name** for DATAFX PRIVATE LIMITED (or how the entity was labelled on the loan / KYC form).
- Likely PDF password: `22122022`.
- Flagged sender domain mismatch (`tatacapital.in` display vs `tatacapital.com` actual) and recommended phishing checks (SPF/DKIM, independent callback to 1860-267-6060, etc.).
- CKYC ID `80053747848233` is the correct 14-digit length.

---

## Turn 5 — User

> can you save this project with complete information and discussions of this project to "/Users/aravindgillella/dev/personal_projects/Tata_Capital_Loan"

## Turn 5 — Assistant

- Explained cloud container cannot write to user's Mac path.
- Offered alternatives; user picked: commit to repo & push.
- Saved files under `Tata_Capital_Loan/` in the storybook repo on branch `claude/review-tata-capital-loan-9E6H6` and pushed.

---

## Action items for the user

1. Verify the sender headers in Gmail (Show Original) — SPF / DKIM / DMARC results for `tatacapital.com`.
2. Call **1860-267-6060** (look up the number independently) and confirm a CKYC registration `80053747848233` exists against your loan.
3. If you applied for a Tata Capital Housing loan, try the PDF password `22122022`.
4. After cloning this branch, copy `Tata_Capital_Loan/` to `~/dev/personal_projects/Tata_Capital_Loan` on your Mac.
