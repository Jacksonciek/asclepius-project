// Demo replacement for the real data pipeline:
//   infusion pump -> HL7 -> publisher -> RabbitMQ -> consumer server -> Server-Sent Events -> dashboard
// Instead of opening an EventSource, the pages subscribe here. Messages keep the
// exact shape the real consumer servers pushed, so the page code stays the same.
import icuData from "../../data/icu-beds.json";
import smartPumpData from "../../data/smart-pump-patients.json";

const clone = (o) => JSON.parse(JSON.stringify(o));
const jitter = (value, spread, min, max) =>
  String(Math.min(max, Math.max(min, Math.round(Number(value) + (Math.random() * 2 - 1) * spread))));

/* ------------------------------------------------------------------ */
/* ICU Monitor (B.Braun / HL7 flow, see PublisherSimulator "simulate") */
/* ------------------------------------------------------------------ */
const ICU_TICK_MS = 1000;
const START_FRACTION = [0.9, 0.3, 0.65, 0.17];
const icuListeners = new Set();
let icuTimer = null;
let icuBeds = [];
let paused = false;

function icuMessage(bed, eventType, extra = {}) {
  const src = bed.src;
  return {
    msgType: "dvc",
    time: new Date().toISOString(),
    deviceID: src.deviceID,
    eventType,
    status: true,
    isBolus: false,
    serviceUnit: icuData.serviceUnit,
    room: icuData.room,
    bedCode: src.bedCode,
    physicianName: src.physicianName,
    patient: src.patient,
    infuse: {
      ...src.infuse,
      volInfused: src.volume,
      volInfusedUnit: "mL",
      actualInfused: Math.round(bed.remaining * 10000) / 10000,
      actualInfusedUnit: "mL",
    },
    vitalSigns: bed.vitals,
    clinicalRisks: src.clinicalRisks,
    alertText: "",
    ...extra,
  };
}

const emitIcu = (msg) => icuListeners.forEach((fn) => fn(clone(msg)));

function startBed(bed, fraction = 1) {
  bed.remaining = bed.src.volume * fraction;
  bed.lowAlarmSent = false;
  bed.running = true;
  bed.idleTicks = 0;
  emitIcu(icuMessage(bed, "ORU^R42^ORU_R01")); // infusion started
}

function tickIcu() {
  if (paused) return;
  for (const bed of icuBeds) {
    if (!bed.running) {
      // pump idle (syringe being replaced) -> restart after a few seconds
      if (++bed.idleTicks >= 6) startBed(bed);
      continue;
    }
    const v = bed.src.vitalSigns;
    bed.vitals = {
      Bp: `${jitter(v.Bp.split("/")[0], 4, 70, 190)}/${jitter(v.Bp.split("/")[1], 3, 40, 120)}`,
      Map: jitter(v.Map, 3, 50, 130),
      Hr: jitter(v.Hr, 4, 40, 160),
      Rr: jitter(v.Rr, 2, 8, 35),
      SpO2: jitter(v.SpO2, 1, 85, 100),
    };
    bed.remaining = Math.max(bed.remaining - bed.src.volume / bed.src.durationSec, 0);
    emitIcu(icuMessage(bed, "ORU^R01^ORU_R01")); // periodic progress

    if (!bed.lowAlarmSent && bed.remaining / bed.src.volume < 0.15) {
      bed.lowAlarmSent = true;
      emitIcu(icuMessage(bed, "ORU^R40^ORU_R40", { alertText: "NEAR END OF INFUSION" }));
    }
    if (bed.remaining <= 0) {
      bed.running = false;
      bed.idleTicks = 0;
      emitIcu(icuMessage(bed, "ORU^R42^ORU_R01", { status: false })); // infusion ended
    }
  }
}

export function subscribeIcuEvents(onMessage) {
  icuListeners.add(onMessage);
  if (!icuTimer) {
    icuBeds = icuData.beds.map((src) => ({ src, vitals: src.vitalSigns }));
    icuBeds.forEach((bed, i) => startBed(bed, START_FRACTION[i % START_FRACTION.length]));
    icuTimer = setInterval(tickIcu, ICU_TICK_MS);
  } else {
    icuBeds.filter((b) => b.running).forEach((b) => onMessage(clone(icuMessage(b, "ORU^R42^ORU_R01"))));
  }
  return () => {
    icuListeners.delete(onMessage);
    if (icuListeners.size === 0) {
      clearInterval(icuTimer);
      icuTimer = null;
    }
  };
}

/** Sends an alarm (ORU^R40) for one running bed, like a real pump would. */
export function triggerIcuAlarm(alertText = "OCCLUSION DETECTED") {
  const running = icuBeds.filter((b) => b.running);
  if (!running.length) return null;
  const bed = running[Math.floor(Math.random() * running.length)];
  emitIcu(icuMessage(bed, "ORU^R40^ORU_R40", { alertText }));
  return bed.src.bedCode;
}

/** Nurse acknowledged: pump re-sends ORU^R42 which clears the alert text. */
export function clearIcuAlarms() {
  icuBeds.filter((b) => b.running).forEach((b) => emitIcu(icuMessage(b, "ORU^R42^ORU_R01")));
}

/* ------------------------------------------------------------- */
/* Smart Pump wall dashboard (RabbitMQ publisher.js JSON format)  */
/* ------------------------------------------------------------- */
const PUMP_TICK_MS = 2000;
const pumpListeners = new Set();
let pumpTimer = null;
let pumpPatients = [];

const emitPump = (p) => pumpListeners.forEach((fn) => fn(clone(p)));

function tickPump() {
  if (paused) return;
  for (const p of pumpPatients) {
    for (const bar of p.progress_bar) {
      const b = bar.infused_progress_bar;
      const total = b.remaining_volume + b.infused_amount;
      const step = Math.max(bar.dose_rate / 10, 0.2);
      b.remaining_volume = Math.max(+(b.remaining_volume - step).toFixed(2), 0);
      b.infused_amount = +(total - b.remaining_volume).toFixed(2);
      if (b.remaining_volume === 0) {
        // syringe replaced
        b.remaining_volume = +total.toFixed(2);
        b.infused_amount = 0;
      }
      b.progress_percentage = +((b.remaining_volume / total) * 100).toFixed(1);
    }
    const v = p.vital_signs;
    v.hr = jitter(v.hr, 2, 40, 160);
    v.rr = jitter(v.rr, 1, 8, 60);
    v.spo2 = jitter(v.spo2, 1, 50, 100);
    emitPump(p);
  }
}

export function subscribeSmartPumpUpdates(onMessage) {
  pumpListeners.add(onMessage);
  if (!pumpTimer) {
    pumpPatients = clone(smartPumpData.patients);
    pumpTimer = setInterval(tickPump, PUMP_TICK_MS);
  }
  pumpPatients.forEach((p) => onMessage(clone(p)));
  return () => {
    pumpListeners.delete(onMessage);
    if (pumpListeners.size === 0) {
      clearInterval(pumpTimer);
      pumpTimer = null;
    }
  };
}

const PUMP_ALARMS = ["ALARM_OCCLUSION", "ALARM_NEAR_END_OF_INFUSION", "ALARM_UNPLACED_AC_CABLE", "ALARM_AIR_IN_LINE"];

export function triggerSmartPumpAlarm() {
  if (!pumpPatients.length) return null;
  const p = pumpPatients[Math.floor(Math.random() * pumpPatients.length)];
  p.list_alert = [{ alert_text: PUMP_ALARMS[Math.floor(Math.random() * PUMP_ALARMS.length)], time: new Date().toISOString() }];
  p.ews = true;
  emitPump(p);
  return p.bed;
}

export function clearSmartPumpAlarms() {
  pumpPatients.forEach((p) => {
    const src = smartPumpData.patients.find((s) => s.medicalNo === p.medicalNo);
    p.list_alert = [];
    p.ews = src ? src.ews : false;
    emitPump(p);
  });
}

/* ------------- shared demo controls ------------- */
export const isPaused = () => paused;
export function setPaused(value) {
  paused = value;
}
