import { useState, useEffect } from "react";
import Reveal from "../../Components/Motion/Reveal";
import "./Contact.css";

const Contact = () => {
  const [mapUrl, setMapUrl] = useState("");

  useEffect(() => {
    setMapUrl(
      "https://maps.google.com/maps?q=Chanvi+Farms,+Rooftop,+HSR+Layout,+22nd+Main+Road,+Bengaluru+560102&z=16&output=embed"
    );
  }, []);

  const handleLocationClick = () => {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=Chanvi+Farms,+Rooftop,+HSR+Layout,+22nd+Main+Road,+Bengaluru+560102`,
      "_blank"
    );
  };

  const handlePhoneClick = () => {
    window.location.href = `tel:+917204346497`;
  };

  const handleWhatsAppClick = () => {
    window.open(`https://wa.me/919900088164`, "_blank", "noopener,noreferrer");
  };

  const handleEmailClick = () => {
    window.location.href = `mailto:chanvifarms9@gmail.com`;
  };

  const onCardKey = (handler) => (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handler();
    }
  };

  return (
    <div className="contact-container">
      <Reveal className="contact-hero">
        <span className="contact-eyebrow">Get in touch</span>
        <h1>Contact Us</h1>
        <p>Questions about an order, our produce or deliveries? We&apos;re happy to help.</p>
      </Reveal>

      <div className="contact-cards">
        <Reveal delay={0} className="contact-card-wrap">
        <div
          className="contact-card location"
          onClick={handleLocationClick}
          onKeyDown={onCardKey(handleLocationClick)}
          role="button"
          tabIndex={0}
        >
          <div className="icon-container">
            <i className="fas fa-map-marker-alt"></i>
          </div>
          <h3>Our Location</h3>
          <p className="address-text">
            Chanvi Farms, Rooftop, HSR Layout, 22nd Main Road, Bengaluru - 560102
          </p>
        </div>
        </Reveal>

        <Reveal delay={0.08} className="contact-card-wrap">
        <div
          className="contact-card phone"
          onClick={handlePhoneClick}
          onKeyDown={onCardKey(handlePhoneClick)}
          role="button"
          tabIndex={0}
        >
          <div className="icon-container">
            <i className="fas fa-phone"></i>
          </div>
          <h3>Call Us</h3>
          <div className="contact-details">
            <p>+91 7204346497</p>
          </div>
        </div>
        </Reveal>

        <Reveal delay={0.12} className="contact-card-wrap">
        <div
          className="contact-card phone whatsapp"
          onClick={handleWhatsAppClick}
          onKeyDown={onCardKey(handleWhatsAppClick)}
          role="button"
          tabIndex={0}
        >
          <div className="icon-container">
            <i className="fab fa-whatsapp"></i>
          </div>
          <h3>WhatsApp Us</h3>
          <div className="contact-details">
            <p>+91 9900088164</p>
          </div>
        </div>
        </Reveal>

        <Reveal delay={0.16} className="contact-card-wrap">
        <div
          className="contact-card email"
          onClick={handleEmailClick}
          onKeyDown={onCardKey(handleEmailClick)}
          role="button"
          tabIndex={0}
        >
          <div className="icon-container">
            <i className="fas fa-envelope"></i>
          </div>
          <h3>Email Us</h3>
          <div className="contact-details">
            <p>chanvifarms9@gmail.com</p>
          </div>
        </div>
        </Reveal>
      </div>

      <Reveal className="map-container" delay={0.1}>
        <iframe
          src={mapUrl}
          width="100%"
          height="400"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Chanvi Farms Location"
        ></iframe>
      </Reveal>
    </div>
  );
};

export default Contact;
