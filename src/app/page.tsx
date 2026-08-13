import Image from "next/image";
import { homepage } from "@/content/homepage";
import { site } from "@/content/site";
import { MobileNavigation } from "@/components/mobile-navigation";
import { PortfolioImage } from "@/components/portfolio-image";
import { getPortfolioPublicUrl, getPublishedPortfolioImages, getPublishedReviews, isPortfolioInitialized } from "@/lib/supabase/repositories";

const arrow = "↗";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { about, contact, experience, hero, navigation, portfolio, reviews } =
    homepage;
  const [livePortfolio, liveReviews, portfolioInitialized] = await Promise.all([getPublishedPortfolioImages(), getPublishedReviews(), isPortfolioInitialized()]);
  const displayedPortfolio = livePortfolio.length ? livePortfolio.map((image) => ({ src: getPortfolioPublicUrl(image.storage_path)!, alt: image.alt_text, label: image.title || image.category || "Photograph", width: image.width || 1200, height: image.height || 1600 })) : portfolioInitialized ? [] : portfolio;

  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Bueno home">
          bueno<span>.</span>
        </a>
        <nav className="desktop-navigation" aria-label="Primary navigation">
          {navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="button button--compact desktop-booking" href={site.contact.whatsappUrl} target="_blank" rel="noreferrer" aria-label="Book a shoot with Bueno on WhatsApp">
          Book a shoot <span aria-hidden="true">{arrow}</span>
        </a>
        <MobileNavigation items={navigation} />
      </header>

      <section className="hero" id="top" aria-labelledby="hero-heading">
        <div className="hero__copy">
          <p className="eyebrow">Hotel holiday photography</p>
          <h1 id="hero-heading">
            Your holiday.<br />
            Your story.<br />
            <em>Captured by Bueno.</em>
          </h1>
          <p className="hero__intro">{hero.intro}</p>
          <div className="hero__actions">
            <a className="button" href="#work">
              View the work <span aria-hidden="true">{arrow}</span>
            </a>
            <a className="text-link" href={site.contact.whatsappUrl} target="_blank" rel="noreferrer" aria-label="Arrange a photography session with Bueno on WhatsApp">
              Arrange a session <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <div className="hero__portrait-wrap">
          <div className="hero__focus-mark hero__focus-mark--top" aria-hidden="true" />
          <Image
            className="hero__portrait"
            src={hero.portrait.src}
            alt={hero.portrait.alt}
            fill
            priority
            sizes="(max-width: 767px) 100vw, 52vw"
          />
          <div className="hero__focus-mark hero__focus-mark--bottom" aria-hidden="true" />
        </div>
      </section>

      <section className="work section" id="work" aria-labelledby="work-heading">
        <div className="section-heading">
          <p className="eyebrow">Selected work</p>
          <h2 id="work-heading">The feeling<br />stays.</h2>
          <p>Sunset walks, big family energy, quiet little looks — a holiday, held in photographs.</p>
        </div>
        {displayedPortfolio.length ? <div className="work-grid">
          {displayedPortfolio.map((image, index) => (
            <figure className={`work-card work-card--${index + 1}`} key={image.src}>
              <PortfolioImage src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(max-width: 699px) 50vw, (max-width: 1100px) 50vw, 33vw" />
              <figcaption>
                <span>{image.label}</span>
                <span>{String(index + 1).padStart(2, "0")}</span>
              </figcaption>
            </figure>
          ))}
        </div> : <p className="work-empty">A new collection is being prepared.</p>}
      </section>

      <section className="about section" id="about" aria-labelledby="about-heading">
        <div className="about__marker" aria-hidden="true">B</div>
        <div className="about__copy">
          <p className="eyebrow">The person behind the camera</p>
          <h2 id="about-heading">A good photograph lets you step back <em>into it.</em></h2>
          <p>{about.copy}</p>
        </div>
        <a className="text-link about__link" href={site.contact.whatsappUrl} target="_blank" rel="noreferrer" aria-label="Message Bueno on WhatsApp">
          Meet Bueno through the work <span aria-hidden="true">↓</span>
        </a>
      </section>

      <section className="experience section" aria-labelledby="experience-heading">
        <div className="section-heading experience__heading">
          <p className="eyebrow">A simple experience</p>
          <h2 id="experience-heading">Easy from<br />hello to home.</h2>
        </div>
        <ol className="experience__steps">
          {experience.map((step, index) => (
            <li key={step.title}>
              <span className="step-number">0{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </div>
              <span className="step-arrow" aria-hidden="true">↘</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="reviews section" id="reviews" aria-labelledby="reviews-heading">
        <p className="eyebrow">Guest stories</p>
        {liveReviews.length ? <div className="reviews__list">{liveReviews.map((review) => <article className="review-card" key={review.id}><span className="reviews__quote" aria-hidden="true">“</span><blockquote>{review.review_text}</blockquote><p>— {review.reviewer_name}{review.source ? `, ${review.source}` : ""}</p>{review.source_url ? <a href={review.source_url} target="_blank" rel="noreferrer">View source</a> : null}</article>)}</div> : <div className="reviews__empty"><span className="reviews__quote" aria-hidden="true">“</span><h2 id="reviews-heading">{reviews.heading}</h2><p>{reviews.copy}</p></div>}
      </section>

      <section className="contact" id="contact" aria-labelledby="contact-heading">
        <div className="contact__grid" aria-hidden="true">
          <span /><span /><span /><span />
        </div>
        <div className="contact__content">
          <p className="eyebrow">Your holiday, beautifully remembered</p>
          <h2 id="contact-heading">Let&apos;s make<br />time <em>stand still.</em></h2>
          <p>{contact.intro}</p>
          <div className="contact__status" role="status">
            <span aria-hidden="true" /> {contact.status}
          </div>
          <a className="button contact__button" href={site.contact.whatsappUrl} target="_blank" rel="noreferrer" aria-label="Start a WhatsApp conversation with Bueno">
            Message on WhatsApp <span aria-hidden="true">{arrow}</span>
          </a>
        </div>
      </section>

      <footer className="footer">
        <a className="wordmark" href="#top">bueno<span>.</span></a>
        <nav aria-label="Footer navigation">
          {navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <div className="footer__meta">
          <p>© {new Date().getFullYear()} Bueno. All photographs by Bueno.</p>
          <p className="footer__credit">Website designed &amp; developed by <a href={site.developer.url} target="_blank" rel="noopener noreferrer">{site.developer.name}</a></p>
        </div>
      </footer>
    </main>
  );
}
