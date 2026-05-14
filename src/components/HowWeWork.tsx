import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FileText, Search, PenTool, ShieldCheck } from "lucide-react";

const STEPS = [
  { icon: FileText, key: "one" },
  { icon: Search, key: "two" },
  { icon: PenTool, key: "three" },
  { icon: ShieldCheck, key: "four" },
] as const;

export function HowWeWork() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const [visibleSteps, setVisibleSteps] = useState<boolean[]>(new Array(STEPS.length).fill(false));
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

        const visibleCount = visibleSteps.filter((v) => v).length;
        const totalSteps = STEPS.length;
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
        <div className="mx-auto max-w-2xl text-center mb-16">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-sl-red">
            {t("how.eyebrow")}
          </span>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-sl-magenta sm:text-4xl">
            {t("how.title")}
          </h2>
        </div>

        <div className="relative">
          <div
            className="vertical-line absolute top-0 w-0.5 bg-linear-to-b from-sl-red via-sl-magenta to-sl-blue transition-all duration-700 ease-out left-6.75 lg:left-1/2 lg:-translate-x-1/2"
            style={{ height: `${lineHeight}%` }}
          />

          <div className="space-y-12 lg:space-y-0">
            {STEPS.map((step, idx) => {
              const StepIcon = step.icon;
              const isEven = idx % 2 === 0;
              const isVisible = visibleSteps[idx];

              // Assign different gradient to each step's circle
              const gradients = [
                "bg-gradient-primary",
                "bg-gradient-blue",
                "bg-gradient-yellow",
                "bg-gradient-red",
              ];
              const stepGradient = gradients[idx % gradients.length];
              const stepColor = ["text-sl-magenta", "text-sl-blue", "text-sl-yellow", "text-sl-red"][idx % 4];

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
                    <div className={`hidden lg:block ${isEven ? "text-end" : "order-3 text-start"}`}>
                      <h3 className={`font-display text-xl font-bold ${stepColor}`}>
                        {t(`how.steps.${step.key}.title`)}
                      </h3>
                    </div>

                    <div className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-full ${stepGradient} text-white shadow-lg border border-white/20 lg:order-2`}>
                      <StepIcon className="h-6 w-6" />
                    </div>

                    <div className={`${isEven ? "lg:order-3 text-start" : "lg:order-1 lg:text-end"}`}>
                      <div className="lg:hidden">
                        <h3 className={`font-display text-lg font-bold ${stepColor}`}>
                          {t(`how.steps.${step.key}.title`)}
                        </h3>
                      </div>
                      <p className="text-base text-muted-foreground leading-relaxed">
                        {t(`how.steps.${step.key}.desc`)}
                      </p>
                    </div>
                  </div>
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