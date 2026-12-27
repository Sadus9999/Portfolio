# DEMIGOD · przekazanie projektu

Stan na 18 grudnia 2026. Michał projektuje w Figmie i ocenia kolejne iteracje na Vercel Preview. Rozmawiamy po polsku, treści strony są po angielsku.

## Zacznij tutaj

- Repozytorium [Sadus9999/Portfolio](https://github.com/Sadus9999/Portfolio/tree/feature/homepage-cms-v2). Pracuj wyłącznie na `feature/homepage-cms-v2`. Bez merge do `main` i bez publikacji produkcyjnej.
- Właściwa strona jest pod `/preview/home`. Pod `/` działa logowanie do CMS. Nie podmieniaj tych tras.
- [Ostatni podgląd przed przekazaniem](https://portfolio-8k3gj87iu-michals-projects-cd8247ef.vercel.app/preview/home) odpowiada `04fd0c2` z paralaksą myszy. Ten adres wskazuje konkretny deploy. Dla kolejnych commitów sprawdzaj SHA i status Ready na Vercel w projekcie `portfolio`.
- W commicie z tym dokumentem dochodzi istniejąca lokalna zmiana w `app/cms/CmsClient.tsx` dodająca filtr **Concept Art (No AI)**. Nie wymaga migracji danych. Nie publikowano treści CMS w ramach przekazania.
- Ostatnie zadanie wizualne jest wdrożone. Następny krok to ocena subtelności ruchu na sprzęcie Michała i kontrola mobilna. Nie ma decyzji o uruchomieniu produkcji.

## Lokalny podgląd strony bez kluczy CMS

Do sprawdzania wyglądu i animacji wystarczą Git, Node.js 24 z npm i dostęp do repozytorium. Na Windows uruchom w PowerShellu w nowej lokalizacji

```powershell
git clone --branch feature/homepage-cms-v2 --single-branch https://github.com/Sadus9999/Portfolio.git "$HOME\DEMIGOD-Preview"
if ($LASTEXITCODE -eq 0) { & "$HOME\DEMIGOD-Preview\Preview.cmd" }
```

Przy kolejnych uruchomieniach otwórz `Preview.cmd` w tym folderze. Po komunikacie Ready otwórz [podgląd](http://127.0.0.1:3000/preview/home). Zatrzymaj serwer przez Ctrl+C. Skrypt nie aktualizuje kodu z GitHuba. Jeśli potrzebujesz najnowszych zmian, w czystej kopii gałęzi roboczej wykonaj `git pull --ff-only`. Po zmianie zależności wykonaj ponownie `npm.cmd install --no-package-lock`.

Na innych systemach w katalogu repozytorium uruchom `npm install --no-package-lock`, a potem `npm run preview:local`. Serwer nasłuchuje tylko na 127.0.0.1. Tryb lokalny dotyczy strony /preview/home i jej metadanych. Korzysta z treści domyślnych i grafik z repozytorium. Google Fonts wymaga internetu. Do kontroli opublikowanych treści CMS użyj zwykłego trybu z R2. Nie kopiuj sekretów do tej kopii testowej.

## Drugi komputer z dostępem do CMS

Potrzebujesz dostępu do GitHub, Node.js i npm. Sprawdzone lokalnie na Windows z Node 24.12.0 i npm 11.6.2. Projekt używa Next.js 15.5.28 App Router, React 19.1.1 i TypeScript 5.9.2. Repozytorium nie zawiera lockfile. W świeżym katalogu w PowerShell wykonaj

```powershell
git clone --branch feature/homepage-cms-v2 --single-branch https://github.com/Sadus9999/Portfolio.git
Set-Location Portfolio
git status -sb
git log -1 --oneline
npm.cmd install --no-package-lock
Copy-Item .env.example .env.local
```

W istniejącej kopii najpierw sprawdź `git status -sb`, zachowaj lokalne zmiany, następnie wykonaj `git switch feature/homepage-cms-v2` i `git pull --ff-only origin feature/homepage-cms-v2`. Nie zastępuj istniejącego `.env.local`.

Uzupełnij `.env.local` z bezpiecznego źródła, np. konfiguracji Preview projektu Vercel, jeżeli masz dostęp. Git nie przenosi sekretów, sesji, ustawień Vercel, zawartości R2 ani historii rozmowy. Nie wklejaj kluczy do repozytorium ani czatu.

| Zmienne | Zastosowanie |
| --- | --- |
| `ADMIN_LOGIN`, `ADMIN_PASSWORD`, `SESSION_SECRET` | Logowanie i podpis sesji w `lib/auth.ts` |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Serwerowy klient S3 dla R2 |
| `R2_PUBLIC_URL` | Publiczny adres galerii i mediów |

Uruchom `npm.cmd run dev` i otwórz [lokalną stronę](http://localhost:3000/preview/home). Do weryfikacji zatrzymaj dev, wykonaj `npm.cmd run build`, potem opcjonalnie `npm.cmd run start`. W innych powłokach używaj `npm` zamiast `npm.cmd`. Sam build może przejść bez poprawnej konfiguracji R2, bo podgląd renderuje się dynamicznie.

## Projekt i zasady wizualne

Źródłem proporcji są [desktop](https://www.figma.com/design/YFD0Git67uYtjwVcps7v7H/Portfolio?node-id=1445-1104), [mobile 375 px](https://www.figma.com/design/YFD0Git67uYtjwVcps7v7H/Portfolio?node-id=1459-2247) i [menu mobilne](https://www.figma.com/design/YFD0Git67uYtjwVcps7v7H/Portfolio?node-id=1367-5477). Późniejsze ustalenia Michała dotyczą m.in. dividerów, szerokości CTA i ruchu. Zachowaj Demigod Design System, czarne tło, fioletowe światło, kontrast bieli, Orbitron, Cinzel i Inter. Strona ma pokazywać realizacje, a ruch ma wspierać ich czytelność.

- Desktop od 761 px. Wspólna pełna szerokość, marginesy 32 px, 12 kolumn i odstępy 24 px. Primary CTA maksymalnie trzy kolumny. Etykiety wielkimi literami, pierwsze słowo Black, reszta Regular. Przykłady to **VIEW** CASE STUDIES, **MORE** ABOUT ME i **SEE** ALL WORKS.
- Mobile do 760 px. Marginesy 16 px, cztery kolumny, przyciski prawie na cały wiersz. Nagłówki i linie 212 px z centralnym rozbłyskiem. Wyjątek stanowi Contact z lewym wyrównaniem i linią wygasającą w prawo jak na desktopie.
- Menu przezroczyste, z miękkim rozmyciem bez barwnej poświaty i ostrej krawędzi. Logo prowadzi do góry. Białe wypełnienie przechodzi w obrys, światło podąża za kursorem. Linki i See more mają świetlny efekt jak adres e-mail.

## Zachowanie strony w kolejności przewijania

1. **Intro i Hero.** Przy pierwszej wizycie intro zasłania stronę od pierwszej klatki. Obsłuż pominięcie, kolejne wejście w sesji, bezpośrednią kotwicę i ograniczony ruch. WebGL Hero v0.13 ma animowane logo, motion blur, planetę, pioruny i asteroidy. Bez liczników, sterowania prototypowego i napisu Scroll. Stare pliki `PlanetSequence.tsx` i `hero-sequence.ts` pozostały w drzewie. Nie uruchamiaj ponownie instalatora ZIP nad dopracowanym rendererem.
2. **Kamera.** Tylko przy WebGL, myszy, szerokości od 761 px, hover i precyzyjnym wskaźniku. Ruch przeciwny do kursora z tłumieniem, maksymalnie 2,2% wysokości widoku w poziomie i 1,4% w pionie. Bliższe asteroidy poruszają się mocniej. Wyjście kursora lub utrata fokusu przywraca środek. Wpływ myszy wygasa przed końcowym kadrem About. Nie przesuwaj napisów razem z kamerą.
3. **About me.** Tekst pisze się automatycznie po wejściu, bez kursora, z zachowaniem wyróżnień. Cała planeta pozostaje za rozwiniętym tekstem i odjeżdża dopiero z nim. What I do ma czarne tło bez planety.
4. **What I do?** Trzy kolejno pojawiające się karty o równych wymiarach niezależnie od długości opisu. Na telefonie karuzela z gestem i kropkami. Przy 375 px karta 295 × 530 px.
5. **Case Studies.** Asymetryczne karty w kolejności lewa, środkowa, prawa. Stała czytelna typografia bez skalowania razem z kartą. Hover porusza zdjęcie i odsłania opis, sam chevron podświetla się dopiero pod kursorem. Na telefonie trzy karty pionowo i link see all cases.
6. **Portfolio.** Najpierw centralny napis Portfolio, rozświetlenie linii od środka, fade BEST i wjazd WORKS od dołu. Nagłówek przechodzi do lewej w jeden wiersz i pozostaje widoczny. Pierwszy projekt zaczyna wchodzić jeszcze w trakcie tej zmiany. Duża pierwsza karta ustępuje drugiej, trzecia domyka górny rząd. Czwarta i piąta tworzą dolny rząd z See all works. Zachowaj asymetrię, równe tempo i chwilę na obejrzenie końcowego układu. Hover odsłania drugi podpis, lupka świeci tylko pod kursorem. Klik otwiera lightbox obrazu lub wideo. Mobile ma piętrowy tytuł, karuzelę i kropki, karta 288 × 359 px przy 375 px.
7. **Has experience.** Automatyczne pisanie tekstu i kolejno Brand, Product, Screen, AI. Na desktopie daj czas na przeczytanie, orientacyjnie trzy ruchy scrolla. Na telefonie dwie kolumny. Download CV wyświetla się dopiero po ustawieniu `capabilities.cvUrl` w CMS. Domyślna wartość jest pusta.
8. **Contact.** Animowane fale, e-mail z efektem światła i kopiowaniem. Potwierdzenie obok ikony. Duży obrys logo reaguje światłem i wypełnieniem, odwrotnie niż w menu. Zachowaj interakcję hełmu oraz ikony LinkedIn, Dribbble i Behance.

## Mapa kodu i ruch

Ścieżki w tej części są względem `app/preview/home/`, o ile nie podano inaczej.

| Pliki | Odpowiedzialność |
| --- | --- |
| `page.tsx`, `design.css`, `home.css`, `mobile.css` | Dane, skład sekcji, typografia, siatka i breakpointy |
| `HomeExperience.tsx`, `intro-session.ts`, `WebGLHero.tsx` | Zasłona intro, znacznik sesji `demigod_intro_seen`, montowanie i sprzątanie sceny |
| `public/home/demigod-hero-renderer.js` od korzenia repo | Samodzielny renderer z osadzonymi materiałami. Shader, kamera, skały, adaptacja jakości i awaryjny renderer programowy. Duże dane binarne zakodowane w JS, unikaj formatowania całego pliku |
| `useHomeReveal.ts`, `sectionScroll.ts`, `story.css`, `portfolio.css` | Geometria sticky, czas pozostawania w centrum, przejścia, pozycje i rozmiar kart, wyjście planety |
| `homeAnchors.ts`, `typing.ts`, `Meteors.tsx` | Obsługa kotwic, pisanie i losowe bolidy ze smugą i rozbłyskiem między About i Experience |
| `MobileMenu.tsx`, `MobileRail.tsx`, `MediaCard.tsx`, `ProjectPreview.tsx` | Nawigacja, poziomy scroll snap i kropki, karty oraz dialog podglądu |
| `HomeLogo.tsx`, `LinkText.tsx`, `ContactScene.tsx`, `contact.css` | Logotypy, interakcje tekstu, przyciski, kontakt i stopka |

Zachowaj natywne pionowe przewijanie. Na desktopie postęp ruchu wynika z pozycji scrolla, krótkie sekcje pozostają w centrum. Bez samoczynnego przewijania, przechwytywania kółka i blokowania powrotu. Przy powrocie w górę nie odwracaj animacji. Unikaj dużych pustych przerw szczególnie między About i usługami, Case Studies i Portfolio oraz Experience i Contact.

Kotwice `#top`, `#about`, `#case-studies`, `#portfolio`, `#contact` używają krótkiego wygaszenia. Pozycja zmienia się pod zasłoną, animuje się cel z pominięciem mijanych sekcji. Desktop kończy na rozwiniętej sekcji. Gest użytkownika może przerwać przejście.

Na mobile sekcje pozostają w normalnym układzie. IntersectionObserver uruchamia elementy osobno z odstępem 130 ms, gdy kilka wchodzi jednocześnie. Stan oczekiwania jest ustawiany przed malowaniem, żeby treść nie migała przed animacją. Nie przywracaj animacji całej sekcji naraz. Zachowaj stabilną wysokość sceny przy zwijaniu paska przeglądarki i obsługę `prefers-reduced-motion`.

## CMS i dane

- `/cms` obsługuje galerię, media, tagi, kolejność i publikację. `/cms/site` obsługuje treść strony. Kod paneli jest w `app/cms/`, a trasy serwera w `app/api/` obejmują login, gallery, site-content, upload, video-url i video-poster.
- `lib/r2.ts` czyta publiczny `gallery.json`. `lib/site-content.ts` waliduje i czyta `homepage.json` przez S3. Brak obiektu 404 daje domyślną treść. Błędne poświadczenia mogą przerwać render. README opisuje głównie pierwotny CMS.
- Hero i przykładowe grafiki są w `public/home/`. Bez wybranych `featuredWorkIds` pokazuje się pięć lokalnych projektów. Przy wybranych ID liczą się tylko opublikowane elementy istniejące w galerii, w kolejności wyboru, do pięciu. Przy pustej sekcji sprawdź też dostęp do galerii, bo błąd jej odczytu jest obsługiwany jako pusta lista.
- Deploy kodu i publikacja CMS to osobne czynności. Preview może korzystać ze wspólnego bucketa. Sprawdź cel przed zapisem, usunięciem lub testowym uploadem. Cofnięcie commitu nie przywraca obiektów R2.

## Weryfikacja i pozostałe prace

Build Next.js przeszedł na bazie `04fd0c2` z lokalnym filtrem CMS. W poprzednich iteracjach sprawdzano w Chrome rozmiary 320, 375, 430 i 1366 px, karuzele, menu, lightbox, wejścia kart i ograniczenie ruchu. Część testów używała domyślnych danych i zastępczych fontów. Test renderera potwierdził ruch w obie strony i zerowe przesunięcie w About, na mobile i przy ograniczeniu ruchu. Testy były doraźne, w package.json nie ma skryptu testowego.

Przed kolejnym wydaniem sprawdź na aktualnym Preview

- [ ] Nowa sesja, odświeżenie, pominięcie intro, bezpośredni link z hashem i nawigacja z obu kierunków.
- [ ] Mysz i touchpad laptopa, szybka zmiana kierunku, brak skoków, rytm ostatnich projektów i powrót z Contact. Zmierz płynność zbliżenia logo na docelowym GPU.
- [ ] Telefon, zwłaszcza Galaxy S25 Ultra, prawdziwe fonty i dane R2. Sprawdź zwijanie paska, obrót, pionowy scroll nad karuzelą, pierwszy i ostatni slajd, brak mignięcia i poziomego przepełnienia.
- [ ] Klawiatura, fokus, Escape w lightboxie, powrót do karty, odtwarzanie wideo, kopiowanie e-maila i tryb ograniczonego ruchu.
- [ ] Docelowe adresy i treści. W tej rewizji brak osobnych stron App Router dla `/about`, `/case-studies` i `/portfolio`. Linki w interfejsie nie oznaczają gotowych podstron. Sprawdź też URL do CV i docelowe linki społecznościowe.

Przed pushem sprawdź `git status -sb`, `git diff --cached --check` i zakres commitu. Next może dopisać do śledzonego `next-env.d.ts` odwołanie do wygenerowanych typów z `.next`. Odróżnij zmiany generatora od pracy użytkownika. Po pushu porównaj SHA lokalne, GitHub i Vercel Preview. Przy zmianie komputera pobierz najnowszy commit przed dalszą edycją.

