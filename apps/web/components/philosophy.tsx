"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Leaf, Sprout, TreePine, Wind } from "lucide-react";
import { LeafBranches } from "./leaf-branches";

const principles = [
  {
    icon: Sprout,
    name: "Crecimiento",
    description: "Construye hoy el futuro financiero que deseas.",
  },
  {
    icon: TreePine,
    name: "Estabilidad",
    description: "La tranquilidad de tener tus finanzas bajo control.",
  },
  {
    icon: Leaf,
    name: "Simplicidad",
    description: "Lo complejo no tiene por qué ser complicado.",
  },
  {
    icon: Wind,
    name: "Armonía",
    description: "Todo lo que necesitas, conectado naturalmente.",
  },
];

/** Filosofía de Finnancer: cuatro principios y una frase de cierre. */
export function Philosophy() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const animationContext = gsap.context(() => {
      // 0. Ramas de las esquinas: se asoman despacio desde el borde de la pantalla.
      const branchesEntrance = {
        opacity: 0,
        duration: 1.6,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%", once: true },
      };
      gsap.from(".philosophy-branches-left", { ...branchesEntrance, x: -48 });
      gsap.from(".philosophy-branches-right", { ...branchesEntrance, x: 48 });

      // 1. Encabezado: eyebrow, título y subtítulo suben uno tras otro.
      gsap.from(".philosophy-intro", {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "expo.out",
        scrollTrigger: { trigger: ".philosophy-heading", start: "top 85%", once: true },
      });

      // 2. Cada principio se anima cuando él mismo entra en pantalla.
      //    En desktop, el de la derecha entra un poco después que el de la izquierda.
      const principleCards = gsap.utils.toArray<HTMLElement>(".philosophy-principle");

      principleCards.forEach((card, cardIndex) => {
        const icon = card.querySelector(".principle-icon");
        const textLines = card.querySelectorAll(".principle-text");
        const delayForRightColumn = (cardIndex % 2) * 0.12;

        gsap
          .timeline({
            delay: delayForRightColumn,
            scrollTrigger: { trigger: card, start: "top 85%", once: true },
          })
          .from(icon, {
            scale: 0,
            rotate: -45,
            opacity: 0,
            duration: 0.7,
            ease: "back.out(2.5)",
          })
          .from(
            textLines,
            { y: 18, opacity: 0, duration: 0.6, stagger: 0.1, ease: "expo.out" },
            0.15,
          );
      });

      // 3. Cierre: la línea se dibuja de centro a los lados y aparece la frase.
      gsap
        .timeline({
          scrollTrigger: { trigger: ".philosophy-divider", start: "top 92%", once: true },
        })
        .from(".philosophy-divider", {
          scaleX: 0,
          duration: 0.9,
          ease: "expo.out",
        })
        .from(".philosophy-tagline", { y: 12, opacity: 0, duration: 0.6, ease: "power2.out" }, 0.3);
    }, sectionRef);

    // revert() elimina las animaciones y los ScrollTrigger creados arriba.
    return () => animationContext.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-y border-white/10 bg-[#0a0a0a] py-20 sm:py-24"
    >
      <LeafBranches corner="top-left" />
      <LeafBranches corner="top-right" />
      <LeafBranches corner="bottom-left" />
      <LeafBranches corner="bottom-right" />

      <div className="relative z-10 mx-auto w-[min(1120px,calc(100%-2rem))]">
        <div className="philosophy-heading mx-auto max-w-2xl text-center">
          <p className="philosophy-intro font-mono text-xs font-medium uppercase tracking-widest text-primary sm:text-sm">
            Nuestra filosofía
          </p>
          <h2 className="philosophy-intro mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Crecer con equilibrio.
          </h2>
          <p className="philosophy-intro mt-4 text-neutral-400">
            Cuatro principios. Una misma visión.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-x-16 gap-y-12 sm:grid-cols-2">
          {principles.map((principle) => (
            // Centrado en pantallas chicas; desde `sm` (2 columnas) alineado a la izquierda.
            <div
              key={principle.name}
              className="philosophy-principle flex flex-col items-center text-center sm:items-start sm:text-left"
            >
              <principle.icon
                className="principle-icon h-9 w-9 text-primary"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <h3 className="principle-text mt-5 font-display text-2xl font-semibold tracking-tight text-white">
                {principle.name}
                <span className="text-neutral-500">.</span>
              </h3>
              <p className="principle-text mt-3 text-neutral-400">{principle.description}</p>
            </div>
          ))}
        </div>

        <div className="philosophy-divider mx-auto mt-16 h-px max-w-4xl bg-white/10" />
        <p className="philosophy-tagline mt-10 text-center text-sm text-neutral-500 italic sm:text-base">
          Inspirado en la naturaleza. Diseñado para el crecimiento.
        </p>
      </div>
    </section>
  );
}
