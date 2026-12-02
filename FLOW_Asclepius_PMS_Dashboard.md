# Asclepius PMS Dashboard: Demo Flow

**Live demo:** https://asclepius-pms-dashboard-jacksonciek.netlify.app
**Author:** Jackson Lawrence (Jacksonciek)

## What it is

Asclepius PMS (Patient Monitoring System) Dashboard is a real-time monitoring system for hospital infusion pumps. Smart syringe pumps (B.Braun and Terumo) report their state as HL7 messages. Those messages are translated into JSON, routed through a message broker and pushed live to two dashboards:

- **ICU Monitor**: a nurse-station view of the beds in one room. It shows each bed's infusion, vital signs and clinical risks, plus a detail view for every patient.
- **Smart Pump Display**: a wall-mounted TV view of the ward. Patient cards rotate automatically, and every pump attached to a patient is listed on that patient's card.

The aim is to catch alarms early. When an infusion is about to run out, the line is occluded or there is air in the line, it shows up right away on every screen, so nurses do not need to walk to each bed to check.

### Original architecture
Infusion pump → HL7 v2 messages (ORU^R01 progress, ORU^R40 alarm, ORU^R42 start/stop) → .NET HL7 publisher → RabbitMQ (topic exchange) → Node.js consumer → Server-Sent Events → React dashboards. Everything runs in Docker.

### This demo
This version runs entirely in the browser. A built-in simulator sends the same message types the real pumps produce: infusion progress every second, near-end-of-infusion alarms, infusions that stop and restart, and fluctuating vital signs. Visitors can try every feature without a server, an account or any setup. All patients and physicians are fictional.

## Guided tour (shown every time the page loads)

A step-by-step popup guides first-time visitors. It moves between pages, highlights the relevant part of the screen and triggers real events along the way. Visitors can use **Next / Back**, the arrow keys, or **Skip tour**.

1. **Welcome**: what Asclepius PMS is and how pump data flows into the dashboards.
2. **ICU Monitor, live bed cards**: four beds in VIP I Room. Each card shows patient, physician, drug, dose rate, vital signs (BP, MAP, HR, RR, SpO₂), clinical risk icons (allergy, fall risk, DNR, EWS) and a remaining-volume bar that updates every second.
3. **Bed detail**: the tour opens a bed for you. You see the patient profile, diagnosis, infusion progress and animated vital-sign monitors.
4. **Tasks and alerts**: the right column lists nursing tasks per bed and the latest pump alert. When a syringe falls below 15%, a *NEAR END OF INFUSION* alarm appears automatically.
5. **Try an alarm**: the tour sends an *OCCLUSION DETECTED* alarm. The affected bed card turns red and pulses, and the alert table updates.
6. **Smart Pump wall display**: the tour switches to the second dashboard. Cards are colour-coded per patient (blue = male, pink = female), and a patient with more than two pumps takes a full column.
7. **Auto-rotating pages**: when there are more patients than fit on screen, the display slides to the next page every 8 seconds. The dots let you jump to a page.
8. **Upcoming tasks and patient alerts**: a syringe below 20% becomes a "Replace syringe" task. The tour triggers a pump alarm so it appears in Patient Alerts.
9. **You're all set**: points to the Demo panel, where visitors can explore on their own.

## Exploring freely after the tour

- **Demo panel** (bottom-right):
  - **Open ICU Monitor / Open Smart Pump Display**: switch between the two dashboards.
  - **Trigger alarm**: send a random pump alarm (occlusion, air in line, near end, unplaced AC cable).
  - **Clear alarms**: acknowledge every active alarm.
  - **Pause / Resume stream**: freeze the live data so you can read it.
  - **Restart tour**: replay the guide.
  - **Reset demo**: start everything again from the initial data.
- **Sidebar** (ICU Monitor): navigate between the two dashboards.
- **Click any active bed** on the ICU Monitor to open its detail view. Faded grey cards are empty beds.
- **Watch the life-cycle of an infusion**: the volume runs down, a near-end alarm appears, the infusion stops, the bed shows as empty for a few seconds, and a new syringe starts.
- **"Demo mode" badge** (bottom-left): a reminder that the data is simulated. It also names the original technology stack.

## Key features to highlight

- Real-time updates driven by HL7 device events (progress, alarm, start/stop).
- Alarm states that are visible from across the room: red pulsing cards and alert tables.
- Two purpose-built views: a detailed ICU monitor and a rotating wall display.
- Automatic layout that fits 1–4 pumps per patient into a 2×2 grid.
- Clinical context on every card: vital signs, allergy, fall risk, DNR and early-warning score.

## Tech stack

- **Original:** React (Vite + Tailwind, and Next.js for the wall display), framer-motion, Node.js Server-Sent Events servers, RabbitMQ, a .NET HL7 parser and publisher for B.Braun pumps, and Docker / docker-compose.
- **Demo:** React + Vite static site with an in-browser event simulator, hosted on Netlify.

---
© 2026 Jackson Lawrence. All rights reserved. Licensed for viewing only. No use without written permission.
