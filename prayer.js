
/* Prayer request: Opens WhatsApp to the prayer team.
   Nothing is saved on the website. */

document.addEventListener("DOMContentLoaded", () => {
    const PRAYER_NUMBER = "916379123388";

    const bar = document.querySelector(".share-bar");
    if (!bar) return;

    // Prayer button
    const button = document.createElement("button");
    button.type = "button";
    button.id = "prayerBtn";
    button.textContent = "🙏 ஜெப விண்ணப்பம்";
    bar.prepend(button);

    // Prayer dialog
    const box = document.createElement("dialog");
    box.id = "prayerBox";
    box.setAttribute("aria-labelledby", "prayerHeading");

    box.innerHTML = `
        <form id="prayerForm">
            <h2 id="prayerHeading">உங்களுக்காக ஜெபிக்கிறோம்</h2>

            <p>
                உங்கள் ஜெப விண்ணப்பங்கள் WhatsApp மூலம் எங்கள்
                நெகேமியா பரிந்துரை ஜெபக் குழுவிற்கு அனுப்பப்படும்.
                அவர்கள் தொடர்ந்து இறைவனிடம் மன்றாடுவார்கள்.
            </p>

            <label>
                பெயர் (விரும்பினால்)
                <input
                    id="prayerName"
                    type="text"
                    maxlength="40"
                    autocomplete="name"
                >
            </label>

            <label>
                இடம்
                <input
                    id="prayerPlace"
                    type="text"
                    maxlength="40"
                >
            </label>

            <label>
                ஜெப விண்ணப்பம்
                <textarea
                    id="prayerText"
                    rows="4"
                    maxlength="500"
                    required
                ></textarea>
            </label>

            <button type="submit">WhatsApp-ல் பகிரவும்</button>
            <button type="button" id="prayerCancel">Close</button>
        </form>
    `;

    document.body.appendChild(box);

    const field = (id) => document.getElementById(id);

    // Open dialog
    button.addEventListener("click", () => {
        box.showModal();
    });

    // Close dialog
    field("prayerCancel").addEventListener("click", () => {
        box.close();
    });

    // Prevent Escape key from affecting the verse screen
    box.addEventListener("keydown", (event) => {
        event.stopPropagation();
    });

    // Submit prayer request to WhatsApp
    field("prayerForm").addEventListener("submit", (event) => {
        event.preventDefault();

        const request = field("prayerText").value.trim();
        const name = field("prayerName").value.trim();
        const place = field("prayerPlace").value.trim();

        if (!place) {
            field("prayerPlace").focus();
            return;
        }

        if (!request) {
            field("prayerText").focus();
            return;
        }

        const message =
            `🙏 ஜெப விண்ணப்பம்\n\n` +
            (name ? `பெயர்: ${name}\n` : "") +
            `இடம்: ${place}\n\n` +
            `ஜெப விண்ணப்பம்:\n${request}`;

        const whatsappURL =
            `https://wa.me/${PRAYER_NUMBER}?text=${encodeURIComponent(message)}`;

        window.open(whatsappURL, "_blank");

        field("prayerForm").reset();
        box.close();
    });
});

                        // Prayer ANNOUNCEMENTS \\

/* Shows the next upcoming programme found in verses.js */
(function () {
    function showPrayerCard() {
        const card = document.querySelector(".prayer-card");
        if (!card) return;

        const now = new Date();

        // Look through all days, so the card can show before the event date
        const event = Object.values(dailyVerses)
            .map((day) => day.prayerData)
            .find((data) => data && now >= new Date(data.startsAt) && now <= new Date(data.endsAt));

        if (!event) {
            card.style.display = "none";
            return;
        }

        Object.entries(event).forEach(([id, text]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = text;
        });

        // Change the date wording on the 25th and 26th (India time)
        const today = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
        const label = { "2026-12-25": "நாளை", "2026-12-26": "இன்று" }[today];
        if (label) {
            document.getElementById("prayerDate").textContent = `📅 ${label} (26-12-2026)`;
        }

        card.style.display = "block";
        card.style.visibility = "visible";
        card.style.opacity = "1";
    }

    showPrayerCard();
})();
