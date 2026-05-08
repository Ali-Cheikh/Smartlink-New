import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FileText, FileCheck, CreditCard, Users, Eye, CheckCircle2 } from "lucide-react";

const HOW_WE_WORK_STEPS = [
  { icon: FileText, key: "send" },
  { icon: FileCheck, key: "quote" },
  { icon: CreditCard, key: "pay" },
  { icon: Users, key: "assign" },
  { icon: Eye, key: "validate" },
  { icon: CheckCircle2, key: "drafts" },
];

export function HowWeWorkVertical() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const [visibleSteps, setVisibleSteps] = useState<boolean[]>(new Array(HOW_WE_WORK_STEPS.length).fill(false));
  const [lineHeight, setLineHeight] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const steps = Array.from(section.querySelectorAll(".step-item"));
    const line = section.querySelector(".vertical-line") as HTMLElement;

    const observer = new IntersectionObserver(
      (entries) => {
        let anyVisible = false;
        entries.forEach((entry) => {
          const index = steps.findIndex((step) => step === entry.target);
          if (index !== -1 && entry.isIntersecting) {
            setVisibleSteps((prev) => {
              const newArr = [...prev];
              newArr[index] = true;
              return newArr;
            });
            anyVisible = true;
          }
        });

        // Update line height based on how many steps are visible
        const visibleCount = visibleSteps.filter((v) => v).length;
        const totalSteps = HOW_WE_WORK_STEPS.length;
        if (line) {
          const targetHeight = (visibleCount / totalSteps) * 100;
          setLineHeight(targetHeight);
          line.style.height = `${targetHeight}%`;
        }
      },
      { threshold: 0.3, rootMargin: "0px 0px -50px 0px" }
    );

    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, [visibleSteps]);

  return (
    <section ref={sectionRef} className="bg-surface-low py-16 lg:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center mb-16">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-deep">
            {t("services.howWeWork.eyebrow")}
          </span>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-primary sm:text-4xl">
            {t("services.howWeWork.title")}
          </h2>
        </div>

        <div className="relative">
          {/* Vertical line: Mobile (left), Desktop (centered) - animated height */}
          <div
            className="vertical-line absolute top-0 w-0.5 bg-gradient-gold transition-all duration-700 ease-out left-[27px] lg:left-1/2 lg:-translate-x-1/2"
            style={{ height: `${lineHeight}%` }}
          />

          <div className="space-y-12 lg:space-y-0">
            {HOW_WE_WORK_STEPS.map((step, idx) => {
              const StepIcon = step.icon;
              const isEven = idx % 2 === 0;
              const isVisible = visibleSteps[idx];

              return (
                <div
                  key={step.key}
                  className="step-item transition-all duration-700 ease-out transform"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(40px)",
                  }}
                >
                  <div className="grid grid-cols-[56px_1fr] lg:grid-cols-[1fr_56px_1fr] items-center gap-6 lg:gap-10">
                    {/* Left Slot (Desktop Only) */}
                    <div className={`hidden lg:block ${isEven ? "text-end" : "order-3 text-start"}`}>
                      <h3 className="font-display text-xl font-bold text-primary">
                        {t(`services.howWeWork.steps.${step.key}.title`)}
                      </h3>
                    </div>

                    {/* Middle Slot (Icon) */}
                    <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-lg border border-gold-deep/10 lg:order-2">
                      <StepIcon className="h-6 w-6 text-gold-deep" />
                    </div>

                    {/* Right Slot (Description + mobile title) */}
                    <div className={`${isEven ? "lg:order-3 text-start" : "lg:order-1 lg:text-end"}`}>
                      <div className="lg:hidden">
                        <h3 className="font-display text-lg font-bold text-primary">
                          {t(`services.howWeWork.steps.${step.key}.title`)}
                        </h3>
                      </div>
                      <p className="text-base text-muted-foreground leading-relaxed">
                        {t(`services.howWeWork.steps.${step.key}.desc`)}
                      </p>
                    </div>
                  </div>
                  {/* Spacer for desktop */}
                  <div className="hidden lg:block h-16" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}