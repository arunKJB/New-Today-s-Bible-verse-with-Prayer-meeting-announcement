/* =====================================================
   NEW YEAR DECORATION - ONLY 31 DEC AND 1 JAN
   Works only on 31 Dec 2026 and 1 Jan 2027.
   From 2 Jan onwards nothing is added.
===================================================== */

(function () {

    const NEWYEAR_EVE_YEAR = 2026;   // year in which 31 Dec falls
                                     // set to null to repeat every year

    function isNewYearTime() {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();   // 0 = Jan, 11 = Dec
        const day = now.getDate();

        const eveOk =
            month === 11 && day === 31 &&
            (NEWYEAR_EVE_YEAR === null || year === NEWYEAR_EVE_YEAR);

        const newYearDayOk =
            month === 0 && day === 1 &&
            (NEWYEAR_EVE_YEAR === null || year === NEWYEAR_EVE_YEAR + 1);

        return eveOk || newYearDayOk;
    }

    /* For testing only: open the page with  ?newyear=1  to preview on any day */
    const forced = new URLSearchParams(location.search).get("newyear") === "1";

    if (!isNewYearTime() && !forced) return;

    /* Dec 31 shows the coming year, Jan 1 shows the current year */
    const now = new Date();
    const newYear = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();

    document.addEventListener("DOMContentLoaded", () => {

        const layer = document.createElement("div");
        layer.id = "nyLayer";
        layer.setAttribute("aria-hidden", "true");

        /* glow */
        const glow = document.createElement("div");
        glow.className = "ny-frame-glow";
        layer.appendChild(glow);

        /* party flags */
        const flags = document.createElement("div");
        flags.className = "ny-flags";
        const flagCount = Math.max(10, Math.floor(document.body.clientWidth / 28));
        for (let i = 0; i < flagCount; i++) {
            const flag = document.createElement("span");
            flag.className = "ny-flag";
            flags.appendChild(flag);
        }
        layer.appendChild(flags);

        /* sparkling stars */
        for (let i = 0; i < 16; i++) {
            const star = document.createElement("span");
            star.className = "ny-star";
            star.textContent = i % 2 ? "✦" : "✧";
            star.style.setProperty("--x", `${Math.random() * 94}%`);
            star.style.setProperty("--y", `${8 + Math.random() * 80}%`);
            star.style.setProperty("--s", `${10 + Math.random() * 14}px`);
            star.style.setProperty("--delay", `${-Math.random() * 3}s`);
            layer.appendChild(star);
        }

        /* confetti */
        const colors = ["#f43f5e", "#ffd23c", "#22d3ee", "#a3e635", "#c084fc", "#fb923c"];
        for (let i = 0; i < 40; i++) {
            const piece = document.createElement("span");
            piece.className = "ny-confetti";
            piece.style.setProperty("--x", `${Math.random() * 100}%`);
            piece.style.setProperty("--w", `${5 + Math.random() * 5}px`);
            piece.style.setProperty("--c", colors[i % colors.length]);
            piece.style.setProperty("--d", `${5 + Math.random() * 6}s`);
            piece.style.setProperty("--delay", `${-Math.random() * 10}s`);
            layer.appendChild(piece);
        }

        /* corner decorations */
        const left = document.createElement("div");
        left.className = "ny-corner left";
        left.textContent = "🎉";

        const right = document.createElement("div");
        right.className = "ny-corner right";
        right.textContent = "🥳";

        /* greeting */
        const greeting = document.createElement("div");
        greeting.className = "ny-greeting";
        greeting.textContent = `🎊 இனிய ${newYear} புத்தாண்டு நல்வாழ்த்துக்கள் 🎊`;

        layer.append(left, right, greeting);
        document.body.appendChild(layer);
    });

})();