# Wayfin — product spec

Wayfin is a member-price hotel booking product: web app, mobile app (iOS + Android) and a back office.
Behaviour is modelled on a reference member-price hotel app (recorded on iOS, 25 Nov 2026). Brand, name,
mascot and copy are our own. Our mascot is **Finn**, a small friendly whale who "talks" in speech bubbles.

Prices are in USD by default. Members see member prices; guests see "Reveal price" and are pushed to join.

## 1. Screens and flows (mobile first; web mirrors them)

### 1.1 Splash / auth
- Logo + tagline "Better hotel prices for members."
- Buttons: Continue with Apple, Continue with Google, Continue with Email.
- Checkbox: "I agree to the terms of use and privacy policy" (required for sign-in).
- Link: Continue as guest.

### 1.2 Onboarding quiz (guest or new user), Finn talks in a bubble at each step
Progress bar at top, back arrow, Skip.
1. "Hi, I'm Finn." → Ready.
2. Nationality: searchable country list with flags.
3. Currency: AED, EUR, USD, EGP (single choice). Confirmation line: "US Dollar it is."
4. Savings by stay length: bar chart of what members save per trip (1–3 nights ~$30, 4–6 ~$80,
   7–14 ~$160, 2 weeks+ ~$290, always travelling $4,000+/yr). Button "Sounds good".
5. How often do you travel? (once a year or less, 2–3/yr, 4–6/yr, 6+/yr, monthly, more than monthly)
6. How old are you? (18–28, 29–44, 45–60, 61+)
7. Insight card: bell curve + "You travel more than 48% of people your age" + persona badge
   (e.g. "The Regular"). Button "Sounds good".
8. Hotel style: five-star/boutique, solid four-star, three-star clean and simple, it varies.
9. Social proof: 3 member reviews with stars.
10. "Save your progress": Apple / Google / Email, or "Maybe later".

Quiz answers are stored on the user profile and used to personalise trending destinations and sort.

### 1.3 Home (tab: Home)
- "Welcome back" + name (or Guest). Title "Where do you want to go?"
- Search field "Find a hotel or destination" → opens the search wizard.
- Trending destinations: horizontal paged carousel of big image cards (city name, country chip with flag,
  "Explore" button), page dots.
- In-app promo banner can slide down from the top (e.g. seasonal deal).

### 1.4 Search wizard (bottom sheet, Finn bubble changes per step)
Three collapsible sections, one open at a time; footer: Clear (left), Next (right, disabled until valid).
- **Where** — "Where would you like to go?" Autocomplete as you type: cities, airports, landmarks,
  hotels; each row = flag/icon, name, country. Selected value shows as a chip with flag.
- **When** — "Let's set your dates." Month-by-month calendar, range select (start + end circled,
  days between highlighted). Collapsed row shows "Jan 7 to Jan 16 · 9 nights".
- **Travellers** — "Who is travelling with you?" Steppers: Adults (12+), Children (0–12), Rooms.
  Guests: more than 1 room needs an account ("More rooms need an account").
- Next on the last step runs the search.

### 1.5 Results
- Header pill: back, city, "Jan 7–16 · 1 guest · 1 room", filter icon. Tapping the pill reopens the wizard.
- Skeleton cards while loading.
- Hotel card: swipeable image carousel with dots, badge "Members save 44%" (or "8% off"), name, star
  rating, room type line, refund chip (Non-refundable red / Free cancellation green), struck public price,
  member price, "Total incl. taxes & fees". Guests see a lock + "Reveal price" instead of the price.
- Bottom tab bar floats over the list.

### 1.6 Filters (bottom sheet)
- Search for hotels (by name).
- Sort by: star rating (highest first), price (low→high), price (high→low), biggest saving.
- Refund status chips: Non-refundable, Refundable.
- Hotel rating: 1–5 star chips.
- Price range: dual slider (min–max from the result set, e.g. $88–$6,419).
- Footer: Clear, Show results.

### 1.7 Hotel detail
- Full-width image gallery with dots, back button.
- Name, stars, address with pin.
- Member price card: "WAYFIN MEMBER PRICE" + "18% OFF" chip + "You save $161" + Finn.
- Amenities grid (icon + label: spa, internet, shower, bath, tea/coffee, safe, TV, minibar) + View all.
- About paragraph.
- Sticky footer: "Total for your stay" struck price + member price, Book now.
- Book now as non-member → membership paywall sheet.

### 1.8 Membership paywall (sheet) and Membership screen
- "Save $161 on this booking! Join and unlock member rates."
- Plans: Annual $89/yr ("only $7.42/month", "Save $30.88" ribbon) and Monthly $9.99/mo. Radio select.
- Subscribe now → payment (demo: mocked checkout; real build: Stripe Checkout).
- Membership screen: "You're on the Free plan", explanation, same plans, Subscribe now.

### 1.9 Booking (members)
- Review: hotel, room, dates, guests, price breakdown, cancellation policy.
- Guest details prefilled from profile (name must match passport).
- Confirm → booking created → voucher (PDF/QR) and it appears in My Trips.

### 1.10 My Trips (tab)
- Empty state: Finn asleep, "No trips yet", "Your next adventure awaits", Start exploring.
- List: upcoming / past, each with hotel image, dates, status; detail shows voucher + support link.

### 1.11 Profile (tab)
- Avatar initials + name.
- Account & membership: Personal details (full name, email, nationality; name changeable once),
  Membership, Payment methods.
- Preferences: Currency.
- Privacy & legal: Privacy and data, Legal.
- Information: About Wayfin. Sign out. App version.

### 1.12 Support
- WhatsApp chat with a human agent from hotel detail, booking and trips.

## 2. Back office (apps/admin)
- Sign-in (admin role via Firebase custom claim).
- Dashboard: bookings today, revenue, active members, conversion guest→member.
- Hotels: list, create/edit (images, stars, address, amenities, about), rooms and rates
  (public price, member price, refundable flag).
- Destinations: trending carousel order, images, country.
- Bookings: list + detail, status changes (confirmed, cancelled, refunded), resend voucher.
- Members: list, plan, renewal date, quiz persona.
- Promos: in-app banner text, dates.

## 3. Data model (Firestore collections, see packages/types)
`users`, `destinations`, `hotels` (with embedded `rooms`), `bookings`, `subscriptions`, `promos`.

## 4. Non-functional
- Strict TypeScript everywhere. Shared logic in packages; platform UI in apps.
- Web: SSR for destination and hotel pages (SEO), WCAG 2.2 AA, Core Web Vitals green.
- Tests: Vitest + Testing Library (unit), Playwright (web e2e), Maestro (mobile e2e).
- CI: lint, typecheck, test, build on every PR.
