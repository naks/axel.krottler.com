# axel.krottler.com som Astro-blogg: design

Datum: 7 december 2026. Beslutat i tråden med Axel.

## Syfte

axel.krottler.com är Axels personliga blogg. Läsarna är kompisar och kollegor, och de ska förstå hur Axel tänker om vissa saker (struktur, planering, arbetssätt). Sidan ska kännas genomarbetad: "riktigt fint" betyder här typografi, lugn layout och snabb sida, inte effekter.

I dag är bloggen en WordPress-installation under krottler.com/axel/ hos one.com, som sägs upp. Den nya sajten ska ersätta den helt.

## Mål

- En statisk Astro-sajt på GitHub Pages som ser ut som skiss A ("Index") i [Skisser för axel.krottler.com](https://claude.ai/artifact/5Q368SHZZ2tVw6jr9meS5b).
- Följer designsystemet "Axel Krottler" (artifact Pk87ZwEz5xf5ZCRwJyWCp9): Gambetta för rubriker, Inter för brödtext, paper #F7F5EF, ink #1A1A1A, muted #666666, hairline #D9D6CC, paper-raised #EFECE3, sage #A4B39B, forest #263B32. Ingen färgad text, länkar är ink och understrukna, inga emojis, inga tankstreck, sentence case.
- Nya inlägg är markdown-filer. Axel skickar texten till Claude, som gör inlägget och lägger upp det. Ingen editor eller CMS behövs.
- Gamla länkar fortsätter att fungera.

## Icke-mål

- Inget kontaktformulär, inga kommentarer, ingen analys/kakbanner, ingen sökfunktion.
- Ingen engelsk/svensk språkväxling. Nya texter skrivs på engelska; enstaka svenska inlägg är tillåtna.
- Inget telefonnummer på sajten.

## Anti-mål

- Att det ser ut som en standardmall eller ett tema.
- Att gamla adresser ger 404 efter flytten.
- Tunga sidor: inga klientramverk, inget JavaScript som inte behövs.

## Innehåll och sidor

| Sida | Adress | Innehåll |
|---|---|---|
| Startsida | `/` | Skiss A: namn och meny, kort introduktion, de nya inläggen som lista (datum, lästid, titel, en rad sammanfattning), länk till arkivet, sidfot med LinkedIn, X, e-post. |
| Inlägg | `/ÅÅÅÅ/MM/slug/` | Som skissens inläggssida: datum, lästid, titel, ingress, brödtext max 680 px, bilder med bildtext, citat i Gambetta kursiv, länk till föregående inlägg och alla inlägg. |
| Arkiv | `/archive/` | De 84 äldre inläggen 2010–2017, grupperade per år, på originalspråk. |
| Now | `/now/` | Dagens Now-sida (uppdaterad 2023-10-15) överförd. |
| About | `/about/` | Kort bakgrund från dagens About plus LinkedIn. |
| RSS | `/rss.xml` | Alla huvudinlägg. |
| Sitemap | `/sitemap-index.xml` | Via @astrojs/sitemap. |
| 404 | `/404.html` | Enkel sida i samma stil med länk till startsidan. |

Huvudinlägg (syns på startsidan): de fyra från 2021–2025 och alla nya. Arkivinlägg: de 84 från 2010–2017. Skillnaden styrs av ett fält i frontmatter (`archived: true`).

Huvudinläggen i dag: "How I structure my files on my computer (and my life)" (2025-01-02), "A Beginner's Guide to Project Management" (2023-10-15), "OKR – Objectives and Key Results" (2023-08-28), "My personal work task management" (2021-03-31). Inga inlägg finns 2018–2020. Utkast och privata inlägg tas inte med.

Introduktionstexten på startsidan och About-texten är Claudes förslag (About utgår från dagens text, kortad) och ska godkännas av Axel innan lansering.

Meny på alla sidor: Writing (startsidan), Now, About. Arkivet nås från startsidan och sidfoten. (Claudes beslut.)

## Källa för gammalt innehåll

Privata repot `naks/krottler-arkiv`, mappen `axel.krottler.com/`: `inlagg/` och `sidor/` (markdown), `json/` (rå WP-JSON med kategorier, taggar, kommentarer), `filer/krottler.com/axel/wp-content/uploads/...` (753 filer). Kopiera bara bilder som används i inläggen, inte alla storlekar. Kommentarer och taggar tas inte med. En bild saknas redan (OKR-2048x1051.png); använd närmaste mindre storlek.

## Teknik (beslutat)

- Astro från grunden (tomt projekt), inte Astros bloggmall eller ett tema.
- Innehåll som content collection (`src/content/posts/*.md`) med schema: title, date, summary, archived, lang (valfri).
- Utseendet hämtas ur skissens artboards `Main.dc.html` och `Post.dc.html` (exakta storlekar, avstånd och färger står där inline) och designsystemets `project/README.md` och `project/tokens.json`. Arkiv, Now, About och 404 använder samma kolumn och typskala som startsidan. Claude har läsåtkomst till båda.
- Typsnitt självhostade som woff2, kopierade från designsystemets `project/fonts/` (Gambetta-Variable, Gambetta-VariableItalic, Inter-Variable) (Gambetta under ITF Free Font License, Inter under OFL).
- Inga klientsidiga ramverk. Senaste stabila Astro och Node 22 (Claudes beslut).
- `<html lang>` styrs av `lang` i frontmatter, standard `en`. Inget annat påverkas.
- Bilder i huvudinläggen går genom Astros bildoptimering; arkivbilder kopieras som de är. Alt-text skrivs av Claude för huvudinläggen, arkivbilder får bildtext eller tom alt om de är dekorativa.
- Metadata: titel "Inläggstitel · Axel Krottler", meta description från summary, favicon med initialerna AK i ink på paper. Ingen OG-bild i första versionen.
- Nytt publikt repo `naks/axel.krottler.com`, publicering med GitHub Actions (withastro/action) till GitHub Pages.

## Adresser och vidarebefordran

- Inläggens adressform behålls: `krottler.com/axel/2025/01/slug/` blir `axel.krottler.com/2025/01/slug/`. Tre inlägg har numeriska slugs (`/2016/02/973/`, `/2013/03/650/`, `/2013/03/640/`) och behåller dem.
- Arkivinläggen ligger på samma adressform `/ÅÅÅÅ/MM/slug/`, och `/archive/` länkar dit. Slugs och datum tas exakt från WP-JSON i arkivet.
- Gamla sidor: `/axel/` → `/`, `/axel/blog/` → `/`, `/axel/now/` → `/now/`, `/axel/contact/` → `/about/`, `/axel/feed/` → `/rss.xml`. Kategori-, tagg- och `?p=`-adresser går till `/`.
- Vidarebefordran från krottler.com/axel/* görs i krottler.com-repot av den tråden, som regel `/axel/<rest>` → `https://axel.krottler.com/<rest>`. Claude skickar listan ovan till den tråden.
- Under granskningen nås sajten på `naks.se/axel.krottler.com/` (eftersom naks.github.io har egen domän). Astro-inställningen `base` sätts till `/axel.krottler.com` tills bytet, och tas bort när CNAME `axel.krottler.com` läggs till. Styrs av en miljövariabel i bygget så att länkar, bilder, RSS och sitemap följer med. Claude lägger `public/CNAME` vid bytet.

## Lansering

- Repot och GitHub Pages skapas först efter Axels ok (repo skapas av Claude, Pages slås på av Axel eftersom Pages-API:et är blockerat från molnet).
- DNS: `axel` CNAME `naks.github.io` läggs in i Cloudflare-zonen för krottler.com vid bytet 14–15 dec, enligt checklistan. Rörs inte nu.

## Lämnat till byggaren

- Exakt komponentstruktur, filnamn och CSS-organisation.
- Lästid (ord/220, avrundat uppåt).
- Hur WordPress-markdown städas (tomma rader, inbäddningar). Inbäddade YouTube/Spotify i arkivinlägg kan bli vanliga länkar.
- Sammanfattningsraden för de fyra huvudinläggen skrivs från ingressen och visas för Axel.
