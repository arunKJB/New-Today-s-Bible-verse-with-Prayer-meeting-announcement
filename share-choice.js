/* Download / Share chooser for the #imageBtn button.
   Shows two options first; nothing happens until one is chosen. */

document.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = `
        #choiceBox {
            position: fixed; inset: 0; margin: auto !important; height: fit-content;
            width: min(90vw, 340px); border: 1px solid #d4af37; border-radius: 16px;
            padding: 20px; background: #10213f; color: #fff; text-align: center;
            font-family: "Noto Sans Tamil", sans-serif;
        }
        #choiceBox::backdrop { background: rgba(0, 0, 0, .65); }
        #choiceBox h2 { font-size: 1.1rem; margin: 0 0 16px; }
        #choiceBox .row-btns { display: flex; gap: 10px; }
        #choiceBox button {
            flex: 1; padding: 12px; border-radius: 10px; border: 1px solid #d4af37;
            background: #d4af37; color: #10213f; font-weight: 700; cursor: pointer;
        }
        #choiceBox button:disabled { opacity: .5; cursor: wait; }
        #choiceBox #choiceCancel {
            width: 100%; margin-top: 10px; background: transparent; color: #fff;
        }
    `;
    document.head.appendChild(style);

    const box = document.createElement("dialog");
    box.id = "choiceBox";
    box.setAttribute("aria-labelledby", "choiceHeading");
    box.innerHTML = `
        <h2 id="choiceHeading">என்ன செய்ய வேண்டும்?</h2>
        <p id="choiceNote"></p>
        <div class="row-btns">
            <button type="button" id="choiceDownload">⬇️ Download</button>
            <button type="button" id="choiceShare">📤 Share</button>
        </div>
        <button type="button" id="choiceCancel">Close</button>
    `;
    document.body.appendChild(box);

    const byId = (id) => document.getElementById(id);
    const text = (id) => (byId(id)?.innerText || "").trim();
    let file = null;

    /* ---------- Build the verse image ---------- */

    function wrap(ctx, str, maxWidth) {
        const lines = [];
        str.split("\n").forEach((paragraph) => {
            let line = "";
            paragraph.split(/\s+/).forEach((word) => {
                const next = line ? `${line} ${word}` : word;
                if (line && ctx.measureText(next).width > maxWidth) {
                    lines.push(line);
                    line = word;
                } else {
                    line = next;
                }
            });
            lines.push(line);
        });
        return lines;
    }

    const SITE_URL = "https://todaysbibleversekoinoniakg.vercel.app/";
    const copyLink = () => navigator.clipboard?.writeText(SITE_URL).catch(() => {});

    const LOGO = "assests/koinoniaKGlogo.jpg";

    const pictures = new Map();

    function loadImage(src) {
        if (pictures.has(src)) return pictures.get(src);
        const promise = new Promise((resolve) => {
            if (!src) return resolve(null);
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.onerror = () => {
                pictures.delete(src); // try again next time
                console.warn("Image could not be loaded:", src);
                resolve(null);
            };
            // Pinterest images are loaded through our own site (api/image.js)
            img.src = src.startsWith("https://i.pinimg.com/")
                ? `/api/image?url=${encodeURIComponent(src)}`
                : src;
        });
        pictures.set(src, promise);
        return promise;
    }

    // Reads whichever picture is showing behind today's verse
    function dailyBackgroundURL() {
        const holder = byId("dailyBackground");
        const places = [
            [holder], [holder, "::before"], [holder, "::after"],
            [byId("verse-screen")], [byId("background")], [document.body]
        ];
        for (const [el, pseudo] of places) {
            if (!el) continue;
            if (el === holder && !pseudo) {
                const child = holder.querySelector("img");
                if (child) return child.currentSrc || child.src;
            }
            const match = getComputedStyle(el, pseudo || null)
                .backgroundImage.match(/url\(["']?(.*?)["']?\)/);
            if (match) return match[1];
        }
        return "";
    }

    async function makeImage() {
        const W = 1080, H = 1920;
        const font = (weight, size) => `${weight} ${size}px "Noto Sans Tamil", sans-serif`;
        const tamil = text("tamilVerse"), english = text("englishVerse");
        const tamilRef = text("tamilReference"), englishRef = text("englishReference");
        const site = "✝️ todaysbibleversekoinoniakg.vercel.app ✝️";

        await Promise.all([
            document.fonts.load(font(700, 58), tamil + tamilRef || "அ"),
            document.fonts.load(font(700, 48), english + englishRef || "A")
        ]);
        const [background, logo] = await Promise.all(
            [loadImage(dailyBackgroundURL()), loadImage(LOGO)]);

        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        /* Background */
        if (background) {
            const s = Math.max(W / background.width, H / background.height);
            const w = background.width * s, h = background.height * s;
            ctx.drawImage(background, (W - w) / 2, (H - h) / 2, w, h);
        } else {
            ctx.fillStyle = "#10213f";
            ctx.fillRect(0, 0, W, H);
        }
        if (!background) readyKey = ""; // rebuild on the next tap
        byId("choiceNote").textContent =
            background ? "" : "பின்னணிப் படம் கிடைக்கவில்லை (background not loaded)";

        /* Logo with gold ring */
        if (logo) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(540, 145, 84, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(logo, 456, 61, 168, 168);
            ctx.restore();
            ctx.beginPath();
            ctx.arc(540, 145, 84, 0, Math.PI * 2);
            ctx.strokeStyle = "#f2c94c";
            ctx.lineWidth = 6;
            ctx.stroke();
        }

        function rounded(x, y, w, h, r) {
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.arcTo(x + w, y, x + w, y + h, r);
            ctx.arcTo(x + w, y + h, x, y + h, r);
            ctx.arcTo(x, y + h, x, y, r);
            ctx.arcTo(x, y, x + w, y, r);
            ctx.closePath();
        }

        /* Measure both cards; shrink the text if a verse is very long */
        const cards = [
            { verse: tamil, ref: tamilRef, size: 58, gap: 91, pill: 63, first: 141, end: 124,
              from: "#fbf0c4", to: "#f3c95f", border: "#f5b51b", badge: "#9c174d", ink: "#4a0d22" },
            { verse: english, ref: englishRef, size: 48, gap: 72, pill: 61, first: 135, end: 111,
              from: "#e0f7f3", to: "#8bddd5", border: "#14a89d", badge: "#115e74", ink: "#0b2447" }
        ];
        let scale = 1.02, total;
        do {
            scale -= 0.02;
            cards.forEach((c) => {
                ctx.font = font(700, c.size * scale);
                c.lines = wrap(ctx, c.verse, 880);
                c.height = c.first + (c.lines.length - 1) * c.gap * scale + c.end;
            });
            total = cards[0].height + 43 + cards[1].height;
        } while (total > 1440 && scale > 0.4);

        /* Draw the cards */
        let y = Math.min(515, 1740 - total);
        cards.forEach((c) => {
            const fill = ctx.createLinearGradient(60, y, 1020, y + c.height);
            fill.addColorStop(0, c.from);
            fill.addColorStop(1, c.to);
            ctx.save();
            ctx.shadowColor = "rgba(0, 0, 0, .45)";
            ctx.shadowBlur = 24;
            ctx.shadowOffsetY = 10;
            rounded(60, y, 960, c.height, 44);
            ctx.fillStyle = fill;
            ctx.fill();
            ctx.restore();
            ctx.strokeStyle = c.border;
            ctx.lineWidth = 6;
            ctx.stroke();

            ctx.font = font(700, 38);
            const pillWidth = ctx.measureText(c.ref).width + 70;
            rounded(540 - pillWidth / 2, y + c.pill - 32, pillWidth, 64, 32);
            ctx.fillStyle = c.badge;
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.fillText(c.ref, 540, y + c.pill);

            ctx.font = font(700, c.size * scale);
            ctx.fillStyle = c.ink;
            c.lines.forEach((line, i) =>
                ctx.fillText(line, 540, y + c.first + i * c.gap * scale));
            y += c.height + 43;
        });

        /* Website address */
        ctx.font = font(700, 32);
        const siteWidth = ctx.measureText(site).width + 50;
        rounded(540 - siteWidth / 2, 1785, siteWidth, 64, 32);
        ctx.fillStyle = "rgba(0, 0, 0, .65)";
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillText(site, 540, 1817);

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
        if (!blob) throw new Error("Image could not be created");

        const today = new Date().toLocaleDateString("en-CA");
        return new File([blob], `nalvaakku-${today}.jpg`, { type: "image/jpeg" });
    }

    /* ---------- Prepare the image before it is asked for ---------- */

    let readyKey = "";
    let ready = null;
    let timer = null;

    function prepare() {
        const key = [text("tamilVerse"), text("englishVerse"), dailyBackgroundURL()].join("|");
        if (key !== readyKey) {
            readyKey = key;
            ready = makeImage().catch((error) => {
                readyKey = "";
                throw error;
            });
        }
        return ready;
    }

    function prepareSoon() {
        if (timer) return;
        timer = setTimeout(() => {
            timer = null;
            if (text("tamilVerse")) prepare().catch(console.error);
        }, 200);
    }

    const verseScreen = byId("verse-screen");
    if (verseScreen) {
        new MutationObserver(prepareSoon).observe(verseScreen,
            { subtree: true, childList: true, characterData: true, attributes: true });
    }
    prepareSoon();

    /* ---------- Open the chooser instead of the old action ---------- */

    // Capture phase runs before the click handler in share.js
    document.addEventListener("click", async (event) => {
        if (!event.target.closest("#imageBtn")) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        file = null;
        byId("choiceDownload").disabled = true;
        byId("choiceShare").disabled = true;
        box.showModal();

        // Prepare the image now, so Share opens instantly on tap
        try {
            file = await prepare();
            byId("choiceDownload").disabled = false;
            byId("choiceShare").disabled = false;
        } catch (error) {
            console.error(error);
            box.close();
            alert("படத்தை உருவாக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.");
        }
    }, true);

    /* ---------- The two options ---------- */

    function download() {
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    byId("choiceDownload").addEventListener("click", () => {
        copyLink(); // ready to paste as the caption
        download();
        box.close();
    });

    byId("choiceShare").addEventListener("click", async () => {
        box.close();
        copyLink(); // backup in case the app drops the caption

        if (!navigator.canShare?.({ files: [file] })) {
            alert("இந்த browser-ல் Share வசதி இல்லை. படம் Download செய்யப்படும்.");
            download();
            return;
        }

        try {
            await navigator.share({ files: [file], text: SITE_URL });
        } catch (error) {
            if (error.name !== "AbortError") console.error(error);
        }
    });

    byId("choiceCancel").addEventListener("click", () => box.close());

    // Keep taps and keys inside the dialog from affecting the verse screen
    ["click", "keydown", "pointerdown", "touchstart"].forEach((type) =>
        box.addEventListener(type, (event) => event.stopPropagation()));
});
