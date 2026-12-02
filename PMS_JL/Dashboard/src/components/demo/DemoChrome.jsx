// Everything that exists only in the static portfolio demo: the "Demo mode" badge,
// the demo control panel, the guided tour and the copyright line.
import { useEffect, useLayoutEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  triggerIcuAlarm,
  clearIcuAlarms,
  triggerSmartPumpAlarm,
  clearSmartPumpAlarms,
  isPaused,
  setPaused,
} from "../../api/deviceStream";
import "./demo.css";

const ICU = "/dashboards/icumonitor";
const PUMP = "/dashboards/smart-pump";
const SKIP_TOUR_KEY = "asclepius-demo-skip-tour-once";

const STEPS = [
  {
    route: null, // welcome shows on whichever page was opened
    title: "Welcome to Asclepius PMS Dashboard",
    body: "A Patient Monitoring System for hospital wards. Infusion pumps (B.Braun, Terumo) send HL7 messages that flow through a message broker into these live dashboards, so nurses can watch every infusion at a glance. In this demo the pump data is simulated in your browser.",
  },
  {
    route: ICU,
    target: "icu-beds",
    title: "1 · ICU Monitor: live bed cards",
    body: "Each card is one bed in VIP I Room: patient, physician, the drug being infused, dose rate, vital signs (BP, MAP, HR, RR, SpO₂) and clinical risk icons. The green bar is the remaining syringe volume and updates every second.",
  },
  {
    route: ICU,
    target: "icu-beds",
    action: "open-bed",
    title: "2 · Bed detail",
    body: "Clicking an active bed opens this detail view with the patient profile, infusion progress and animated vital-sign monitors. We opened one for you. Grey, faded cards are empty beds and cannot be clicked.",
  },
  {
    route: ICU,
    target: "icu-side",
    title: "3 · Tasks and alerts",
    body: "The right column lists a nursing task for every bed and the latest pump alert. When a syringe drops below 15% the pump raises a NEAR END OF INFUSION alarm here automatically. Use “Clear all” to acknowledge them.",
  },
  {
    route: ICU,
    target: "demo-controls",
    action: "icu-alarm",
    title: "4 · Try an alarm",
    body: "We just sent an OCCLUSION DETECTED alarm from one pump. Its card now pulses red and the alert appears in the alert table. You can do the same anytime with “Trigger alarm” in this panel.",
  },
  {
    route: PUMP,
    target: "pump-cards",
    title: "5 · Smart Pump wall display",
    body: "The second dashboard is built for a TV at the nurse station. Each card is one patient (blue = male, pink = female) with every pump attached to them. Patients with more than two pumps take a full column.",
  },
  {
    route: PUMP,
    target: "pump-pages",
    title: "6 · Auto-rotating pages",
    body: "When there are more patients than fit on screen, the display slides to the next page every 8 seconds. Click a dot to jump to a page.",
  },
  {
    route: PUMP,
    target: "pump-side",
    action: "pump-alarm",
    title: "7 · Upcoming tasks and patient alerts",
    body: "Any syringe that drops below 20% shows up here as a “Replace syringe” task (watch it fill in over the next minute). We also triggered a pump alarm so you can see it land in Patient Alerts.",
  },
  {
    route: PUMP,
    target: "demo-badge",
    title: "You're all set",
    body: "Everything here runs in your browser: no server, no sign-up. Open the Demo panel (bottom-right) to switch dashboards, trigger or clear alarms, pause the stream, restart this tour or reset the demo.",
  },
];

function useTargetRect(target, stepKey) {
  const [rect, setRect] = useState(null);
  useLayoutEffect(() => {
    if (!target) {
      setRect(null);
      return;
    }
    let raf;
    let tries = 0;
    const measure = () => {
      const el = document.querySelector(`[data-tour="${target}"]`);
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0) {
          setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
        }
      }
      // keep following the element while the page animates in
      if (tries++ < 90) raf = requestAnimationFrame(measure);
    };
    measure();
    const onResize = () => {
      tries = 0;
      measure();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [target, stepKey]);
  return rect;
}

function Tour({ open, onClose }) {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const current = STEPS[step];
  const onRoute = !current.route || location.pathname === current.route;
  const rect = useTargetRect(onRoute ? current.target : null, `${step}-${location.pathname}`);
  const [, setViewport] = useState(0);
  useEffect(() => {
    const onResize = () => setViewport((n) => n + 1);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (open) setStep(0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (!onRoute) {
      navigate(current.route);
      return;
    }
    let t;
    if (current.action === "open-bed") t = setTimeout(() => window.dispatchEvent(new Event("demo:open-bed")), 600);
    if (current.action === "icu-alarm") {
      window.dispatchEvent(new Event("demo:open-panel"));
      t = setTimeout(() => triggerIcuAlarm("OCCLUSION DETECTED"), 400);
    }
    if (current.action === "pump-alarm") t = setTimeout(() => triggerSmartPumpAlarm(), 400);
    return () => {
      clearTimeout(t);
      if (current.action === "open-bed") window.dispatchEvent(new Event("demo:close-bed"));
    };
  }, [open, step, onRoute]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = useCallback(() => {
    window.dispatchEvent(new Event("demo:close-bed"));
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") finish();
      if (e.key === "ArrowRight") setStep((s) => Math.min(s + 1, STEPS.length - 1));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(s - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, finish]);

  if (!open) return null;

  const pad = 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardW = Math.min(380, vw - 32);
  let cardPos;
  if (rect) {
    const spaceBelow = vh - (rect.top + rect.height);
    const spaceRight = vw - (rect.left + rect.width);
    if (spaceRight > cardW + 40) {
      cardPos = { left: rect.left + rect.width + 24, top: Math.max(16, Math.min(rect.top, vh - 300)) };
    } else if (rect.left > cardW + 40) {
      cardPos = { left: rect.left - cardW - 24, top: Math.max(16, Math.min(rect.top, vh - 300)) };
    } else if (spaceBelow > 260) {
      cardPos = { left: Math.max(16, Math.min(rect.left, vw - cardW - 16)), top: rect.top + rect.height + 20 };
    } else {
      cardPos = { left: Math.max(16, Math.min(rect.left, vw - cardW - 16)), top: Math.max(16, rect.top - 280) };
    }
  } else {
    cardPos = { left: (vw - cardW) / 2, top: current.action === "open-bed" ? vh - 300 : vh / 2 - 170 };
  }

  const isLast = step === STEPS.length - 1;
  return (
    <div className="demo-tour" role="dialog" aria-modal="true" aria-label="Demo guide">
      {rect && current.action !== "open-bed" ? (
        <motion.div
          className="demo-tour-spotlight"
          initial={false}
          animate={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}
          transition={{ type: "spring", stiffness: 170, damping: 24 }}
        />
      ) : (
        <div className={`demo-tour-backdrop ${current.action === "open-bed" ? "is-light" : ""}`} />
      )}
        <motion.div
          key={step}
          className="demo-tour-card"
          style={{ width: cardW }}
          initial={{ opacity: 0, y: 12, left: cardPos.left, top: cardPos.top }}
          animate={{ opacity: 1, y: 0, left: cardPos.left, top: cardPos.top }}
          transition={{ duration: 0.35 }}
        >
          <div className="demo-tour-progress">
            {STEPS.map((_, i) => (
              <span key={i} className={i <= step ? "is-done" : ""} />
            ))}
          </div>
          <p className="demo-tour-count">
            Step {step + 1} of {STEPS.length}
            {current.route === PUMP ? " · Smart Pump Display" : current.route === ICU ? " · ICU Monitor" : ""}
          </p>
          <h3>{current.title}</h3>
          <p className="demo-tour-body">{current.body}</p>
          <div className="demo-tour-actions">
            <button type="button" className="demo-link" onClick={finish}>
              Skip tour
            </button>
            <div className="flex gap-2">
              {step > 0 && (
                <button type="button" className="demo-btn is-ghost" onClick={() => setStep(step - 1)}>
                  Back
                </button>
              )}
              <button
                type="button"
                className="demo-btn"
                autoFocus
                onClick={() => (isLast ? finish() : setStep(step + 1))}
              >
                {isLast ? "Start exploring" : "Next"}
              </button>
            </div>
          </div>
        </motion.div>
    </div>
  );
}

function DemoControls({ onTour }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("demo:open-panel", show);
    return () => window.removeEventListener("demo:open-panel", show);
  }, []);
  const [paused, setPausedState] = useState(isPaused());
  const onPump = location.pathname === PUMP;
  const [note, setNote] = useState("");

  const flash = (text) => {
    setNote(text);
    setTimeout(() => setNote(""), 2500);
  };

  return (
    <div className="demo-controls" data-tour="demo-controls">
      <button type="button" className="demo-controls-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>Demo panel</span>
        <i className={`ri-arrow-${open ? "down" : "up"}-s-line`} />
      </button>
      {open && (
        <div className="demo-controls-body">
          <button type="button" className="demo-btn w-full" onClick={() => navigate(onPump ? ICU : PUMP)}>
            {onPump ? "Open ICU Monitor" : "Open Smart Pump Display"}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="demo-btn is-danger"
              onClick={() => {
                const bed = onPump ? triggerSmartPumpAlarm() : triggerIcuAlarm();
                flash(bed ? `Alarm sent from bed ${bed}` : "No active bed right now");
              }}
            >
              Trigger alarm
            </button>
            <button
              type="button"
              className="demo-btn is-ghost"
              onClick={() => {
                if (onPump) clearSmartPumpAlarms();
                else clearIcuAlarms();
                flash("Alarms acknowledged");
              }}
            >
              Clear alarms
            </button>
            <button
              type="button"
              className="demo-btn is-ghost"
              onClick={() => {
                setPaused(!paused);
                setPausedState(!paused);
              }}
            >
              {paused ? "Resume stream" : "Pause stream"}
            </button>
            <button type="button" className="demo-btn is-ghost" onClick={onTour}>
              Restart tour
            </button>
          </div>
          <button
            type="button"
            className="demo-link w-full"
            onClick={() => {
              sessionStorage.setItem(SKIP_TOUR_KEY, "1");
              window.location.reload();
            }}
          >
            Reset demo
          </button>
          {note && <p className="demo-note">{note}</p>}
        </div>
      )}
    </div>
  );
}

export default function DemoChrome() {
  const [tourOpen, setTourOpen] = useState(() => {
    // The guide shows on every page load; only "Reset demo" skips it once.
    const skip = sessionStorage.getItem(SKIP_TOUR_KEY);
    sessionStorage.removeItem(SKIP_TOUR_KEY);
    return !skip;
  });

  return (
    <>
      <div className="demo-badge" data-tour="demo-badge">
        <span className="demo-badge-dot" />
        <span className="demo-badge-text">
          <strong>Demo mode</strong>
          <small>Original: React + Node.js SSE + RabbitMQ + .NET HL7 publisher (Docker)</small>
        </span>
      </div>
      <DemoControls onTour={() => setTourOpen(true)} />
      <p className="demo-copyright">
        © 2026 Jackson Lawrence. All rights reserved. Licensed for viewing only. No use without written permission.
      </p>
      <Tour open={tourOpen} onClose={() => setTourOpen(false)} />
    </>
  );
}
