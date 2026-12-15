# Project memory

## Product intent & audience

- AKAREB BREEDERS LTD — Ugandan agricultural/livestock enterprise site + e-commerce marketplace (Vite + React).
- Core offering: Boer goat sales (primary e-commerce), poultry, fisheries, Black Soldier Fly farming, premium pastures/forage seeds, consultancy, internships.
- Audience: farmers, youth/women entrepreneurs, agricultural institutions and investors in Uganda; admin users manage content.
- Target impression: premium agricultural enterprise (not a basic farm blog) — trust, quality breeding, sustainability, innovation, excellence.

## Brand personality & voice

- Professional, trustworthy, community-empowering; warm but premium.
- Voice emphasizes quality genetics, sustainability/circular farming, and youth/rural empowerment.
- Educational tone in goat terminology section (Kid, Doe, Doeling, Buck/Billy, Buckling, Yearling).

## Visual design & UX direction

- Brand palette: warm brown + forest green, gold accents; editorial farm photography with generous white space.
- Full 11-item nav: Home, About Us, Our Products, Goat Sales, Poultry, Fisheries, Black Soldier Fly Farming, Pastures & Seeds, Consultancy Services, Internships, Contact Us.
- Homepage: large agricultural hero ("WELCOME TO AKAREB BREEDERS LTD" / "Where Quality Hatches & Thrives."), three CTAs (Explore Products, Shop Goats, WhatsApp Contact), imagery of Boer goats, poultry, fish farming, pastures; services highlight section.
- Goat cards: photo, category/name, age, sex, pregnancy status, UGX price, availability, description, WhatsApp enquiry; click-through to detail view with more photos.
- WhatsApp ordering generates pre-filled message with category, age, price; availability shown honestly (not always "in stock").
- Contact: click-to-call links, WhatsApp buttons, email link, Google Maps embed, enquiry form (saves enquiries).
- Fully responsive, fast-loading, accessible navigation, SEO, social integration, optimized images.

## Decisions, constraints & rationale

- Goat catalog seeded into database with categories: Kids (M 450k, F 500k), Does (1–2y 1.2M, 3y 800k), Doelings (6–12m 1.2M), Pregnant Doe (1–2y 1.8M), Bucks (2 entries — amounts ambiguous, intentionally hidden until confirmed), Bucklings (850k).
- Internship packages: 150k without accommodation; 250k with accommodation/meals; WhatsApp application button.
- Admin dashboard manages goats (photos, prices, ages, descriptions, availability), products/services, enquiries, internship info, and company contact details — no code edits required.
- Secure admin sign-in: first created account is assigned administrator role. Authentication requirements exist; credentials must go in secure storage only — never in code or memory.
- Database security: public read policies restricted to public catalog/enquiry tables; broad default grants tightened; a public admin-check helper was replaced with admin-role checks inside policies (visitors can view listings without elevated permissions).
- Build hygiene: replaced older JS string helpers and untyped formatter callbacks; project builds cleanly and passes DB security checks.
- Admin-only publication of services is supported alongside the seeded goat catalog.

## Open questions & assumptions

- Buck prices are unconfirmed: "UGX 1,000,500,000" and "UGX 2 million thousand" are ambiguous — confirm exact amounts before publishing.
- Real company profile and internship poster were referenced as design sources; imagery may need eventual replacement with authentic farm photos.
- Google Maps embed uses Soroti City location (Obilai, Omodoi); exact map pin placement unverified.
- Assumption: availability statuses will be actively maintained by the administrator; initial seeded availability is provisional.
- SEO/social URLs and hosting/HTTPS setup details not yet specified.