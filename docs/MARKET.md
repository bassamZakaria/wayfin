# Market analysis and the feature we add

As of 25 Nov 2026. Sources are linked inline.

## The market in one paragraph

Fitch expects Egyptians to make about 4.9 million outbound trips in 2026, growing to 5.2 million by 2029
([Business Today Egypt](https://www.businesstodayegypt.com/amp/1/6954/Egypt’s-tourism-revenues-to-rise-to-17-8B-in-2026)),
with most trips going to Middle East destinations for affordability, family links and Hajj
([The Tourism International](https://thetourisminternational.com/?p=9503)). The audience is price-sensitive and
pays with cards that have had foreign-currency caps since late 2022. Banks have eased those caps since August 2025,
and NBE and CIB cut card FX markups from 5% to 3%
([Business Today Egypt](https://www.businesstodayegypt.com/amp/1/6607/Leading-banks-ease-FX-restrictions-amid-rising-currency-stability-in)).
Cash withdrawals abroad are still mostly capped at USD 150–250 a month ([nsave](https://www.nsave.com/article/card-foreign-currency-limits-egypt)).

## Competitors

| Player | Model | What it means for a member-price app |
|---|---|---|
| Booking.com Genius | Free loyalty, 10–20% off selected stays by level ([ShopBack](https://www.shopback.com.au/blog/travel/bookingcom-cheaper-booking-direct-hotel-genius-worth)) | The free benchmark. A paid plan must clearly beat it. |
| Expedia / Hotels.com One Key | Free; member prices plus OneKeyCash (1% at Blue) ([Ecommerce Paradise](https://ecommerceparadise.com/hotels-com-vs-booking/)) | Same: free member pricing is table stakes. |
| Agoda VIP | Free; VIP Bronze from the first booking ([ShopBack](https://www.shopback.com/blog/travel/us-agoda-vs-booking-vs-hotels-com-vs-expedia-us-hotels-when-each-is-cheapest-2026)) | Strong on independents in Asia and the Middle East. |
| Wego (MENA) | Metasearch + booking; added valU instalments (6–60 months) in Egypt on 21 Jul 2026 ([Wego](https://blog.wego.com/buy-now-pay-later-flights-egypt-valu/)) | The local rival already offers instalments. |
| Tripadvisor Plus (closed 2024) | Paid $99/yr hotel discounts | The warning: hotel chains objected to rates below their published prices, and it shut after three years ([Skift](https://skift.com/2024/03/04/tripadvisor-plus-is-officially-dead-heres-why-it-didnt-work)). |

## What the reference app does well

- **The quiz sells the membership.** It asks about stay length and travel frequency, then shows a savings chart and a persona before asking for money.
- **Prices stay behind a closed group.** Guests see "Reveal price", which avoids the public-undercutting problem that ended Tripadvisor Plus.
- **WhatsApp support from a human.** This fits how Egyptians already buy travel.

## Gaps

1. **Visas.** Egyptians need a visa for Schengen, the UK and the US. Booking a hotel is often the first step of a visa application, but the app treats a hotel as a holiday purchase only.
2. **Paying in EGP.** Prices are in USD. Card FX caps and fees make USD checkout fragile for many users.
3. **Instalments.** Wego now offers valU at checkout. A paid membership plus a large upfront hotel payment is a hard sell without it.

## The feature we add: visa-ready booking

**Problem.** Schengen consulates in Cairo require proof of accommodation, such as a confirmed or prepaid hotel reservation
([Czech Embassy Cairo](https://mzv.gov.cz/cairo/en/visa_and_consular_information/short_term_visa/amended_harmonised_list_of_documents_for_1/index.html)).
Germany asks for a valid reservation with a booking number and PIN
([German Embassy Cairo](https://kairo.diplo.de/resource/blob/1667152/7589b163b053cdb98e4ddde85d8fddb3/info-business-english-data.pdf)).
Malta requires the reservation to match the flight dates ([VFS Global](https://visa.vfsglobal.com/one-pager/malta/egypt/english/pdf/Short-Term-Visa-Requirements-Business-2026.pdf)).
Refusals are common: the global Schengen refusal rate was 14.8% in 2024 ([Business Today](https://www.businesstoday.in/amp/nri/visa/story/schengen-visa-rush-top-10-nations-that-are-most-likely-to-reject-your-visa-check-full-list-here-477776-2025-05-26)),
and secondary sources put Egyptian applicants higher, around 25%, though this is not official data
([europevisacheck](https://europevisacheck.com/schengen-visa/countries/egypt)). So travellers book a refundable hotel,
hope the visa comes through, and are afraid of losing the money.

**Solution.**
1. **A "Visa-ready" filter** shows only rooms with free cancellation (built in this repo).
2. **An embassy-ready confirmation** with the lead guest's name as on the passport, booking number, PIN, exact dates, and the hotel's address and phone. It can be printed or saved as a PDF (first version built in this repo).
3. **Next: "Visa refused? Cancel free."** The refund is guaranteed when the user uploads the refusal letter.
4. **Next: a checklist per consulate.** It uses the nationality from onboarding, so the app already knows who needs a visa.

**Why it fits.** It comes from the audience's real constraint, not a generic travel feature. It gives people a reason to book early, months before the trip, which is when the membership pays off. And it builds on data the app already collects in onboarding.

**How we'd measure it.** Share of bookings made in visa mode, the conversion rate from guest to member on visa-mode sessions, and cancellations after a visa refusal (a cost to watch).

## Also worth doing (ranked)

1. **EGP checkout** with local cards, Fawry and valU instalments, priced at a fixed EGP rate per booking.
2. **Price-drop rebooking.** For refundable bookings, re-check the price daily and rebook automatically when it drops.
3. **Family and group rooms.** The reference app needs an account for more than one room. Large families are common in this audience.
