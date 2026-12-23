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

    async function makeImage() {
        const blocks = [
            ["✝️ இன்றைய நம்பிக்கை தரும் நல்வாக்கு ✝️", 700, 44, "#f4d675", 40],
            [text("tamilVerse"), 600, 46, "#ffffff", 16],
            [text("tamilReference"), 700, 36, "#f4d675", 60],
            [text("englishVerse"), 500, 38, "#ffffff", 16],
            [text("englishReference"), 700, 32, "#f4d675", 0]
        ];
        const font = (weight, size) => `${weight} ${size}px "Noto Sans Tamil", sans-serif`;

        await Promise.all(blocks.map(([str, weight, size]) =>
            document.fonts.load(font(weight, size), str || "அ")));

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const width = 1080;

        const laid = blocks.map(([str, weight, size, color, gap]) => {
            ctx.font = font(weight, size);
            return { lines: wrap(ctx, str, 920), weight, size, color, gap };
        });
        const contentHeight = laid.reduce(
            (sum, b) => sum + b.lines.length * b.size * 1.6 + b.gap, 0);

        canvas.width = width;
        canvas.height = Math.max(1080, Math.ceil(contentHeight + 160));

        const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
        bg.addColorStop(0, "#10213f");
        bg.addColorStop(1, "#050b18");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, canvas.height);

        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 4;
        ctx.strokeRect(30, 30, width - 60, canvas.height - 60);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        let y = (canvas.height - contentHeight) / 2;

        laid.forEach((b) => {
            ctx.font = font(b.weight, b.size);
            ctx.fillStyle = b.color;
            b.lines.forEach((line) => {
                ctx.fillText(line, width / 2, y + b.size * 0.8);
                y += b.size * 1.6;
            });
            y += b.gap;
        });

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        if (!blob) throw new Error("Image could not be created");

        const today = new Date().toLocaleDateString("en-CA");
        return new File([blob], `nalvaakku-${today}.png`, { type: "image/png" });
    }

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
            file = await makeImage();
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
        download();
        box.close();
    });

    byId("choiceShare").addEventListener("click", async () => {
        box.close();

        if (!navigator.canShare?.({ files: [file] })) {
            alert("இந்த browser-ல் Share வசதி இல்லை. படம் Download செய்யப்படும்.");
            download();
            return;
        }

        try {
            await navigator.share({ files: [file] });
        } catch (error) {
            if (error.name !== "AbortError") console.error(error);
        }
    });

    byId("choiceCancel").addEventListener("click", () => box.close());

    // Keep taps and keys inside the dialog from affecting the verse screen
    ["click", "keydown", "pointerdown", "touchstart"].forEach((type) =>
        box.addEventListener(type, (event) => event.stopPropagation()));
});
