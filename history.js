/* =====================================================
   HISTORY MENU - PAST DAYS OF THIS MONTH
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const toggle = document.getElementById("historyToggle");
    const panel = document.getElementById("historyPanel");
    const closeBtn = document.getElementById("historyClose");
    const dates = document.getElementById("historyDates");
    const content = document.getElementById("historyContent");

    if (!toggle || !panel || !closeBtn || !dates || !content) return;

    /* Verse card in the same style as the main screen */
    function createCard(language, reference, verse) {
        const card = document.createElement("section");
        card.className = `verse-card ${language}-card`;

        const ref = document.createElement("div");
        ref.className = "verse-reference";
        ref.textContent = reference || "";

        const text = document.createElement("div");
        text.className = `verse-text ${language}-text`;
        text.textContent = verse || "";

        card.append(ref, text);
        return card;
    }

    function showDay(day, button) {
        const data = dailyVerses[day];

        dates.querySelectorAll(".history-date").forEach((item) => {
            item.classList.toggle("selected", item === button);
            item.setAttribute("aria-pressed", item === button);
        });

        content.replaceChildren(
            createCard("tamil", data.tamilReference, data.tamilVerse),
            createCard("english", data.englishReference, data.englishVerse)
        );
        /* show this day's picture behind the verses */
        panel.style.setProperty(
            "--day-bg",
            data.backgroundImage ? `url("${data.backgroundImage}")` : "none"
        );

        content.scrollTop = 0;
    }

    /* Date strip: yesterday comes first */
    function buildDates() {
        const now = new Date();
        let first = null;

        dates.replaceChildren();
        panel.style.removeProperty("--day-bg");
        content.replaceChildren();

        for (let day = now.getDate() - 1; day >= 1; day--) {
            if (!dailyVerses[day]) continue;

            const date = new Date(now.getFullYear(), now.getMonth(), day);

            const button = document.createElement("button");
            button.type = "button";
            button.className = "history-date";

            const picture = dailyVerses[day].backgroundImage;
            if (picture) {
                button.style.setProperty("--thumb", `url("${picture}")`);
            }

            const number = document.createElement("strong");
            number.textContent = day;

            button.append(
                date.toLocaleDateString("ta-IN", { weekday: "short" }),
                number,
                date.toLocaleDateString("ta-IN", { month: "short" })
            );

            button.addEventListener("click", () => showDay(day, button));
            dates.appendChild(button);

            if (!first) first = { day, button };
        }

        if (first) {
            showDay(first.day, first.button);
            dates.scrollLeft = 0;
        } else {
            const message = document.createElement("p");
            message.className = "history-empty";
            message.textContent =
                "இந்த மாதத்தின் கடந்த நாட்கள் இன்னும் இல்லை. நாளை மீண்டும் பாருங்கள்.";
            content.appendChild(message);
        }
    }

    function setOpen(open) {
        if (open) buildDates();
        panel.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", open);
    }

    toggle.addEventListener("click", () => setOpen(true));
    closeBtn.addEventListener("click", () => setOpen(false));

    /* Mouse wheel scrolls the dates sideways on laptop / PC */
    dates.addEventListener("wheel", (event) => {
        event.preventDefault();
        dates.scrollLeft += event.deltaY || event.deltaX;
    }, { passive: false });

    /* Escape closes the menu first */
    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && panel.classList.contains("open")) {
            event.stopPropagation();
            setOpen(false);
        }
    }, true);

    /* Keep the flying icons inside the phone frame */
    const observer = new MutationObserver((changes) => {
        const ratio = document.body.clientWidth / window.innerWidth;

        changes.forEach((change) => change.addedNodes.forEach((icon) => {
            ["--start-x", "--end-x"].forEach((name) => {
                const value = parseFloat(icon.style.getPropertyValue(name));
                if (!Number.isNaN(value)) {
                    icon.style.setProperty(name, `${value * ratio}px`);
                }
            });
        }));
    });

    ["bottom-flash-container", "amen-flash-container"].forEach((id) => {
        const box = document.getElementById(id);
        if (box) observer.observe(box, { childList: true });
    });
});