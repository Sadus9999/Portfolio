export function sections(pl:boolean) {
  return [
    { id: "introduction", title: pl ? "Wprowadzenie" : "Introduction" },
    { id: "problem", title: "Problem" },
    { id: "project-objective", title: pl ? "Cel projektu" : "Project objective" },
    { id: "benchmark-in-context", title: pl ? "Punkt odniesienia" : "Benchmark in context" },
    { id: "key-design-assumptions", title: pl ? "Założenia projektowe" : "Key design assumptions" },
    { id: "home-page-architecture", title: pl ? "Układ strony głównej" : "Home page architecture" },
    { id: "product-card", title: pl ? "Karta produktu" : "Product card" },
    { id: "mvp-and-iterations", title: pl ? "MVP i kolejne zmiany" : "MVP and iterations" },
    { id: "effect", title: pl ? "Efekty" : "Effect" },
    { id: "conclusions", title: pl ? "Wnioski" : "Conclusions" },
  ]
}
export default function Luisa({pl}:{pl:boolean}) {
  const headings = sections(pl)
  return <>
    <p className="study-lead">{pl ? "Kompleksowy redesign sklepu internetowego z odzieżą premium i kolekcjami projektantów" : "Complete redesign of an online store selling premium and high-fashion clothing"}</p>
    <div className="study-points">
      <section>
        <span>1</span>
        <div><h3>{pl ? "Nowa odsłona sklepu" : "Complete e-commerce redesign"}</h3><p>{pl ? "Od przestarzałej witryny do nowoczesnego sklepu premium." : "From outdated store to a modern premium shopping experience."}</p></div>
      </section>
      <section>
        <span>2</span>
        <div><h3>{pl ? "Luksus i konwersja" : "Premium meets conversion"}</h3><p>{pl ? "Elegancka oprawa prowadzi klientkę przez prostą ścieżkę zakupową." : "Luxury aesthetics designed around a clear and efficient purchase journey."}</p></div>
      </section>
      <section>
        <span>3</span>
        <div><h3>{pl ? "Układ sprzyjający zakupom" : "Conversion-first architecture"}</h3><p>{pl ? "Zdjęcia i opisy kolekcji pomagają wybrać produkt i przejść do zakupu." : "Products and shopping actions prioritized over purely editorial storytelling."}</p></div>
      </section>
      <section>
        <span>4</span>
        <div><h3>{pl ? "MVP z myślą o rozwoju" : "MVP built to evolve"}</h3><p>{pl ? "Pełna ścieżka zakupowa już w pierwszej wersji daje podstawę do kolejnych zmian." : "A complete purchase flow designed as a strong foundation for further development."}</p></div>
      </section>
    </div>
    <h2 id={headings[0].id}>{headings[0].title}</h2>
    <p>{pl ? <>Butik Luisa to polski sklep internetowy z odzieżą premium. W ofercie ma limitowane kolekcje takich marek jak <strong>Luisa Cerano</strong> oraz ubrania innych starannie dobranych producentów.</> : <>Butik Luisa is a Polish online store offering premium and high-fashion clothing, featuring limited editions from designers such as <strong>Luisa Cerano</strong> and selected complementary brands.</>}</p>
    <p>{pl ? "Ceny regularne wynoszą od 2000 do 3000 zł. W promocji spadają poniżej 1000 zł." : "Regular prices range from PLN 2,000 to PLN 3,000, with promotional prices falling below PLN 1,000."}</p>
    <p>{pl ? "Przebudowałem cały sklep internetowy. Projekt miał trzy cele." : "The project involved a complete redesign of the online store, with the following objectives:"}</p>
    <ul>
      <li>{pl ? "Wzmocnić wizerunek marki w segmencie premium." : "improving the brand image in the premium segment"}</li>
      <li>{pl ? "Zwiększyć konwersję." : "increasing conversion rates"}</li>
      <li>{pl ? "Przygotować szybką, nowoczesną bazę danych dla zaplecza sklepu." : "preparing a modern, fast database for the e-commerce backend"}</li>
    </ul>
    <p>{pl ? "Odpowiadałem za projekt UX/UI i nadzór nad wdrożeniem." : "Scope of my work: UI/UX design + supervision of implementation."}</p>
    <h2 id={headings[1].id}>{headings[1].title}</h2>
    <p>{pl ? "W poprzedniej wersji sklepu zauważyłem trzy problemy." : "Previous version of the store:"}</p>
    <ul>
      <li>{pl ? "Po wejściu na stronę trudno było ocenić jakość produktów." : "did not clearly communicate the class and quality of the product in the first few seconds"}</li>
      <li>{pl ? "Sklep nie wykorzystywał w pełni zdjęć i filmów dostarczonych przez markę." : "did not take full advantage of the high-fashion materials provided by the brand"}</li>
      <li>{pl ? "Droga do kolekcji była niejasna." : "did not lead the user directly to explore the offer"}</li>
    </ul>
    <p>{pl ? "W segmencie premium pierwsze pięć sekund często decyduje o tym, czy klientka" : "In the premium segment, the first 5 seconds determine whether the user:"}</p>
    <ul>
      <li>{pl ? "zacznie przeglądać kolekcję," : "start browsing the collection"}</li>
      <li>{pl ? "czy uzna witrynę za jeden z wielu sklepów i ją zamknie." : "or leave the site, considering it \"just another store\""}</li>
    </ul>
    <h2 id={headings[2].id}>{headings[2].title}</h2>
    <h3>{pl ? "Cele biznesowe" : "Business"}</h3>
    <ul>
      <li>{pl ? "Pokazać prestiż marki i jakość kolekcji już na pierwszym ekranie." : "build a sense of prestige and quality from the very first contact"}</li>
      <li>{pl ? "Zwiększyć konwersję wśród osób trafiających z reklam i mediów społecznościowych." : "improve conversion from advertising traffic and social media"}</li>
      <li>{pl ? "Wskazać prostą drogę do produktów." : "clearly direct the user to browse products"}</li>
    </ul>
    <h3>{pl ? "Cele UX" : "UX"}</h3>
    <ul>
      <li>{pl ? "Skrócić drogę od wejścia na stronę do produktu." : "shorten the path from entry to product"}</li>
      <li>{pl ? "Zachować czytelność i funkcjonalność sklepu." : "maintain the clarity and functionality of the store"}</li>
      <li>{pl ? "Uniknąć wrażenia, że oglądamy katalog mody." : "avoid the impression of a fashion catalog"}</li>
    </ul>
    <h2 id={headings[3].id}>{headings[3].title}</h2>
    <p>{pl ? "Punktem odniesienia była oficjalna strona marki Luisa Cerano. Przyjrzałem się trzem aspektom." : "The reference point was the official website of the Luisa Cerano brand — particularly in terms of:"}</p>
    <ul>
      <li>{pl ? "Estetyce" : "aesthetics"}</li>
      <li>{pl ? "Narracji wizualnej" : "visual narrative"}</li>
      <li>{pl ? "Wykorzystaniu wideo" : "use of video"}</li>
    </ul>
    <p>{pl ? "Projektowany sklep miał jednak inne zadania." : "The difference was that the planned store:"}</p>
    <ul>
      <li>{pl ? <>Obsługiwał <strong>lokalny rynek w Polsce, z siedzibą w Bydgoszczy</strong>.</> : <>was <strong>a local e-commerce site (Poland, Bydgoszcz)</strong></>}</li>
      <li>{pl ? "Miał szybciej prowadzić do zakupu." : "had to lead to a purchase more quickly"}</li>
      <li>{pl ? "Musiał wyraźniej eksponować funkcje sprzedażowe." : "had to emphasize the sales function more strongly"}</li>
    </ul>
    <img src="/studies/1.png" width="1672" height="941" alt={pl ? "Witryna Butiku Luisa" : "Butik Luisa storefront"} loading="lazy" />
    <h2 id={headings[4].id}>{headings[4].title}</h2>
    <h3>{pl ? "Sklep z kolekcjami" : "Store, not catalog"}</h3>
    <p>{pl ? "Chciałem, żeby sklep odróżniał się od katalogu mody." : "One of the main assumptions was to consciously distinguish ourselves from catalog aesthetics."}</p>
    <ul>
      <li>{pl ? "Katalog zachęca do przeglądania." : "catalog = browsing"}</li>
      <li>{pl ? "Sklep pomaga podjąć decyzję o zakupie." : "store = purchasing decisions"}</li>
    </ul>
    <p>{pl ? "Dlatego już po pierwszym przewinięciu widać produkty, a układ strony pokazuje, jak je kupić." : "That's why the products are visible from the first scroll, and the structure of the page clearly communicates the shopping function."}</p>
    <h3>{pl ? "Estetyka premium i funkcjonalność" : "Premium aesthetics, but functional"}</h3>
    <ul>
      <li>{pl ? "Dominacja bieli i czerni" : "white and black dominate"}</li>
      <li>{pl ? "Duże zdjęcia wysokiej jakości" : "large, high-quality photos"}</li>
      <li>{pl ? "Subtelne zaokrąglenia inspirowane estetyką Apple" : "subtle curves (inspired by Apple aesthetics)"}</li>
      <li>{pl ? "Oszczędne dekoracje" : "no unnecessary decorations"}</li>
    </ul>
    <p>{pl ? "Rozmiary liter i przycisków dobrałem tak, aby" : "The typography and buttons have been designed in universal sizes so that:"}</p>
    <ul>
      <li>{pl ? "pozostały czytelne dla różnych grup odbiorców," : "were clear to every user"}</li>
      <li>{pl ? "zachowały elegancję," : "did not lose their elegance"}</li>
      <li>{pl ? "odróżniały się od sklepów z modą masową." : "did not resemble mass fast-fashion stores"}</li>
    </ul>
    <h3>{pl ? "Pierwszy ekran pokazuje jakość" : "Hero as a class message"}</h3>
    <p>{pl ? "W miejscu statycznego banera umieściłem film." : "The hero section uses video instead of a static banner."}</p>
    <p>{pl ? "Marka dostarcza profesjonalne materiały filmowe. Pokazują ubrania w ruchu i w naturalnych sytuacjach, w stylistyce sesji modowych." : "The brand provides professional video materials in a high-fashion aesthetic — sensual, modern, showing clothes in motion and in a real context."}</p>
    <p>{pl ? "Co to daje?" : "Effect:"}</p>
    <p>{pl ? "Po kilku sekundach klientka widzi, że ma do czynienia z produktem z wyższej półki." : "after just a few seconds, the user knows that they are dealing with a high-end product."}</p>
    <img src="/studies/2.png" width="1672" height="941" alt={pl ? "Strona główna Butiku Luisa" : "Butik Luisa homepage layout"} loading="lazy" />
    <h2 id={headings[5].id}>{headings[5].title}</h2>
    <p>{pl ? "Kolejność sekcji podporządkowałem zakupom." : "The order of the sections has been designed for conversion:"}</p>
    <ul>
      <li>{pl ? "Film prezentujący jakość kolekcji" : "Hero (video + quality message)"}</li>
      <li>{pl ? "Nowości z szybkim dostępem do oferty" : "New products – quick access to the offer"}</li>
      <li>{pl ? "Produkty i promocje" : "Products / promotions"}</li>
    </ul>
    <p>{pl ? "Dopiero dalej pojawiają się pozostałe treści." : "Only at the end:"}</p>
    <ul>
      <li>{pl ? "Materiały marketingowe" : "marketing elements"}</li>
      <li>Instagram</li>
      <li>{pl ? "Treści wizerunkowe" : "image content"}</li>
    </ul>
    <p>{pl ? "Taka kolejność daje pierwszeństwo sprzedaży przed opowieścią o marce." : "This is a conscious decision to prioritize sales over storytelling."}</p>
    <h2 id={headings[6].id}>{headings[6].title}</h2>
    <p>{pl ? "Projektując kartę produktu, skupiłem się na trzech cechach." : "The product card has been designed as:"}</p>
    <ul>
      <li>{pl ? "Prostym układzie" : "clear"}</li>
      <li>{pl ? "Czytelności" : "legible"}</li>
      <li>{pl ? "Wsparciu decyzji zakupowej" : "focused on the purchasing decision as much as possible"}</li>
    </ul>
    <p>{pl ? "Najważniejsze elementy karty" : "Key elements:"}</p>
    <ul>
      <li>{pl ? "Duże zdjęcia" : "large photos"}</li>
      <li>{pl ? "Wyraźne ceny i promocje" : "clear communication of prices and promotions"}</li>
      <li>{pl ? "Prosty wybór wariantu" : "simple selection of variants"}</li>
      <li>{pl ? "Szybki dostęp do dodatkowych informacji" : "quick access to additional information"}</li>
      <li>{pl ? "Ograniczenie elementów rozpraszających uwagę" : "minimal number of distractions"}</li>
    </ul>
    <img src="/studies/3.png" width="1672" height="941" alt={pl ? "Karta produktu Butiku Luisa" : "Butik Luisa product details"} loading="lazy" />
    <h2 id={headings[7].id}>{headings[7].title}</h2>
    <p>{pl ? "Pierwszą wersję sklepu zaplanowałem jako MVP. Obejmowała cztery obszary." : "The first version of the project was a deliberate MVP, including:"}</p>
    <ul>
      <li>{pl ? "Stronę główną" : "home page"}</li>
      <li>{pl ? "Listę produktów" : "product listing"}</li>
      <li>{pl ? "Kartę produktu" : "product card"}</li>
      <li>{pl ? "Całą drogę od koszyka do finalizacji zakupu" : "full path from shopping cart to purchase"}</li>
    </ul>
    <p>{pl ? "Pierwsze wdrożenie pozwoliło" : "The goal of the MVP was:"}</p>
    <ul>
      <li>{pl ? "ocenić produkt w rzeczywistych warunkach," : "enabling the customer to realistically evaluate the product"}</li>
      <li>{pl ? "zebrać informacje o rynku," : "gathering market knowledge"}</li>
      <li>{pl ? "dopasować szczegóły do oczekiwań odbiorców." : "tailoring details to the expectations of the target group"}</li>
    </ul>
    <p>{pl ? "Po uruchomieniu sklepu klient zmienił między innymi sposób prezentacji informacji o płatnościach." : "After launch, the client introduced changes in the payment information section, among other things."}</p>
    <p>{pl ? "Ciekawym przykładem kolejnych zmian była kolorystyka. Ostatecznie wróciliśmy do czerni i bieli, które najlepiej oddawały charakter marki premium." : "An interesting example of iteration was the color scheme—ultimately, a return to black and white proved to be the most consistent with the character of the premium brand."}</p>
    <h2 id={headings[8].id}>{headings[8].title}</h2>
    <p>{pl ? "Efekty projektu" : "Project:"}</p>
    <ul>
      <li>{pl ? "Jakość produktów widać w pierwszych sekundach." : "communicates the product class within the first few seconds"}</li>
      <li>{pl ? "Strona prowadzi bezpośrednio do oferty." : "leads the user directly to the offer"}</li>
      <li>{pl ? "Przejrzysty układ ułatwia zakupy." : "supports conversion without visual chaos"}</li>
      <li>{pl ? "Sklep ma solidną podstawę do dalszego rozwoju." : "provides a solid foundation for further e-commerce development"}</li>
    </ul>
    <p>{pl ? "Ten projekt pokazuje, jak estetyka luksusu może wspierać użyteczność sklepu." : "This is an example of a store where the aesthetics of luxury do not compete with usability, but rather enhance it."}</p>
    <h2 id={headings[9].id}>{headings[9].title}</h2>
    <ul>
      <li>{pl ? "W segmencie premium pierwsze wrażenie ma kluczowe znaczenie." : "In the premium segment, first impressions are crucial."}</li>
      <li>{pl ? "Nawet w sklepie z luksusową odzieżą klientka powinna móc łatwo zrobić zakupy." : "A store should remain a store, even if it sells luxury goods."}</li>
      <li>{pl ? "Dobrze zaplanowane MVP sprawdza się także w handlu produktami premium." : "MVP in premium e-commerce makes sense if it is consciously designed."}</li>
      <li>{pl ? "Po wdrożeniu warto dalej rozwijać sklep na podstawie obserwacji i opinii klientów." : "Iterations after implementation are a natural part of the process."}</li>
    </ul>
  </>
}
