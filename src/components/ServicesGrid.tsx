// ServicesGrid.tsx
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";

const ANIMATION_STYLES = [
  { from: { x: -50, y: 0, rotate: 0 }, to: { x: 0, y: 0, rotate: -1 } },
  { from: { x: 50, y: 0, rotate: 0 }, to: { x: 0, y: 0, rotate: 0 } },
  { from: { x: 0, y: 50, rotate: 1 }, to: { x: 0, y: 0, rotate: 0 } },
  { from: { x: 0, y: -50, rotate: 0 }, to: { x: 0, y: 0, rotate: 0 } },
  { from: { x: -40, y: -40, rotate: -1 }, to: { x: 0, y: 0, rotate: 0 } },
  { from: { x: 40, y: -40, rotate: 1 }, to: { x: 0, y: 0, rotate: 0 } },
];

export function ServicesGrid({ items }: { items: { key: string; Icon: any; title: string; desc: string }[] }) {
  const { t } = useTranslation();
  const [visibleIndices, setVisibleIndices] = useState<Set<number>>(new Set());
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observers = cardRefs.current.map((ref, idx) => {
      if (!ref) return null;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisibleIndices((prev) => new Set(prev).add(idx));
            observer.unobserve(ref);
          }
        },
        { threshold: 0.2, rootMargin: "0px 0px -20px 0px" }
      );
      observer.observe(ref);
      return observer;
    });
    return () => { observers.forEach((o) => o?.disconnect()); };
  }, []);

  return (
    <section className="bg-surface-low pb-12 overflow-hidden py-6 lg:py-12">
      <div className="mx-auto grid max-w-7xl gap-6 px-6 sm:grid-cols-2 lg:grid-cols-3 lg:px-10">
        {items.map(({ key, Icon, title, desc }, idx) => {
          const style = ANIMATION_STYLES[idx % ANIMATION_STYLES.length];
          const isVisible = visibleIndices.has(idx);
          const transform = isVisible
            ? `translate(${style.to.x}px, ${style.to.y}px) rotate(${style.to.rotate}deg)`
            : `translate(${style.from.x}px, ${style.from.y}px) rotate(${style.from.rotate}deg)`;

          return (
            <article
              key={key}
              ref={(el) => (cardRefs.current[idx] = el)}
              style={{
                transform,
                opacity: isVisible ? 1 : 0,
                transition: "transform 0.6s cubic-bezier(0.2, 0.9, 0.4, 1.1), opacity 0.4s ease",
              }}
              className="group rounded-3xl bg-surface-lowest p-8 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant"
            >
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-gold text-gold-foreground shadow-soft">
                <Icon size={24} strokeWidth={2} />
              </div>
              <h3 className="mt-6 font-display text-xl font-bold text-primary">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{desc}</p>
              <Link to="/quote" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-accent">
                {t("nav.quote")} <ArrowRight size={16} />
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}