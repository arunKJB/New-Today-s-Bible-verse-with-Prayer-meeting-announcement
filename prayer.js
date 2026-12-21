/* Prayer request: opens WhatsApp to the prayer team. Nothing is saved on the website. */
document.addEventListener("DOMContentLoaded", () => {
    const PRAYER_NUMBER = "916379123388";   // 91 + the prayer team's WhatsApp number

    const bar = document.querySelector(".share-bar");
    if (!bar) return;

    const button = document.createElement("button");
    button.type = "button";
    button.id = "prayerBtn";
    button.textContent = "🙏 ஜெப விண்ணப்பம்";
    bar.prepend(button);

    const box = document.createElement("dialog");
    box.id = "prayerBox";
    box.setAttribute("aria-labelledby", "prayerHeading");
    box.innerHTML = `
        <form id="prayerForm">
            <h2 id="prayerHeading">உங்களுக்காக ஜெபிக்கிறோம்</h2>
            <p>உங்கள் விண்ணப்பம் WhatsApp மூலம் எங்கள் ஜெபக் குழுவுக்குச் செல்லும்.அவர்கள் உங்களுக்காகத் தொடர்ந்து இறைவனிடம் மன்றாடுவார்கள்.</p>
            <label>பெயர் (விரும்பினால்)<input id="prayerName" maxlength="40" autocomplete="name"></label>
            <label>ஜெப விண்ணப்பம்<textarea id="prayerText" rows="4" maxlength="500" required></textarea></label>
            <button type="submit">WhatsApp-ல் பகிரவும்</button>
            <button type="button" id="prayerCancel">Close</button>
        </form>`;
    document.body.appendChild(box);

    const field = (id) => document.getElementById(id);

    button.addEventListener("click", () => box.showModal());
    field("prayerCancel").addEventListener("click", () => box.close());

    /* Escape closes only this box, not the verse screen */
    box.addEventListener("keydown", (event) => event.stopPropagation());

    field("prayerForm").addEventListener("submit", (event) => {
        event.preventDefault();
        const request = field("prayerText").value.trim();
        if (!request) { field("prayerText").focus(); return; }
        const name = field("prayerName").value.trim();
        const message = `🙏 ஜெப விண்ணப்பம்\n${name ? "பெயர்: " + name + "\n" : ""}\n${request}`;
        window.open(`https://wa.me/${PRAYER_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
        field("prayerForm").reset();
        box.close();
    });
});
