# A2P 10DLC registration checklist - branded+Flow (via Twilio)

Drafted 2026-06-11. This registers branded+Flow's own texting (appointment confirmations, lead follow-up). Each client install gets its own registration later, under the client's business identity.

**Fee and timeline rule:** numbers below are typical ranges. Twilio and the carriers change them. Verify the current amount in the Twilio console before paying anything.

**CIPA is separate from this checklist.** A2P 10DLC covers text messaging only. The California all-party consent disclosure for recorded calls must live in the receptionist's call opening (Marissa's greeting in the Retell call flow). Registering A2P does nothing for call consent. Two different compliance items, both required before go-live.

---

## Step 0 - Confirm entity facts (Jen, before anything in Twilio)

- [x] Entity type: LLC (confirmed by Jen 2026-06-11). Register on the standard business brand path.
- [ ] Have the LLC's EIN ready. Brand registration requires the EIN and it must exactly match the LLC's IRS record (legal name, address) letter-perfect. An EIN tied to a prior sole-prop identity will fail vetting.
- ~~If sole proprietor: Twilio has a separate Sole Proprietor brand path with lower throughput limits and its own (smaller) fees. It uses personal/business info instead of an EIN. Verify current requirements in the Twilio console.~~ (Struck 2026-06-11: entity is an LLC; the sole-prop path does not apply.)
- [ ] Legal business name (exact registered LLC name from formation docs), business address, website (brandedandflow.com), and a contact email and phone. These must be consistent everywhere.
- ~~Decision flag: if branded+Flow is currently a sole prop but plans to form an LLC soon, register AFTER the LLC exists to avoid re-registering. Jen's call.~~ (Resolved 2026-06-11: the LLC exists; register under it.)

## Step 1 - Twilio account prerequisites

Where: Twilio Console > Account, and Console > Phone Numbers.

- [ ] Upgraded (paid) Twilio account, not trial.
- [ ] At least one 10-digit local US number purchased that will send the texts.
- [ ] A Messaging Service created (Console > Messaging > Services) with that number in its sender pool. Campaigns attach to a Messaging Service.

## Step 2 - Create the Customer Profile (Trust Hub)

Where: Twilio Console > Trust Hub > Customer Profiles (also reachable via Messaging > Regulatory Compliance).

- [ ] Create a primary Customer Profile with the legal business info from Step 0.
- [ ] Business type, EIN (if LLC), address, authorized representative (Jen).
- [ ] Submit and wait for approval. Typically fast (minutes to a couple of business days). Verify current timelines in the console.

## Step 3 - Register the Brand

Where: Twilio Console > Messaging > Regulatory Compliance > Onboarding (A2P 10DLC), or Trust Hub > A2P Messaging.

- [ ] Register branded+Flow as the Brand, linked to the Customer Profile.
- [ ] One-time brand registration fee: low-volume standard brands have historically been around $4 one-time; standard brands cost more. Verify current amount in the Twilio console at this screen before submitting.
- [ ] Brand approval: often automatic within minutes to a few days. If identity verification fails (EIN mismatch is the usual cause), fix the mismatch and resubmit.

## Step 4 - Register the Campaign

Where: same A2P onboarding flow, after brand approval. The campaign attaches to the Messaging Service from Step 1.

- [ ] Use case: likely "Mixed" or "Low Volume Mixed" (appointment notifications + lead follow-up in one campaign). Verify which use cases the console offers and pick the cheapest one that honestly covers both.
- [ ] Campaign description (plain truth): "branded+Flow sends appointment confirmations and follow-up messages to people who contacted our business or booked a consultation. Recipients opted in by calling us, submitting a form, or booking an appointment."
- [ ] Message flow / opt-in description: state exactly how a person ends up getting a text (they called and the receptionist booked them, or they submitted their number on a form). Include the opt-in language used at capture.
- [ ] Opt-out handling: confirm STOP/HELP handling is on (Twilio Messaging Services have Advanced Opt-Out; verify it is enabled).
- [ ] Sample messages (campaigns require 2 to 5 samples). Use real templates:

  Sample 1 (appointment confirmation):
  "Hi [Name], this is branded+Flow confirming your call with Jen on [Date] at [Time]. Reply C to confirm or R to reschedule. Reply STOP to opt out."

  Sample 2 (appointment reminder):
  "Reminder: your consultation with branded+Flow is tomorrow at [Time]. Need to change it? Reply R. Reply STOP to opt out."

  Sample 3 (lead follow-up):
  "Hi [Name], thanks for reaching out to branded+Flow. Jen got your message and will get back to you by [Time]. Anything to add before then, just reply here. Reply STOP to opt out."

- [ ] Fees: expect a one-time campaign vetting fee (commonly in the $4 to $15 range) plus a recurring campaign fee of roughly $1.50 to $10 per month depending on use case. Verify current amounts in the Twilio console before submitting; do not budget off this checklist.
- [ ] Campaign review: typically a few business days, can stretch to 2 to 3 weeks if it goes to manual vetting. Plan client go-lives around this lag.

## Step 5 - After approval

- [ ] Confirm the campaign shows Approved/Registered in Console > Messaging > Regulatory Compliance.
- [ ] Confirm the sending number(s) are in the campaign's Messaging Service pool.
- [ ] Send a live test of each template to Jen's own phone. Check STOP works and the number keeps sending afterward to non-opted-out contacts.
- [ ] Record in this folder: brand SID, campaign SID, fees actually paid, approval dates.

## Common rejection causes (avoid up front)

- EIN/legal name mismatch with IRS records.
- Website missing, parked, or not matching the business name.
- Opt-in description vague ("we text our customers") instead of concrete.
- Sample messages without opt-out language.
- Public URLs in samples that are link shorteners (bit.ly etc.). Use full branded links.

## Repeat for clients

Every client install registers under the CLIENT's brand (their EIN, their business). branded+Flow's registration does not cover client traffic. Build this checklist into client onboarding intake.
