import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import "./About.css";
import Reveal from "../../Components/Motion/Reveal";
import tiffinPhoto from "../../assets/organic-tiffins.webp";
import entrancePhoto from "../../assets/about-entrance.webp";
import groceriesPhoto from "../../assets/about-groceries.webp";
import rooftopPhoto from "../../assets/about-rooftop.webp";

/*
 * PHOTOS — swap in real Chanvi Farms photos here.
 * 1. Put the image in src/assets (e.g. about-farm.webp)
 * 2. Import it at the top of this file
 * 3. Replace `null` below with the imported image
 * Any slot left as null shows a branded placeholder.
 */
const PHOTOS = {
  hero: rooftopPhoto, // hero background (landscape, sits under a green tint)
  story: entrancePhoto, // "Who we are" (portrait works best)
  produce: groceriesPhoto, // Organic produce card
  tiffins: tiffinPhoto, // Organic tiffins card
  kitchen: null, // "Our mission" section: kitchen photo (landscape) — add later
};

const ADDRESS = "Chanvi Farms, Rooftop, HSR Layout, 22nd Main Road, Bengaluru - 560102";
const PHONE = "+917204346497";
const PHONE_LABEL = "+91 7204346497";
const WHATSAPP = "919900088164";
const WHATSAPP_LABEL = "+91 9900088164";

const STAT_TARGETS = { products: 100, team: 50, locations: 10 };

const offerings = [
  {
    key: "produce",
    eyebrow: "Organic produce",
    title: "Vegetables, fruits, exotics & groceries",
    text: "Seasonal organic vegetables and fruits, rare exotic varieties and everyday organic pantry staples, sourced from trusted growers and packed fresh for every order.",
    points: ["Organic vegetables & fruits", "Exotic vegetables & fruits", "Organic groceries & staples"],
    cta: { to: "/shop", label: "Shop produce" },
    icon: "fa-carrot",
  },
  {
    key: "tiffins",
    eyebrow: "Organic tiffins",
    title: "Fresh breakfast & dinner from our rooftop kitchen",
    text: "Millet, red rice and black rice dosas, idli, pongal, pesarattu and more, cooked fresh in our HSR Layout kitchen. Order online for pickup or delivery.",
    points: ["Healthy millet & heritage-rice dishes", "Breakfast and dinner windows", "Pickup or delivery"],
    cta: { to: "/tiffins", label: "See tiffin menu" },
    icon: "fa-utensils",
  },
];

const steps = [
  {
    icon: "fa-mobile-alt",
    title: "Order online",
    text: "Pick your produce or tiffins. For vegetables, order by 3 pm to secure the next harvest.",
  },
  {
    icon: "fa-seedling",
    title: "Harvested & prepared fresh",
    text: "Produce is harvested and packed to order, and tiffins are cooked fresh in our kitchen.",
  },
  {
    icon: "fa-truck",
    title: "Delivered or picked up",
    text: "Vegetables arrive at your door from 12 pm to 2 pm, and tiffins are ready for pickup or delivery.",
  },
];

const whyChooseUs = [
  { icon: "fa-leaf", title: "Farm-fresh quality", text: "Straight from the farm to your doorstep, so it reaches you at its freshest." },
  { icon: "fa-clock", title: "Plan ahead with pre-orders", text: "Order a day ahead and we reserve the freshest pick for you." },
  { icon: "fa-truck", title: "Doorstep delivery", text: "Convenient home delivery in a fixed, predictable time window." },
  { icon: "fa-boxes", title: "Wide variety", text: "From everyday vegetables to exotic fruits and organic staples." },
  { icon: "fa-tag", title: "Fair, honest pricing", text: "Competitive prices without compromising on quality." },
  { icon: "fa-gift", title: "5% off above ₹500", text: "Get 5% off your order total on orders above ₹500." },
];

const reviews = [
  {
    name: "Mohan",
    stars: 5,
    text: "The freshness of Organic vegetables from Chanvi Farms is unmatched! I've been ordering for 3 months now and have never been disappointed. Their customer service is excellent too!",
  },
  {
    name: "Kiran Kumar",
    stars: 4.5,
    text: "What I love most about Chanvi Farms is their commitment to quality. The fruits are always fresh and perfectly ripe. Their pre-order system makes planning meals so much easier!",
  },
  {
    name: "Manikanta",
    stars: 5,
    text: "Chanvi Farms takes the stress out of grocery shopping. As someone always on the go, I truly appreciate their timely service and fresh fruits and veggies.",
  },
  {
    name: "Sai Navya",
    stars: 4.5,
    text: "Being a working professional, Chanvi Farms has made my life easier. Their produce is always fresh, and the doorstep delivery is super convenient. Highly recommended!",
  },
  {
    name: "Purna Chandra",
    stars: 5,
    text: "Balancing work and life isn’t easy, but Chanvi Farms makes eating healthy effortless with their top-notch produce and seamless delivery.",
  },
];

const Stars = ({ value }) => (
  <div className="ab-rating" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <i
        key={n}
        className={value >= n ? "fas fa-star" : value >= n - 0.5 ? "fas fa-star-half-alt" : "far fa-star"}
        aria-hidden="true"
      ></i>
    ))}
  </div>
);
Stars.propTypes = { value: PropTypes.number };

/* Real photo when provided, otherwise a branded placeholder */
const Photo = ({ src, alt, label, icon, className = "" }) => {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, [src]);

  if (!src) {
    return (
      <div className={`ab-photo ab-photo--placeholder ${className}`} role="img" aria-label={alt}>
        <i className={`fas ${icon}`} aria-hidden="true"></i>
        <span>{label}</span>
      </div>
    );
  }
  return (
    <div className={`ab-photo ${loaded ? "" : "skeleton"} ${className}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`img-fade ${loaded ? "is-loaded" : ""}`}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
};
Photo.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string.isRequired,
  label: PropTypes.string,
  icon: PropTypes.string,
  className: PropTypes.string,
};

const SectionHead = ({ eyebrow, title, text }) => (
  <Reveal className="ab-head">
    <span className="ab-eyebrow">{eyebrow}</span>
    <h2>{title}</h2>
    {text && <p>{text}</p>}
  </Reveal>
);
SectionHead.propTypes = { eyebrow: PropTypes.string, title: PropTypes.string, text: PropTypes.string };

const useCountUp = (ref) => {
  const [counts, setCounts] = useState({ products: 0, team: 0, locations: 0 });
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    let frame;
    const run = () => {
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / 1600, 1);
        const e = 1 - Math.pow(1 - t, 3);
        setCounts({
          products: Math.round(STAT_TARGETS.products * e),
          team: Math.round(STAT_TARGETS.team * e),
          locations: Math.round(STAT_TARGETS.locations * e),
        });
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref]);
  return counts;
};

const About = () => {
  const statsRef = useRef(null);
  const counts = useCountUp(statsRef);

  return (
    <div className="ab">
      {/* ---------- Hero ---------- */}
      <section
        className="ab-hero"
        style={PHOTOS.hero ? { "--ab-hero-photo": `url(${PHOTOS.hero})` } : undefined}
      >
        <div className="ab-hero-inner">
          <span className="ab-eyebrow ab-eyebrow--light">Our story</span>
          <h1>
            From our farm &amp; kitchen <span>to your table</span>
          </h1>
          <p>
            Chanvi Farms brings organic vegetables, fruits and freshly cooked tiffins to families
            across Bengaluru, grown and made the honest way.
          </p>
          <div className="ab-hero-actions">
            <Link to="/shop" className="btn-primary ab-btn-light">
              <i className="fas fa-shopping-basket"></i> Shop produce
            </Link>
            <Link to="/tiffins" className="ab-btn-ghost">
              <i className="fas fa-utensils"></i> Order tiffins
            </Link>
          </div>
          <p className="ab-hero-address">
            <i className="fas fa-map-marker-alt"></i> {ADDRESS}
          </p>
        </div>
      </section>

      {/* ---------- Story ---------- */}
      <section className="ab-split">
        <Reveal className="ab-split-media ab-split-media--portrait">
          <Photo
            src={PHOTOS.story}
            alt="The Chanvi Farms store entrance with its Kannada and English signboard"
            label="Store photo"
            icon="fa-store"
            className="ab-photo--entrance"
          />
        </Reveal>
        <Reveal className="ab-split-text" delay={0.08}>
          <span className="ab-eyebrow">Who we are</span>
          <h2>Fresh, organic food, the way it should be</h2>
          <p>
            Chanvi Farms started with a simple belief: everyone deserves fresh, healthy food they can
            trust. Unlike big supermarkets and large online platforms, we keep the journey from farm to
            home short. Every vegetable and fruit is responsibly sourced, carefully handled and
            handpicked for your order.
          </p>
          <p>
            Today we also run our own rooftop kitchen in HSR Layout, cooking wholesome organic tiffins
            with the same care we put into our produce.
          </p>
          <ul className="ab-values">
            <li><i className="fas fa-leaf"></i> Freshness first</li>
            <li><i className="fas fa-users"></i> Customer-centric</li>
            <li><i className="fas fa-seedling"></i> Sustainable</li>
            <li><i className="fas fa-hands-helping"></i> Community driven</li>
          </ul>
        </Reveal>
      </section>

      {/* ---------- What we offer ---------- */}
      <section className="ab-section">
        <SectionHead
          eyebrow="What we offer"
          title="Two ways to eat fresh with Chanvi Farms"
        />
        <div className="ab-offer-grid">
          {offerings.map((o, i) => (
            <Reveal key={o.key} className="ab-offer-wrap" delay={i * 0.08}>
              <article className="ab-offer">
                <Photo
                  src={PHOTOS[o.key]}
                  alt={o.title}
                  label={`${o.eyebrow} photo`}
                  icon={o.icon}
                  className="ab-offer-photo"
                />
                <div className="ab-offer-body">
                  <span className="ab-offer-tag"><i className={`fas ${o.icon}`}></i> {o.eyebrow}</span>
                  <h3>{o.title}</h3>
                  <p>{o.text}</p>
                  <ul>
                    {o.points.map((p) => (
                      <li key={p}><i className="fas fa-check"></i> {p}</li>
                    ))}
                  </ul>
                  <Link to={o.cta.to} className="ab-link">
                    {o.cta.label} <i className="fas fa-arrow-right"></i>
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="ab-section">
        <SectionHead eyebrow="How it works" title="Fresh food in three simple steps" />
        <ol className="ab-steps">
          {steps.map((s, i) => (
            <Reveal key={s.title} className="ab-step" delay={i * 0.08}>
              <span className="ab-step-num">{i + 1}</span>
              <span className="ab-icon"><i className={`fas ${s.icon}`}></i></span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ---------- Why choose us ---------- */}
      <section className="ab-section">
        <SectionHead eyebrow="Why choose us" title="What sets us apart" />
        <div className="ab-why-grid">
          {whyChooseUs.map((f, i) => (
            <Reveal key={f.title} className="ab-why" delay={(i % 3) * 0.06}>
              <span className="ab-icon"><i className={`fas ${f.icon}`}></i></span>
              <div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <Reveal className="ab-stats">
        <div className="ab-stats-inner" ref={statsRef}>
          <div className="ab-stat">
            <i className="fas fa-carrot"></i>
            <strong>{counts.products}+</strong>
            <span>Product varieties</span>
          </div>
          <div className="ab-stat">
            <i className="fas fa-users"></i>
            <strong>{counts.team}+</strong>
            <span>Team members</span>
          </div>
          <div className="ab-stat">
            <i className="fas fa-map-marker-alt"></i>
            <strong>{counts.locations}+</strong>
            <span>Delivery locations</span>
          </div>
        </div>
      </Reveal>

      {/* ---------- Mission ---------- */}
      <section className="ab-split ab-split--reverse">
        <Reveal className="ab-split-media">
          <Photo
            src={PHOTOS.kitchen}
            alt="The Chanvi Farms rooftop kitchen"
            label="Kitchen photo"
            icon="fa-utensils"
          />
        </Reveal>
        <Reveal className="ab-split-text" delay={0.08}>
          <span className="ab-eyebrow">Our mission</span>
          <h2>Grow a healthier community, together</h2>
          <p>
            When you choose Chanvi Farms, you are not just buying organic food. You are supporting local
            farmers, encouraging sustainable agriculture and making healthy eating a natural part of
            everyday life for your family and your neighbourhood.
          </p>
          <p>
            Join us on the journey toward cleaner, greener and more conscious living.
          </p>
          <div className="ab-inline-actions">
            <a href={`tel:${PHONE}`} className="btn-primary">
              <i className="fas fa-phone"></i> Call {PHONE_LABEL}
            </a>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ab-btn-outline"
            >
              <i className="fab fa-whatsapp"></i> WhatsApp
            </a>
          </div>
        </Reveal>
      </section>

      {/* ---------- Team (original section) ---------- */}
      <section className="team-section">
        <Reveal className="section-head">
          <h2>Our Team</h2>
          <h3>Meet the People Behind Chanvi Farm</h3>
        </Reveal>
        <div className="team-members">
          <Reveal className="team-member">
            <div className="member-image">
              <i className="fas fa-user-tie"></i>
            </div>
            <h4>Raghunandana G</h4>
            <p>Founder</p>
          </Reveal>

          <Reveal className="team-member" delay={0.08}>
            <div className="member-image">
              <i className="fas fa-user-astronaut"></i>
            </div>
            <h4>Massthan vali G</h4>
            <p>Web Developer</p>
          </Reveal>
        </div>
      </section>

      {/* ---------- Reviews ---------- */}
      <section className="ab-section">
        <SectionHead eyebrow="Reviews" title="What our customers say" />
        <div className="ab-reviews">
          {reviews.map((r, i) => (
            <Reveal key={r.name} className="ab-review" delay={(i % 3) * 0.06}>
              <i className="fas fa-quote-left ab-quote" aria-hidden="true"></i>
              <p>{r.text}</p>
              <div className="ab-reviewer">
                <span className="ab-avatar" aria-hidden="true">{r.name.charAt(0)}</span>
                <div>
                  <h3>{r.name}</h3>
                  <Stars value={r.stars} />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Instagram + visit ---------- */}
      <section className="ab-cta-grid">
        <Reveal className="ab-cta-wrap">
          <a
            className="ab-cta ab-cta--insta"
            href="https://www.instagram.com/chanvifarms/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fab fa-instagram ab-cta-icon"></i>
            <div>
              <h3>Follow us on Instagram</h3>
              <p>Fresh harvests, kitchen moments and behind-the-scenes updates.</p>
            </div>
            <i className="fas fa-arrow-right ab-cta-arrow"></i>
          </a>
        </Reveal>
        <Reveal className="ab-cta-wrap" delay={0.08}>
          <div className="ab-cta ab-cta--visit">
            <i className="fas fa-map-marker-alt ab-cta-icon"></i>
            <div>
              <h3>Visit our kitchen</h3>
              <p>{ADDRESS}</p>
              <p className="ab-cta-links">
                <a href={`tel:${PHONE}`}>{PHONE_LABEL}</a>
                <span aria-hidden="true">·</span>
                <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp {WHATSAPP_LABEL}
                </a>
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};

export default About;
