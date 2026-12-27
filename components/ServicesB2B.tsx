"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Building2, Leaf, Mouse, PackageOpen, Pause, Play, Snowflake } from "lucide-react";
import styles from "./ServicesB2B.module.css";

// Markers in seconds in the continuous camera take. A direct selection lands
// on the action, not the transition between two parts of the property.
const services = [
  {
    name: "Hausbetreuung", key: "hausbetreuung", icon: Building2, start: 0, focus: 1.96,
    text: "Wir reinigen Eingänge, Stiegenhäuser und Gemeinschaftsflächen nach dem vereinbarten Plan und kontrollieren das Ergebnis.",
  },
  {
    name: "Entrümpelung", key: "entruempelung", icon: PackageOpen, start: 3.32, focus: 5.85,
    text: "Sie legen fest, was entfernt werden soll. Wir räumen Keller und Gemeinschaftsflächen, damit sie wieder nutzbar sind.",
  },
  {
    name: "Gartenpflege", key: "gartenpflege", icon: Leaf, start: 8.15, focus: 10.1,
    text: "Wir mähen den Rasen und pflegen die Grünflächen rund ums Haus. Welche Flächen dazugehören, vereinbaren wir vor Ort.",
  },
  {
    name: "Winterdienst", key: "winterdienst", icon: Snowflake, start: 12.5, focus: 15.84,
    text: "Bei Schnee und Glätte räumen und streuen wir die vereinbarten Wege und Zugänge Ihrer Liegenschaft.",
  },
];

const duration = 18.2;
type Mode = "initial" | "scroll" | "clips" | "still";
const clamp = (value: number) => Math.min(1, Math.max(0, value));

export default function ServicesB2B() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const clip = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<Mode>("initial");
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [clipVisible, setClipVisible] = useState(false);
  const [selected, setSelected] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const wide = matchMedia("(min-width: 960px) and (min-height: 640px) and (pointer: fine)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => {
      const quiet = reduced.matches || connection?.saveData || unavailable;
      setMode(quiet ? "still" : wide.matches ? "scroll" : "clips");
      setPlaying(false);
      setClipVisible(false);
    };
    update();
    wide.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      wide.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, [unavailable]);

  useEffect(() => {
    const root = section.current;
    const pin = stage.current;
    const video = film.current;
    if (mode !== "scroll" || !root || !pin || !video) return;

    let raf = 0;
    let target = 0;
    let last = -1;
    const offset = () => parseFloat(getComputedStyle(pin).top) || 0;
    function seek() {
      if (!video || video.readyState < 1 || video.seeking) return;
      const time = Math.min(target, video.duration - 0.05);
      if (Math.abs(video.currentTime - time) > 0.025) video.currentTime = time;
    }
    const draw = () => {
      raf = 0;
      const rect = root.getBoundingClientRect();
      const travel = Math.max(1, rect.height - pin.offsetHeight);
      target = duration * clamp((offset() - rect.top) / travel);
      let active = 0;
      while (services[active + 1]?.start <= target) active++;
      if (last !== active) {
        setCurrent(active);
        last = active;
      }
      const start = services[active].start;
      const end = services[active + 1]?.start ?? duration;
      pin.style.setProperty("--progress", String(clamp((target - start) / (end - start))));
      seek();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const observe = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!video.hasAttribute("src")) video.src = "/leistungen/rundgang.mp4";
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        schedule();
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
    }, { rootMargin: "480px 0px" });
    video.addEventListener("loadedmetadata", schedule);
    video.addEventListener("seeked", seek);
    observe.observe(root);
    return () => {
      observe.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      video.removeEventListener("loadedmetadata", schedule);
      video.removeEventListener("seeked", seek);
      cancelAnimationFrame(raf);
    };
  }, [mode]);

  useEffect(() => {
    const video = clip.current;
    if (!video || mode !== "clips") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [mode]);

  function playClip(index: number) {
    const video = clip.current;
    if (!video || mode !== "clips") return;
    const src = "/leistungen/" + services[index].key + ".mp4";
    if (video.getAttribute("src") !== src) {
      setClipVisible(false);
      video.src = src;
    } else if (video.ended) {
      video.currentTime = 0;
    }
    video.play().catch((error: DOMException) => {
      if (error.name !== "AbortError") setClipVisible(false);
    });
  }

  function choose(index: number) {
    const root = section.current;
    const pin = stage.current;
    if (mode === "scroll" && root && pin) {
      const rect = root.getBoundingClientRect();
      const distance = rect.height - pin.offsetHeight;
      const top = window.scrollY + rect.top - parseFloat(getComputedStyle(pin).top);
      window.scrollTo({ top: top + distance * services[index].focus / duration, behavior: "smooth" });
      return;
    }
    setSelected(true);
    setCurrent(index);
    playClip(index);
  }

  const service = services[current];
  const poster = selected || current > 0 || mode === "still" ? service.key : "haus";
  const scroll = mode === "scroll";
  return (
    <section ref={section} id="leistungen" aria-labelledby="leistungen-title" className={styles.root} data-mode={mode}>
      <div className={styles.stage} ref={stage}>
        <div className={styles.layout}>
          <div className={styles.copy}>
            <h2 className={styles.kicker} id="leistungen-title">Unsere Leistungen</h2>
            <div className={styles.detail} aria-live={scroll ? "off" : "polite"} aria-atomic="true">
              {services.map(({ name, key, text }, index) => (
                <div key={key} className={styles.description} aria-hidden={current !== index}>
                  <h3 className="font-display">{name}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <div className={styles.links}>
              <a className={styles.enquire} href="#kontakt">Objekt besprechen</a>
              {scroll && <a className={styles.skip} href="#nach-leistungen">Überspringen</a>}
            </div>
          </div>
          <div className={styles.media}>
            <Image className={styles.still} src={"/leistungen/" + (scroll ? "haus" : poster) + ".webp"}
              alt="" width={960} height={768} unoptimized loading="lazy" />
            {scroll && (
              <video ref={film} muted playsInline aria-hidden="true" preload="auto" className={styles.video}
                onLoadedData={event => event.currentTarget.dataset.ready = "true"}
                onError={() => setUnavailable(true)} />
            )}
            {mode === "clips" && <>
              <video ref={clip} muted playsInline aria-hidden="true" preload="none" className={styles.video}
                data-ready={clipVisible} onPlaying={() => {setPlaying(true); setClipVisible(true);}}
                onPause={() => setPlaying(false)} onEnded={() => {setPlaying(false); setClipVisible(false);}}
                onError={() => setUnavailable(true)} />
              <button type="button" className={styles.play}
                aria-label={playing ? "Animation anhalten" : "Animation abspielen"}
                onClick={() => playing ? clip.current?.pause() : playClip(current)}>
                {playing ? <Pause size={18} /> : <Play size={18} />}
              </button>
            </>}
          </div>
          <div className={styles.options} role="group" aria-label="Leistung auswählen">
            {services.map(({name, key, icon: Icon}, index) => (
              <button key={key} type="button" aria-pressed={current === index} onClick={() => choose(index)}
                className={styles.option} data-past={index < current}>
                <Icon size={21} strokeWidth={1.6} aria-hidden="true" />
                <span>{name}</span>
              </button>
            ))}
          </div>
          {scroll && <div className={styles.instruction}><Mouse size={17} aria-hidden="true" /> Scrollen oder Leistung auswählen</div>}
        </div>
      </div>
      <span className={styles.exit} id="nach-leistungen" tabIndex={-1} />
    </section>
  );
}
