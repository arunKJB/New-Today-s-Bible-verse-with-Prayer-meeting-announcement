/* =====================================================
   CHRISTMAS DECORATION - 21 TO 25 DECEMBER
   Bottom greeting: ONLY on 25 December.
   Works only in December of CHRISTMAS_YEAR.
   After 25 Dec (and in January) nothing is added.
===================================================== */

(function () {

    const CHRISTMAS_YEAR = 2026;   // set to null if you want it every December
    const START_DAY = 21;
    const END_DAY = 25;

    function isChristmasTime() {
        const now = new Date();

        const yearOk = CHRISTMAS_YEAR === null || now.getFullYear() === CHRISTMAS_YEAR;
        const monthOk = now.getMonth() === 11;          // 11 = December
        const dayOk = now.getDate() >= START_DAY && now.getDate() <= END_DAY;

        return yearOk && monthOk && dayOk;
    }

    /* bottom greeting only on the 25th */
    function isChristmasDay() {
        return isChristmasTime() && new Date().getDate() === 25;
    }

    /* For testing only: open the page with  ?xmas=1  to preview on any day */
    const forced = new URLSearchParams(location.search).get("xmas") === "1";

    if (!isChristmasTime() && !forced) return;

    document.addEventListener("DOMContentLoaded", () => {

        const layer = document.createElement("div");
        layer.id = "xmasLayer";
        layer.setAttribute("aria-hidden", "true");

        /* glow */
        const glow = document.createElement("div");
        glow.className = "xmas-frame-glow";
        layer.appendChild(glow);

        /* string lights */
        const lights = document.createElement("div");
        lights.className = "xmas-lights";
        const bulbCount = Math.max(10, Math.floor(document.body.clientWidth / 30));
        for (let i = 0; i < bulbCount; i++) {
            const bulb = document.createElement("span");
            bulb.className = "xmas-bulb";
            lights.appendChild(bulb);
        }
        layer.appendChild(lights);

        /* snow */
        const flakes = ["❄", "❅", "❆"];
        for (let i = 0; i < 38; i++) {
            const flake = document.createElement("span");
            flake.className = "xmas-flake";
            flake.textContent = flakes[i % flakes.length];
            flake.style.setProperty("--x", `${Math.random() * 100}%`);
            flake.style.setProperty("--s", `${10 + Math.random() * 14}px`);
            flake.style.setProperty("--d", `${7 + Math.random() * 8}s`);
            flake.style.setProperty("--delay", `${-Math.random() * 12}s`);
            layer.appendChild(flake);
        }

        /* corner decorations */
        const left = document.createElement("div");
        left.className = "xmas-corner left";
        left.textContent = "🎄";

        const right = document.createElement("div");
        right.className = "xmas-corner right";
        right.textContent = "🎅";

        layer.append(left, right);

        /* greeting - 25 December only (also shown with ?xmas=1) */
        if (isChristmasDay() || forced) {
            const greeting = document.createElement("div");
            greeting.className = "xmas-greeting";
            greeting.textContent = "🎄 இனிய கிறிஸ்துமஸ் நல்வாழ்த்துக்கள் 🎄";
            layer.appendChild(greeting);
        }

        document.body.appendChild(layer);
    });

})();
