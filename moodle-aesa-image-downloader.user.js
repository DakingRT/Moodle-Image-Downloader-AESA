// ==UserScript==
// @name         Moodle Image Downloader AESA (FINAL + RESET + FIX DOT)
// @namespace    https://seguridadaerea.gob.es/
// @version      16.0
// @description  Automatically downloads images from Moodle AESA lessons
// @match        https://sede.seguridadaerea.gob.es/formacion/*
// @grant        GM_download
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  // Delay (ms) between automated actions to avoid race conditions
  const DELAY = 1200;

  // Logger with prefix for easier debugging
  const log = (m) => console.log(`📘 [MoodleDL] ${m}`);

  // Pads numbers with leading zeros (001, 002, ...)
  const pad = (n) => String(n).padStart(3, "0");

  // Cleans folder and file names to be filesystem-safe
  function sanitizeName(name) {
    return name
      .replace(/[\\/:*?"<>|]/g, "") // Remove illegal filesystem characters
      .replace(/\s+/g, " ")         // Collapse multiple spaces
      .replace(/\.+$/g, "")         // Remove trailing dots (Windows fix)
      .trim();
  }

  // COURSE LIST PAGE → FULL RESET
  // When returning to the course index, clear all stored progress
  if (location.href.includes("course/view.php")) {
    log("Course list detected → full reset");
    sessionStorage.clear();
  }

  // Get and sanitize the course name (used as root folder)
  const COURSE_NAME = (() => {
    const h1 = document.querySelector("h1");
    return sanitizeName(h1?.innerText || "Curso_AESA");
  })();

  // COURSE PAGE → OPEN FIRST LESSON AUTOMATICALLY
  if (location.href.includes("course/view.php")) {
    const firstLesson = document.querySelector(
      "li.activity.lesson a[href*='mod/lesson/view.php']"
    );

    if (firstLesson) {
      log(`Course detected: ${COURSE_NAME}`);
      log("Opening first lesson");
      setTimeout(() => firstLesson.click(), 800);
    }
    return;
  }

  // RESUME PROMPT → ALWAYS SELECT "NO"
  // Forces the lesson to start from the beginning
  if (document.body.innerText.includes("¿Desea comenzar desde la última página vista?")) {
    const noBtn = document.querySelector('a[href*="startlastseen=no"]');
    if (noBtn) {
      log("Resume prompt detected → selecting NO");
      setTimeout(() => noBtn.click(), 600);
      return;
    }
  }

  // Stop execution if we are not inside a lesson
  if (!location.href.includes("mod/lesson/view.php")) return;

  // LESSON NAME (used as subfolder)
  const lessonName = sanitizeName(
    document.querySelector("h2")?.innerText || "Leccion"
  );

  // Per-lesson image counter stored in sessionStorage
  const COUNTER_KEY = `imgIndex_${lessonName}`;

  // Initialize image counter if not present
  if (!sessionStorage.getItem(COUNTER_KEY)) {
    sessionStorage.setItem(COUNTER_KEY, "1");
    log(`Image counter initialized for: ${lessonName}`);
  }

  // COVER PAGE → "START TRAINING" BUTTON
  const comenzar = [...document.querySelectorAll("button")]
    .find(b => b.innerText.trim().toLowerCase() === "comenzar formación");

  if (comenzar) {
    log("Cover page detected → starting lesson");
    setTimeout(() => comenzar.click(), DELAY);
    return;
  }

  // IMAGE DOWNLOAD LOGIC
  // Downloads one image per page and avoids duplicates
  const img = document.querySelector(".box.contents img[src*='pluginfile.php']");

  if (img && !img.dataset.saved) {
    img.dataset.saved = "1";

    const index = Number(sessionStorage.getItem(COUNTER_KEY));
    const file = `${pad(index)}.jpg`;
    const path = `${COURSE_NAME}/${lessonName}/${file}`;

    log(`Downloading ${path}`);
    GM_download({
      url: img.src,
      name: path,
      saveAs: false
    });

    // Increment image counter
    sessionStorage.setItem(COUNTER_KEY, String(index + 1));
  }

  // FINAL PAGE → REAL "FINISH LESSON" FORM
  const finalizarForm = document.querySelector(
    'form[action*="lesson/continue.php"] input[name="jumpto"][value="-9"]'
  )?.closest("form");

  if (finalizarForm) {
    log("Last page detected → finishing lesson");
    setTimeout(() => finalizarForm.submit(), DELAY);
    return;
  }

  // REAL END SCREEN → GO TO NEXT LESSON
  if (/ha llegado al final de la lección/i.test(document.body.innerText)) {
    const nextLesson = document.querySelector("#next-activity-link");
    if (nextLesson) {
      log("Lesson completed → opening next lesson");
      setTimeout(() => nextLesson.click(), DELAY);
      return;
    }
  }

  // NORMAL PAGE → NEXT PAGE BUTTON
  const siguienteForm = document.querySelector(
    'form[action*="lesson/continue.php"] input[name="jumpto"][value="-1"]'
  )?.closest("form");

  if (siguienteForm && img) {
    log("Next page");
    setTimeout(() => siguienteForm.submit(), DELAY);
    return;
  }

  // Fallback when no known action is available
  log("No valid action detected → script idle");
})();

