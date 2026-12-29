"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Building2, Leaf, Mouse, PackageOpen, Pause, Play, Snowflake, ZoomOut, Check, Plus, ArrowDown } from "lucide-react";
import { useOffer } from "./OfferSelection";
import styles from "./ServicesB2B.module.css";

// Both encodes keep all 553 frames of the supplied tour. Cue points are
// zero-based frame numbers. The two wide shots use the same pin positions.
const fps = 24;
const atFrame = (frame: number) => frame / fps;
const duration = atFrame(552);
const services = [
  {
    name: "Hausbetreuung", key: "hausbetreuung", icon: Building2, start: 0, from: 0, stop: atFrame(85), spot: [42.2, 68.4], area: "Eingang",
    text: "Wir reinigen Eingänge, Stiegenhäuser und Gemeinschaftsflächen nach dem vereinbarten Plan und kontrollieren das Ergebnis.",
  },
  {
    name: "Entrümpelung", key: "entruempelung", icon: PackageOpen, start: atFrame(118), from: atFrame(105), stop: atFrame(194), spot: [51.4, 70.7], area: "Keller",
    text: "Sie legen fest, was entfernt werden soll. Wir räumen Keller und Gemeinschaftsflächen, damit sie wieder nutzbar sind.",
  },
  {
    name: "Gartenpflege", key: "gartenpflege", icon: Leaf, start: atFrame(228), from: atFrame(213), stop: atFrame(366), spot: [68.8, 70.3], area: "Garten",
    text: "Wir mähen den Rasen, sammeln im Herbst das Laub und pflegen die Grünflächen rund um Ihre Liegenschaft.",
  },
  {
    name: "Winterdienst", key: "winterdienst", icon: Snowflake, start: atFrame(407), from: atFrame(395), stop: atFrame(468), spot: [34, 81.7], area: "Garagenzufahrt",
    text: "Bei Schnee und Glätte räumen und streuen wir die vereinbarten Wege, Eingänge und Garagenzufahrten.",
  },
] as const;

type Mode = "initial" | "scroll" | "clips" | "still";
const clamp = (value: number) => Math.min(1, Math.max(0, value));

function serviceAt(seconds: number) {
  let index = 0;
  while (services[index + 1]?.start <= seconds) index++;
  return index;
}

export default function ServicesB2B() {
  const offer = useOffer();
  const zoom = useRef<HTMLCanvasElement>(null);
  const jump = useRef<((index: number | null) => void) | null>(null);
  const [overview, setOverview] = useState(true);
  const [highlight, setHighlight] = useState<number | null>(null);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const clip = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<Mode>("initial");
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [clipVisible, setClipVisible] = useState(false);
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
      setHighlight(null);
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
    let lastOverview = false;
    let preview: { y: number; stop: number } | null = null;
    let animation: Animation | undefined;
    let frame = 0;
    const stopPlayback = () => {
      preview = null;
      video.pause();
      cancelAnimationFrame(frame);
    };
    const checkPlayback = () => {
      if (!preview) return;
      if (video.currentTime >= preview.stop && !video.seeking) {
        stopPlayback();
        seek();
      } else {
        frame = requestAnimationFrame(checkPlayback);
      }
    };
    const offset = () => parseFloat(getComputedStyle(pin).top) || 0;
    function seek() {
      if (preview || !video || video.readyState < 1 || video.seeking) return;
      const time = Math.min(target, video.duration - 1 / fps);
      if (Math.abs(video.currentTime - time) > 0.5 / fps) video.currentTime = time;
    }
    // Keep the initial page and a direct jump to the quote free of MP4 requests.
    const loadTour = () => {
      if (!video.hasAttribute("src")) {
        video.preload = "auto";
        video.src = "/leistungen/rundgang.mp4";
      }
    };
    const draw = () => {
      raf = 0;
      if (preview && Math.abs(preview.y - window.scrollY) > 2) {
        stopPlayback();
        animation?.cancel();
      }
      const rect = root.getBoundingClientRect();
      if (window.scrollY > 0 && rect.top < offset() + 120 && rect.bottom > offset() + 120) {
        loadTour();
      }
      const travel = Math.max(1, rect.height - pin.offsetHeight);
      target = duration * clamp((offset() - rect.top) / travel);
      const active = serviceAt(target);
      const wideShot = target <= atFrame(5) || target >= atFrame(534);
      if (last !== active || lastOverview !== wideShot) {
        setOverview(wideShot);
        setHighlight(null);
        lastOverview = wideShot;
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
    jump.current = index => {
      stopPlayback();
      animation?.cancel();
      const item = index === null ? null : services[index];
      // Continue through the shared action when the next service is selected.
      const continueTour = index !== null && index > 0 && !video.seeking && video.readyState >= 2
        && video.currentTime >= services[index - 1].stop - 0.08 && video.currentTime < services[index].start;
      const canvas = zoom.current;
      if (!continueTour && canvas && video.readyState >= 2 && !video.seeking) {
        // Keep the actual outgoing frame until the decoder has the selected scene.
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        const point = item && lastOverview ? item.spot : [50, 50];
        canvas.style.transformOrigin = point[0] + "% " + point[1] + "%";
        const zoomIn = item && lastOverview && index !== 0;
        animation = canvas.animate([
          { opacity: 1, transform: "scale(1)" },
          { opacity: 0, transform: zoomIn ? "scale(2.6)" : "scale(1)" }
        ], { duration: zoomIn ? 670 : 300, easing: "cubic-bezier(.36,0,.28,1)" });
      }
      const distance = root.offsetHeight - pin.offsetHeight;
      const top = window.scrollY + root.getBoundingClientRect().top - offset();
      window.scrollTo({ top: top + distance * (item?.stop ?? 0) / duration, behavior: "instant" });
      if (item) {
        loadTour();
        const run = { y: window.scrollY, stop: item.stop };
        preview = run;
        if (!continueTour) video.currentTime = item.from;
        video.play().catch(() => {
          if (preview === run) { stopPlayback(); seek(); }
        });
        frame = requestAnimationFrame(checkPlayback);
      }
      schedule();
    };
    const observe = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        schedule();
      } else {
        stopPlayback();
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
    }, { rootMargin: "480px 0px" });
    video.addEventListener("loadedmetadata", schedule);
    video.addEventListener("seeked", seek);
    observe.observe(root);
    return () => {
      jump.current = null;
      animation?.cancel();
      stopPlayback();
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

  function playClip(index: number, select = false) {
    const video = clip.current;
    if (!video || mode !== "clips") return;
    // One timeline with chapter seeks. Only a user gesture starts the mobile download.
    const firstPlay = !video.hasAttribute("src");
    if (firstPlay) video.src = "/leistungen/rundgang-mobil.mp4";
    if (firstPlay || select || video.ended) {
      video.currentTime = services[index].start;
    }
    video.play().catch((error: DOMException) => {
      if (error.name !== "AbortError") setClipVisible(false);
    });
  }

  function choose(index: number) {
    offer.suggest(services[index].name);
    setHighlight(null);
    if (mode === "scroll") {
      jump.current?.(index);
      return;
    }
    setCurrent(index);
    playClip(index, true);
  }

  const service = services[current];
  const scroll = mode === "scroll";
  const map = scroll && overview;
  const poster = scroll || mode === "initial" ? "haus" : service.key;
  const inOffer = offer.services.includes(service.name);

  return (
    <section ref={section} id="leistungen" aria-labelledby="leistungen-title" className={styles.root} data-mode={mode}>
      <div className={styles.stage} ref={stage}>
        <div className={styles.layout}>
          <div className={styles.copy}>
            <h2 className={styles.kicker} id="leistungen-title">Unsere Leistungen</h2>
            <div className={styles.detail} aria-live={scroll || playing ? "off" : "polite"} aria-atomic="true">
              <div className={styles.description} aria-hidden={!map}>
                <h3 className="font-display">Rund ums Haus</h3>
                <p>Vom Hauseingang bis zur Garagenzufahrt. Wählen Sie einen goldenen Punkt am Gebäude oder scrollen Sie durch die vier Jahreszeiten.</p>
              </div>
              {services.map(({ name, key, text }, index) => (
                <div key={key} className={styles.description} aria-hidden={map || current !== index}>
                  <h3 className="font-display">{name}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <div className={styles.selection}>
              {!map && mode !== "initial" &&
                <button type="button" className={styles.add} aria-pressed={inOffer}
                  aria-label={service.name + " für das Angebot auswählen"} onClick={() => offer.toggle(service.name)}>
                  {inOffer ? <Check size={17} /> : <Plus size={17} />}
                  {inOffer ? "Für Angebot ausgewählt" : "Für Angebot auswählen"}
                </button>}
              {map && offer.services.length > 0 && <span>{offer.services.length} {offer.services.length === 1 ? "Leistung ausgewählt" : "Leistungen ausgewählt"}</span>}
            </div>
            <div className={styles.links}>
              <a className={styles.enquire} href="#angebot">
                Angebot anfordern{offer.services.length > 0 && " (" + offer.services.length + ")"}
              </a>
              {scroll && <a className={styles.skip} href="#nach-leistungen">Überspringen <ArrowDown size={14} /></a>}
            </div>
          </div>
          <div className={styles.media}>
            <Image className={styles.still} src={"/leistungen/" + poster + ".webp"}
              alt="" width={1610} height={1288} unoptimized loading="lazy" />
            {scroll && (
              <video ref={film} muted playsInline aria-hidden="true" preload="none" className={styles.video}
                onLoadedData={event => event.currentTarget.dataset.ready = "true"}
                onError={() => setUnavailable(true)} />
            )}
            {scroll && <canvas className={styles.zoom} ref={zoom} width="1610" height="1288" aria-hidden="true" />}
            {map && <div className={styles.places} aria-label="Bereiche am Gebäude" role="group">
              {services.map(({area, name, spot, icon: Icon}, i) =>
                <button key={area} type="button" aria-label={area + " – " + name} className={styles.spot}
                  data-lit={highlight === i} style={{left: spot[0] + "%", top: spot[1] + "%"}}
                  onMouseEnter={() => setHighlight(i)} onMouseLeave={() => setHighlight(null)}
                  onFocus={() => setHighlight(i)} onBlur={() => setHighlight(null)}
                  onClick={() => choose(i)}>
                  <span className={styles.pin}><Icon size={15} strokeWidth={2.2} /></span>
                  <span aria-hidden="true" className={styles.tooltip}>{area}</span>
                </button>)}
            </div>}
            {scroll && !map && <button className={styles.back} type="button"
              onClick={() => { offer.suggest(null); jump.current?.(null); }}>
              <ZoomOut size={17} /> Zum Gebäude
            </button>}
            {mode === "clips" && <>
              <video ref={clip} muted playsInline aria-hidden="true" preload="none" className={styles.video}
                data-ready={clipVisible} onPlaying={() => {setPlaying(true); setClipVisible(true);}}
                onTimeUpdate={({ currentTarget: video }) => {
                  if (!video.ended && !video.seeking) setCurrent(serviceAt(video.currentTime));
                }}
                onPause={() => setPlaying(false)}
                onEnded={() => { setPlaying(false); setClipVisible(false); setCurrent(0); }}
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
              <button key={key} type="button" aria-pressed={!map && current === index} onClick={() => choose(index)}
                className={styles.option} data-past={!map && index < current} data-lit={map && highlight === index}
                onMouseEnter={() => setHighlight(index)} onMouseLeave={() => setHighlight(null)}
                onFocus={() => setHighlight(index)} onBlur={() => setHighlight(null)}>
                <Icon size={21} strokeWidth={1.6} aria-hidden="true" />
                <span>{name}</span>{offer.services.includes(name) && <Check size={16} aria-label="Ausgewählt" className={styles.saved} />}
              </button>
            ))}
          </div>
          {scroll && <div className={styles.instruction}><Mouse size={17} aria-hidden="true" /> Scrollen oder eine Leistung auswählen</div>}
        </div>
      </div>
      <span className={styles.exit} id="nach-leistungen" tabIndex={-1} />
    </section>
  );
}
