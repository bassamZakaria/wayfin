import { PackageExtra, PageSlug, Plan, type CurrencyCode, type Localized } from "@wayfin/types";

type PaidPlan = Exclude<Plan, "free">;

const L = (en: string, ar: string): Localized => ({ en, ar });
const img = (seed: string, w = 1200, h = 800) => `https://picsum.photos/seed/wayfin-${seed}/${w}/${h}`;

export type PackageSeed = {
  id: string; destinationId: string; hotelId: string; title: Localized; summary: Localized; nights: number;
  extras: PackageExtra[]; priceTotal: number; publicTotal: number; currency: CurrencyCode; image: string;
  validFrom: string; validTo: string;
};

export const packageSeeds: PackageSeed[] = [
  {
    id: "istanbul-5-nights-transfer", destinationId: "ist", hotelId: "galata-courtyard-suites",
    title: L("Istanbul, 5 nights with airport transfer", "إسطنبول 5 ليالي مع توصيل من المطار"),
    summary: L("Galata Courtyard Suites, breakfast daily, and a driver waiting at arrivals.", "جالاتا كورتيارد سويتس، فطار كل يوم، وسواق مستنيك في صالة الوصول."),
    nights: 5, extras: [PackageExtra.AirportTransfer, PackageExtra.Breakfast], priceTotal: 64_000, publicTotal: 79_500, currency: "USD",
    image: img("pkg-ist"), validFrom: "2026-11-01", validTo: "2027-03-31",
  },
  {
    id: "dubai-4-nights-visa", destinationId: "dxb", hotelId: "creekside-pearl-hotel",
    title: L("Dubai, 4 nights with visa help", "دبي 4 ليالي مع مساعدة في الفيزا"),
    summary: L("Creekside Pearl Hotel, free cancellation if your visa is refused, and a city tour.", "كريك سايد بيرل، إلغاء مجاني لو الفيزا اترفضت، وجولة في المدينة."),
    nights: 4, extras: [PackageExtra.VisaHelp, PackageExtra.CityTour], priceTotal: 52_000, publicTotal: 61_000, currency: "USD",
    image: img("pkg-dxb"), validFrom: "2026-11-01", validTo: "2027-02-28",
  },
  {
    id: "london-6-nights-breakfast", destinationId: "lon", hotelId: "southbank-wharf-hotel",
    title: L("London, 6 nights by the river", "لندن 6 ليالي جنب النهر"),
    summary: L("Southbank Wharf Hotel with breakfast, ten minutes' walk from the London Eye.", "ساوث بانك وارف مع الفطار، على بعد عشر دقايق مشي من عين لندن."),
    nights: 6, extras: [PackageExtra.Breakfast, PackageExtra.AirportTransfer], priceTotal: 128_000, publicTotal: 156_000, currency: "USD",
    image: img("pkg-lon"), validFrom: "2027-01-05", validTo: "2027-04-30",
  },
  {
    id: "paris-3-nights-tour", destinationId: "par", hotelId: "le-marais-petite-maison",
    title: L("Paris, 3 nights in Le Marais", "باريس 3 ليالي في الماريه"),
    summary: L("Le Marais Petite Maison and a guided walk through the old town.", "لو ماريه بوتيت ميزون وجولة مع مرشد في المدينة القديمة."),
    nights: 3, extras: [PackageExtra.CityTour], priceTotal: 58_500, publicTotal: 67_000, currency: "USD",
    image: img("pkg-par"), validFrom: "2026-11-15", validTo: "2027-03-15",
  },
];

export const planPerks: Record<PaidPlan, Localized[]> = {
  [Plan.enum.annual]: [
    L("Member prices on every hotel, all year", "أسعار الأعضاء على كل الفنادق طول السنة"),
    L("Pays for itself in about one trip", "بتغطي تمنها في رحلة واحدة تقريبًا"),
    L("Priority WhatsApp support", "أولوية في الدعم على واتساب"),
  ],
  [Plan.enum.monthly]: [
    L("Member prices on every hotel", "أسعار الأعضاء على كل الفنادق"),
    L("Cancel any month", "تقدر تلغي في أي شهر"),
  ],
};

export const quizLabels = {
  currencies: { USD: L("US Dollar", "دولار أمريكي"), EUR: L("Euro", "يورو"), AED: L("UAE Dirham", "درهم إماراتي"), EGP: L("Egyptian Pound", "جنيه مصري") },
  savingsByStay: [
    { label: L("1–3 nights", "1–3 ليالي"), amountCents: 3_000 },
    { label: L("4–6 nights", "4–6 ليالي"), amountCents: 8_000 },
    { label: L("7–14 nights", "7–14 ليلة"), amountCents: 16_000 },
    { label: L("2 weeks+", "أكتر من أسبوعين"), amountCents: 29_000 },
    { label: L("Always travelling (a year)", "على طول مسافر (في السنة)"), amountCents: 400_000 },
  ],
  frequencies: {
    "yearly-or-less": L("Once a year or less", "مرة في السنة أو أقل"),
    "2-3": L("2–3 times a year", "2–3 مرات في السنة"),
    "4-6": L("4–6 times a year", "4–6 مرات في السنة"),
    "6-plus": L("More than 6 times a year", "أكتر من 6 مرات في السنة"),
    monthly: L("About once a month", "تقريبًا مرة كل شهر"),
    "more-than-monthly": L("More than once a month", "أكتر من مرة في الشهر"),
  },
  ages: { "18-28": L("18–28", "18–28"), "29-44": L("29–44", "29–44"), "45-60": L("45–60", "45–60"), "61-plus": L("61+", "+61") },
  styles: {
    "five-star": L("Five-star or boutique", "خمس نجوم أو بوتيك"),
    "four-star": L("A solid four-star", "أربع نجوم محترم"),
    "three-star": L("Three-star, clean and simple", "تلات نجوم نضيف وبسيط"),
    varies: L("It depends on the trip", "على حسب الرحلة"),
  },
} as const;

export const reviewSeeds = [
  { name: L("Karim G.", "كريم ج."), stars: 5, text: L("Booked three city breaks. Prices were lower than the big sites every time.", "حجزت تلات رحلات، والأسعار كانت أقل من المواقع الكبيرة كل مرة.") },
  { name: L("Hala A.", "هالة أ."), stars: 5, text: L("Support sorted everything over a couple of WhatsApp messages.", "الدعم خلّص كل حاجة في رسالتين على واتساب.") },
  { name: L("Yasmine E.", "ياسمين إ."), stars: 5, text: L("I saved enough on one trip to pay for the membership.", "وفّرت في رحلة واحدة اللي يغطي تمن الاشتراك.") },
];

type PageSeed = { title: Localized; intro: Localized; sections: { heading: Localized; body: Localized }[] };

export const pageSeeds: Record<PageSlug, PageSeed> = {
  [PageSlug.HowItWorks]: {
    title: L("How Wayfin works", "Wayfin بيشتغل إزاي"),
    intro: L("Hotels give closed groups lower prices than they can show in public. Members are that group.", "الفنادق بتدي المجموعات المقفولة أسعار أقل من اللي تقدر تعرضها للعامة. الأعضاء هما المجموعة دي."),
    sections: [
      { heading: L("Search like anywhere else", "دوّر عادي"), body: L("Pick a city, dates and who's travelling. You see every hotel with its public price.", "اختار المدينة والتاريخ والمسافرين، وهتشوف كل الفنادق بسعرها العادي.") },
      { heading: L("Join to reveal member prices", "اشترك واكشف أسعار الأعضاء"), body: L("Members see the lower price on every hotel. Most trips save more than the yearly fee.", "الأعضاء بيشوفوا السعر الأقل على كل فندق. أغلب الرحلات بتوفّر أكتر من تمن الاشتراك السنوي.") },
      { heading: L("Book and get your confirmation", "احجز واستلم التأكيد"), body: L("You get a booking number and hotel PIN right away, ready for a visa appointment.", "بتاخد رقم الحجز وكود الفندق على طول، جاهزين لميعاد الفيزا.") },
      { heading: L("Talk to a real person", "كلّم إنسان حقيقي"), body: L("Questions before or during your trip go to our team on WhatsApp.", "أي سؤال قبل أو أثناء الرحلة بيروح لفريقنا على واتساب.") },
    ],
  },
  [PageSlug.Faq]: {
    title: L("Questions people ask", "أسئلة بتتسأل كتير"),
    intro: L("If yours isn't here, message us on WhatsApp.", "لو سؤالك مش هنا، ابعتلنا على واتساب."),
    sections: [
      { heading: L("Why are member prices lower?", "ليه أسعار الأعضاء أقل؟"), body: L("Hotels can offer closed groups rates they can't advertise publicly. We pass those rates to members without a markup on top.", "الفنادق تقدر تدي مجموعات مقفولة أسعار ماينفعش تعلن عنها. إحنا بنوصّل الأسعار دي للأعضاء من غير زيادة.") },
      { heading: L("What if the membership doesn't pay for itself?", "ولو الاشتراك ماغطّاش تمنه؟"), body: L("If your bookings in the first year save less than the annual fee, we refund the difference. Ask on WhatsApp with your booking numbers.", "لو حجوزاتك في أول سنة وفّرت أقل من تمن الاشتراك السنوي، بنرجعلك الفرق. ابعت أرقام الحجوزات على واتساب.") },
      { heading: L("Can I use a booking for a visa application?", "ينفع أستخدم الحجز في الفيزا؟"), body: L("Yes. Turn on visa-ready mode to see only free-cancellation rooms, then print the confirmation with booking number and PIN.", "أيوه. شغّل وضع التأشيرة عشان تشوف غرف بإلغاء مجاني بس، واطبع التأكيد برقم الحجز والكود.") },
      { heading: L("Which currencies can I pay in?", "أدفع بأنهي عملة؟"), body: L("Prices show in US dollars. You can switch the display currency in your profile.", "الأسعار بالدولار، وتقدر تغيّر عملة العرض من حسابك.") },
      { heading: L("How do I cancel?", "ألغي إزاي؟"), body: L("Open the trip in My trips. Refundable bookings can be cancelled until the date shown.", "افتح الرحلة من رحلاتي. الحجوزات اللي ليها إلغاء مجاني تتلغي لحد التاريخ المكتوب.") },
    ],
  },
  [PageSlug.About]: {
    title: L("About Wayfin", "عن Wayfin"),
    intro: L("We help people from Egypt travel abroad for less, with a human on the other end.", "بنساعد الناس من مصر يسافروا برّه بتكلفة أقل، ومعاهم إنسان يرد عليهم."),
    sections: [
      { heading: L("Why we started", "بدأنا ليه"), body: L("Card limits, visa paperwork and big booking sites that don't answer. We wanted one place that handles all of it.", "حدود الكروت، ورق الفيزا، ومواقع حجز كبيرة ماحدش بيرد فيها. كنا عايزين مكان واحد يحل ده كله.") },
      { heading: L("Finn", "فين"), body: L("Our whale, Finn, shows up when you need a hand. Real people are behind him.", "الحوت بتاعنا فين بيظهر لما تحتاج مساعدة، ووراه ناس حقيقيين.") },
    ],
  },
  [PageSlug.Privacy]: {
    title: L("Privacy", "الخصوصية"),
    intro: L("What we collect, why, and who we share it with.", "بنجمع إيه، وليه، وبنشاركه مع مين."),
    sections: [
      { heading: L("What we collect", "بنجمع إيه"), body: L("Your name as on your passport, email, nationality, and your bookings.", "اسمك زي الباسبور، الإيميل، الجنسية، وحجوزاتك.") },
      { heading: L("Who we share it with", "بنشاركه مع مين"), body: L("Hotels and hotel suppliers, to make your booking, and payment providers. We don't sell your data.", "الفنادق وموردين الفنادق عشان نعمل الحجز، وشركات الدفع. مابنبيعش بياناتك.") },
      { heading: L("Your choices", "اختياراتك"), body: L("Ask on WhatsApp to export or delete your data.", "اطلب على واتساب تصدير بياناتك أو مسحها.") },
    ],
  },
  [PageSlug.Terms]: {
    title: L("Terms", "الشروط"),
    intro: L("The short version of the rules for using Wayfin.", "النسخة المختصرة من قواعد استخدام Wayfin."),
    sections: [
      { heading: L("We are the intermediary", "إحنا الوسيط"), body: L("The hotel provides your stay. We arrange the booking and support you.", "الفندق هو اللي بيقدّم الإقامة، وإحنا بنرتّب الحجز وبنساعدك.") },
      { heading: L("Prices and changes", "الأسعار والتغييرات"), body: L("We re-check the price before you pay. If it changed, you confirm the new total first.", "بنراجع السعر قبل ما تدفع. لو اتغيّر، بتأكد على السعر الجديد الأول.") },
      { heading: L("Membership", "الاشتراك"), body: L("Membership renews until you cancel. Cancelling stops the next renewal.", "الاشتراك بيتجدد لحد ما تلغيه، والإلغاء بيوقف التجديد الجاي.") },
    ],
  },
  [PageSlug.Membership]: {
    title: L("Membership", "العضوية"),
    intro: L("One fee, member prices on every hotel.", "اشتراك واحد، وأسعار الأعضاء على كل الفنادق."),
    sections: [
      { heading: L("What members get", "الأعضاء بياخدوا إيه"), body: L("The lower price on every hotel, priority support and free cancellation filters for visa trips.", "السعر الأقل على كل فندق، أولوية في الدعم، وفلتر الإلغاء المجاني لرحلات الفيزا.") },
      { heading: L("Does it pay off?", "هل يستاهل؟"), body: L("A typical 4–6 night stay saves about $80 for a member.", "إقامة عادية من 4 لـ6 ليالي بتوفّر للعضو حوالي 80 دولار.") },
    ],
  },
};

export const promoSeed = {
  id: "winter-2026",
  text: L("Winter deals: up to 30% off in Istanbul and Dubai", "عروض الشتا: خصم لحد 30٪ في إسطنبول ودبي"),
  href: "/packages",
  startsAt: "2026-11-01T00:00:00.000Z",
  endsAt: "2027-02-28T23:59:59.000Z",
};

export const personaLabels = {
  explorer: L("The Explorer", "المستكشف"),
  regular: L("The Regular", "المسافر الدايم"),
  occasional: L("The Weekender", "مسافر الإجازات"),
};

export const COUNTRY_CODES = (
  "EG SA AE KW QA BH OM JO LB SY IQ PS YE LY TN DZ MA SD MR SO DJ KM TR IR PK IN BD LK NP AF CN JP KR ID MY SG TH VN PH " +
  "GB IE FR DE IT ES PT NL BE LU CH AT DK SE NO FI IS PL CZ SK HU RO BG GR CY MT HR SI RS BA ME MK AL UA RU BY LT LV EE GE AM AZ KZ UZ " +
  "US CA MX BR AR CL CO PE VE EC UY PY BO CU DO JM AU NZ ZA NG KE ET GH TZ UG RW SN CI CM AO ZW ZM MZ MG ER SS TD NE ML BF"
).split(" ");
