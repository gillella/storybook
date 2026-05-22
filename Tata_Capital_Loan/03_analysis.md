# Analysis — "DATA FX DIGITALS" vs DATAFX PRIVATE LIMITED

## Question

The CKYC email names **"DATA FX DIGITALS"** as the entity whose KYC was registered. The CIN provided by the user (`U72900TG2022PTC...`) resolves to **DATAFX PRIVATE LIMITED** (`U72900TG2022PTC169544`). Are these the same entity?

## Findings

### 1. No separate MCA registration found for "DATA FX DIGITALS"

Searches across MCA portal, ZaubaCorp, and other corporate registries did **not** return a registered company or LLP named "DATA FX DIGITALS" or "DATAFX DIGITALS". If it were a separate Private Limited / LLP, it would have its own CIN/LLPIN and show up.

### 2. Password hint requires an incorporation date

The email's instruction:

> Please enter your date of incorporation in the format ddmmyyyy to open the file.

This password format is only meaningful for an entity that **has an incorporation date** — i.e., a company or LLP registered under the Companies Act / LLP Act. Sole proprietorships and unregistered firms do not have an "incorporation date" in the MCA sense.

### 3. Most likely explanations (in order of probability)

1. **Trade name / brand name.** "DATA FX DIGITALS" is the operating / brand name used by **DATAFX PRIVATE LIMITED** in business with Tata Capital. Common in India where companies operate under a slightly different commercial name.
2. **Form-fill variant.** The legal name was entered as "DATA FX DIGITALS" on the loan / KYC application form (possibly by the relationship manager), but the CKYC system stores against the actual CIN.
3. **Sister concern / unregistered firm.** Less likely given the ddmmyyyy password instruction.

## Conclusion

The KYC almost certainly belongs to **DATAFX PRIVATE LIMITED** (CIN `U72900TG2022PTC169544`).

- **PDF password to try first:** `22122022` (22 Dec 2022)
- If that fails: ask Tata Capital Housing Finance to confirm the registered entity name and incorporation date on file.

## Open questions for the user

- Did you apply for a Tata Capital Housing Finance loan in the name of DATAFX Private Limited (or DATA FX DIGITALS)?
- Is "DATA FX DIGITALS" a trade name you actively use for the company?
- Is there a separate sole proprietorship by that name (with GST / Udyam registration only, not MCA)?
