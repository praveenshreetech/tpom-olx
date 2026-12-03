"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./bannercarousal.module.css";

export default function BannerCarousel({ type = "needs" }) {
  const [banners, setBanners] = useState([]);
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    fetch(`/api/banners?type=${type}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setBanners(data);
        } else {
          console.error("Banners API did not return an array:", data);
          setBanners([]);
        }
      })
      .catch((err) => {
        console.error("Banner load error:", err);
        setBanners([]);
      });
  }, [type]);

  useEffect(() => {
    if (!selectedBanner) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedBanner]);

  const openModal = (banner) => {
    setSelectedBanner(banner);
    setForm({ name: "", phone: "", message: "" });
    setStatus("idle");
    setErrorMsg("");
  };

  const closeModal = () => {
    setSelectedBanner(null);
    setStatus("idle");
    setErrorMsg("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
      setErrorMsg("Please fill in your name, mobile number, and message.");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/needs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          banner_id: selectedBanner?.id || null,
          banner_title: selectedBanner?.title || "Tpom Needs",
          name: form.name.trim(),
          phone: form.phone.trim(),
          message: form.message.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Failed to submit. Please try again.");
        return;
      }

      setStatus("success");
    } catch (err) {
      console.error("Need submission error:", err);
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  };

  if (banners.length === 0) return null;

  return (
    <>
      <div className={styles.carouselWrap}>
        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={20}
          slidesPerView={1}
          pagination={{ clickable: true }}
          autoplay={{
            delay: 2000,
            disableOnInteraction: false,
          }}
          loop={banners.length > 1}
          className="swiper-div"
        >
          {banners.map((b) => (
            <SwiperSlide key={b.id}>
              {type === "needs" ? (
                <button
                  type="button"
                  onClick={() => openModal(b)}
                  aria-label={b.title ? `Submit need for ${b.title}` : "Submit need product details"}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    width: "100%",
                    display: "block",
                  }}
                >
                  <img
                    src={b.image_url}
                    alt={b.title || "Tpom Needs"}
                    className={`${styles.slideImg} ${styles.needsClickable}`}
                  />
                </button>
              ) : b.link_url ? (
                <a href={b.link_url}>
                  <img
                    src={b.image_url}
                    alt={b.title || ""}
                    className={styles.slideImg}
                  />
                </a>
              ) : (
                <img
                  src={b.image_url}
                  alt={b.title || ""}
                  className={styles.slideImg}
                />
              )}
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {mounted && selectedBanner &&
        createPortal(
          <div
            className={styles.backdrop}
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="need-modal-title"
          >
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <div className={styles.headerInfo}>
                  {selectedBanner.image_url && (
                    <img
                      src={selectedBanner.image_url}
                      alt={selectedBanner.title || "Need banner"}
                      className={styles.thumb}
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <h3 id="need-modal-title" className={styles.title}>
                      Submit Your Need Details
                    </h3>
                    <p className={styles.subtitle}>
                      {selectedBanner.title || "Tpom Needs"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className={styles.closeBtn}
                  aria-label="Close popup"
                >
                  ×
                </button>
              </div>

              <div className={styles.modalBody}>
                {status === "success" ? (
                  <div className={styles.successBox}>
                    <div className={styles.successIcon}>✅</div>
                    <h4 className={styles.successTitle}>Request Submitted!</h4>
                    <p className={styles.successText}>
                      Thank you, <strong>{form.name}</strong>. Our admin team has received your details and will contact you shortly.
                    </p>
                    <div className={styles.successActions}>
                      <button
                        type="button"
                        onClick={closeModal}
                        className={styles.doneBtn}
                      >
                        Done
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.field}>
                      <label htmlFor="need-name" className={styles.label}>
                        Name *
                      </label>
                      <input
                        id="need-name"
                        name="name"
                        type="text"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        className={styles.input}
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="need-phone" className={styles.label}>
                        Mobile No *
                      </label>
                      <input
                        id="need-phone"
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="Enter your mobile number"
                        className={styles.input}
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="need-message" className={styles.label}>
                        Message *
                      </label>
                      <textarea
                        id="need-message"
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        placeholder="Tell us about the product, price, or requirement..."
                        className={styles.textarea}
                        required
                      />
                    </div>

                    {errorMsg && <p className={styles.error}>{errorMsg}</p>}

                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className={styles.submitBtn}
                    >
                      {status === "loading" ? "Submitting..." : "Submit"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
