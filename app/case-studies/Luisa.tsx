export const sections = [
  { id: "introduction", title: "Introduction" },
  { id: "problem", title: "Problem" },
  { id: "project-objective", title: "Project objective" },
  { id: "benchmark-in-context", title: "Benchmark in context" },
  { id: "key-design-assumptions", title: "Key design assumptions" },
  { id: "home-page-architecture", title: "Home page architecture" },
  { id: "product-card", title: "Product card" },
  { id: "mvp-and-iterations", title: "MVP and iterations" },
  { id: "effect", title: "Effect" },
  { id: "conclusions", title: "Conclusions" },
]

export default function Luisa() {
  return <>
    <p className="study-lead">Complete redesign of an online store selling premium and high-fashion clothing</p>
    <div className="study-points">
      <section>
        <span>1</span>
        <div><h3>Complete e-commerce redesign</h3><p>From outdated store to a modern premium shopping experience.</p></div>
      </section>
      <section>
        <span>2</span>
        <div><h3>Premium meets conversion</h3><p>Luxury aesthetics designed around a clear and efficient purchase journey.</p></div>
      </section>
      <section>
        <span>3</span>
        <div><h3>Conversion-first architecture</h3><p>Products and shopping actions prioritized over purely editorial storytelling.</p></div>
      </section>
      <section>
        <span>4</span>
        <div><h3>MVP built to evolve</h3><p>A complete purchase flow designed as a strong foundation for further development.</p></div>
      </section>
    </div>
    <h2 id={sections[0].id}>{sections[0].title}</h2>
    <p>Butik Luisa is a Polish online store offering premium and high-fashion clothing, featuring limited editions from designers such as <strong>Luisa Cerano</strong> and selected complementary brands.</p>
    <p>Regular prices range from PLN 2,000 to PLN 3,000, with promotional prices falling below PLN 1,000.</p>
    <p>The project involved a complete redesign of the online store, with the following objectives:</p>
    <ul>
      <li>improving the brand image in the premium segment</li>
      <li>increasing conversion rates</li>
      <li>preparing a modern, fast database for the e-commerce backend</li>
    </ul>
    <p>Scope of my work: UI/UX design + supervision of implementation.</p>
    <h2 id={sections[1].id}>{sections[1].title}</h2>
    <p>Previous version of the store:</p>
    <ul>
      <li>did not clearly communicate the class and quality of the product in the first few seconds</li>
      <li>did not take full advantage of the high-fashion materials provided by the brand</li>
      <li>did not lead the user directly to explore the offer</li>
    </ul>
    <p>In the premium segment, the first 5 seconds determine whether the user:</p>
    <ul>
      <li>start browsing the collection</li>
      <li>or leave the site, considering it "just another store"</li>
    </ul>
    <h2 id={sections[2].id}>{sections[2].title}</h2>
    <h3>Business</h3>
    <ul>
      <li>build a sense of prestige and quality from the very first contact</li>
      <li>improve conversion from advertising traffic and social media</li>
      <li>clearly direct the user to browse products</li>
    </ul>
    <h3>UX</h3>
    <ul>
      <li>shorten the path from entry to product</li>
      <li>maintain the clarity and functionality of the store</li>
      <li>avoid the impression of a fashion catalog</li>
    </ul>
    <h2 id={sections[3].id}>{sections[3].title}</h2>
    <p>The reference point was the official website of the Luisa Cerano brand — particularly in terms of:</p>
    <ul>
      <li>aesthetics</li>
      <li>visual narrative</li>
      <li>use of video</li>
    </ul>
    <p>The difference was that the planned store:</p>
    <ul>
      <li>was <strong>a local e-commerce site (Poland, Bydgoszcz)</strong></li>
      <li>had to lead to a purchase more quickly</li>
      <li>had to emphasize the sales function more strongly</li>
    </ul>
    <img src="/studies/1.png" width="1672" height="941" alt="Butik Luisa storefront" loading="lazy" />
    <h2 id={sections[4].id}>{sections[4].title}</h2>
    <h3>Store, not catalog</h3>
    <p>One of the main assumptions was to consciously distinguish ourselves from catalog aesthetics.</p>
    <ul>
      <li>catalog = browsing</li>
      <li>store = purchasing decisions</li>
    </ul>
    <p>That's why the products are visible from the first scroll, and the structure of the page clearly communicates the shopping function.</p>
    <h3>Premium aesthetics, but functional</h3>
    <ul>
      <li>white and black dominate</li>
      <li>large, high-quality photos</li>
      <li>subtle curves (inspired by Apple aesthetics)</li>
      <li>no unnecessary decorations</li>
    </ul>
    <p>The typography and buttons have been designed in universal sizes so that:</p>
    <ul>
      <li>were clear to every user</li>
      <li>did not lose their elegance</li>
      <li>did not resemble mass fast-fashion stores</li>
    </ul>
    <h3>Hero as a class message</h3>
    <p>The hero section uses video instead of a static banner.</p>
    <p>The brand provides professional video materials in a high-fashion aesthetic — sensual, modern, showing clothes in motion and in a real context.</p>
    <p>Effect:</p>
    <p>after just a few seconds, the user knows that they are dealing with a high-end product.</p>
    <img src="/studies/2.png" width="1672" height="941" alt="Butik Luisa homepage layout" loading="lazy" />
    <h2 id={sections[5].id}>{sections[5].title}</h2>
    <p>The order of the sections has been designed for conversion:</p>
    <ul>
      <li>Hero (video + quality message)</li>
      <li>New products – quick access to the offer</li>
      <li>Products / promotions</li>
    </ul>
    <p>Only at the end:</p>
    <ul>
      <li>marketing elements</li>
      <li>Instagram</li>
      <li>image content</li>
    </ul>
    <p>This is a conscious decision to prioritize sales over storytelling.</p>
    <h2 id={sections[6].id}>{sections[6].title}</h2>
    <p>The product card has been designed as:</p>
    <ul>
      <li>clear</li>
      <li>legible</li>
      <li>focused on the purchasing decision as much as possible</li>
    </ul>
    <p>Key elements:</p>
    <ul>
      <li>large photos</li>
      <li>clear communication of prices and promotions</li>
      <li>simple selection of variants</li>
      <li>quick access to additional information</li>
      <li>minimal number of distractions</li>
    </ul>
    <img src="/studies/3.png" width="1672" height="941" alt="Butik Luisa product details" loading="lazy" />
    <h2 id={sections[7].id}>{sections[7].title}</h2>
    <p>The first version of the project was a deliberate MVP, including:</p>
    <ul>
      <li>home page</li>
      <li>product listing</li>
      <li>product card</li>
      <li>full path from shopping cart to purchase</li>
    </ul>
    <p>The goal of the MVP was:</p>
    <ul>
      <li>enabling the customer to realistically evaluate the product</li>
      <li>gathering market knowledge</li>
      <li>tailoring details to the expectations of the target group</li>
    </ul>
    <p>After launch, the client introduced changes in the payment information section, among other things.</p>
    <p>An interesting example of iteration was the color scheme—ultimately, a return to black and white proved to be the most consistent with the character of the premium brand.</p>
    <h2 id={sections[8].id}>{sections[8].title}</h2>
    <p>Project:</p>
    <ul>
      <li>communicates the product class within the first few seconds</li>
      <li>leads the user directly to the offer</li>
      <li>supports conversion without visual chaos</li>
      <li>provides a solid foundation for further e-commerce development</li>
    </ul>
    <p>This is an example of a store where the aesthetics of luxury do not compete with usability, but rather enhance it.</p>
    <h2 id={sections[9].id}>{sections[9].title}</h2>
    <ul>
      <li>In the premium segment, first impressions are crucial.</li>
      <li>A store should remain a store, even if it sells luxury goods.</li>
      <li>MVP in premium e-commerce makes sense if it is consciously designed.</li>
      <li>Iterations after implementation are a natural part of the process.</li>
    </ul>
  </>
}
