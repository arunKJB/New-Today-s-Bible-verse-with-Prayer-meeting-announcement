/* Share, status picture, listen, install */
document.addEventListener("DOMContentLoaded", () => {
    const SITE = "https://todaysbibleversekoinoniakg.vercel.app/";
    const LOGO_FILES = ["assests/koinoniaKGlogo.jpg"];   // tried first, then the logo shown on the page

    /* Voice speed: 1 = normal. Make the numbers smaller to go slower. */
    const TAMIL_RATE = 0.62;
    const ENGLISH_RATE = 0.72;
    const PAUSE_MS = 450;          // quiet gap between short parts

    const $ = (id) => document.getElementById(id);
    const text = (id) => $(id).textContent.trim();

    /* 1. WhatsApp */
    $("waBtn").addEventListener("click", () => {
        const message = `✝️ இன்றைய நம்பிக்கை தரும் நல்வாக்கு ✝️\n\n${text("tamilVerse")}\n— ${text("tamilReference")}\n\n${text("englishVerse")}\n— ${text("englishReference")}\n\n👉 ${SITE}`;
        window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank");
    });

    /* 2. Picture for WhatsApp / Instagram status (1080 x 1920)
          Same look as the verse screen: today's picture, logo, two verse cards. */
    const W = 1080, H = 1920;

    function loadImage(src) {
        return new Promise((resolve) => {
            if (!src) return resolve(null);
            const image = new Image();
            image.crossOrigin = "anonymous";
            image.onload = () => resolve(image);
            image.onerror = () => resolve(null);
            image.src = src;
        });
    }

    function todayPictureUrl() {
        const style = $("dailyBackground") && $("dailyBackground").style.backgroundImage;
        const match = style && style.match(/url\(["']?(.*?)["']?\)/);
        if (match) return match[1];
        return typeof dailyVerses !== "undefined" && dailyVerses[new Date().getDate()]
            ? dailyVerses[new Date().getDate()].backgroundImage
            : null;
    }

    function roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    function lines(ctx, value, maxWidth) {
        const out = [];
        let line = "";
        value.split(/\s+/).forEach((word) => {
            const next = line ? line + " " + word : word;
            if (line && ctx.measureText(next).width > maxWidth) {
                out.push(line);
                line = word;
            } else line = next;
        });
        if (line) out.push(line);
        return out;
    }

    const font = (weight, size) => `${weight} ${size}px "Noto Sans Tamil", sans-serif`;

    function makeCards(ctx, scale) {
        const cardW = 960, pad = 46, inner = cardW - pad * 2;
        const defs = [
            { ref: text("tamilReference"), verse: text("tamilVerse"), size: 58 * scale, weight: 800,
              colors: ["rgba(255,249,210,.96)", "rgba(255,211,100,.95)"], border: "#ffb300", pill: "#9d174d", ink: "#4a0d1f" },
            { ref: text("englishReference"), verse: text("englishVerse"), size: 46 * scale, weight: 700,
              colors: ["rgba(232,255,251,.96)", "rgba(143,232,224,.95)"], border: "#00a99d", pill: "#0f5e75", ink: "#06244a" }
        ];
        return defs.map((card) => {
            ctx.font = font(card.weight, card.size);
            const rows = lines(ctx, card.verse, inner);
            const lineH = card.size * 1.55;
            const refSize = 38 * scale;
            return { ...card, rows, lineH, refSize, cardW, pad,
                     height: pad + refSize * 1.9 + 24 + rows.length * lineH + pad * 0.8 };
        });
    }

    async function buildPicture() {
        await document.fonts.load('800 56px "Noto Sans Tamil"', "அ").catch(() => {});
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");
        ctx.textBaseline = "top";

        /* today's picture, filling the whole image */
        const pictureUrl = todayPictureUrl();
        const picture =
            (pictureUrl && await loadImage("/api/img?u=" + encodeURIComponent(pictureUrl))) ||
            await loadImage(pictureUrl);
        if (picture) {
            const k = Math.max(W / picture.width, H / picture.height);
            const w = picture.width * k, h = picture.height * k;
            ctx.drawImage(picture, (W - w) / 2, (H - h) / 2, w, h);
        } else {
            const fallback = ctx.createLinearGradient(0, 0, W, H);
            fallback.addColorStop(0, "#3b1d60");
            fallback.addColorStop(1, "#0f4c5c");
            ctx.fillStyle = fallback;
            ctx.fillRect(0, 0, W, H);
        }

        /* logo, top centre */
        let logo = null;
        const logoPage = document.querySelector(".top-logo");
        for (const src of [...LOGO_FILES, logoPage && logoPage.src]) {
            logo = await loadImage(src);
            if (logo) break;
        }
        if (logo) {
            const size = 170, x = (W - size) / 2, y = 60;
            ctx.save();
            ctx.beginPath();
            ctx.arc(W / 2, y + size / 2, size / 2, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(logo, x, y, size, size);
            ctx.restore();
            ctx.beginPath();
            ctx.arc(W / 2, y + size / 2, size / 2, 0, Math.PI * 2);
            ctx.lineWidth = 6;
            ctx.strokeStyle = "#ffd23c";
            ctx.stroke();
        }

        /* shrink the text until both cards fit */
        const top = 270, bottom = 1730, gap = 40;
        let scale = 1, cards = makeCards(ctx, scale);
        while (scale > 0.45 && cards.reduce((sum, c) => sum + c.height, gap) > bottom - top) {
            scale -= 0.04;
            cards = makeCards(ctx, scale);
        }

        let y = top + (bottom - top - cards.reduce((sum, c) => sum + c.height, gap)) / 2;
        const x = (W - cards[0].cardW) / 2;

        cards.forEach((card) => {
            ctx.save();
            ctx.shadowColor = "rgba(0,0,0,.45)";
            ctx.shadowBlur = 30;
            ctx.shadowOffsetY = 10;
            const fill = ctx.createLinearGradient(x, y, x + card.cardW, y + card.height);
            fill.addColorStop(0, card.colors[0]);
            fill.addColorStop(1, card.colors[1]);
            ctx.fillStyle = fill;
            roundRect(ctx, x, y, card.cardW, card.height, 44);
            ctx.fill();
            ctx.restore();
            ctx.lineWidth = 6;
            ctx.strokeStyle = card.border;
            roundRect(ctx, x, y, card.cardW, card.height, 44);
            ctx.stroke();

            /* reference label */
            ctx.textAlign = "center";
            ctx.font = font(800, card.refSize);
            const pillW = Math.min(card.cardW - 80, ctx.measureText(card.ref).width + 70);
            const pillH = card.refSize * 1.7;
            const pillY = y + card.pad * 0.7;
            ctx.fillStyle = card.pill;
            roundRect(ctx, W / 2 - pillW / 2, pillY, pillW, pillH, pillH / 2);
            ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.fillText(card.ref, W / 2, pillY + card.refSize * 0.3);

            /* verse */
            ctx.fillStyle = card.ink;
            ctx.font = font(card.weight, card.size);
            let textY = pillY + pillH + 24;
            card.rows.forEach((row) => {
                ctx.fillText(row, W / 2, textY);
                textY += card.lineH;
            });
            y += card.height + gap;
        });

        /* address at the bottom */
        ctx.font = font(700, 30);
        const label = "✝️ " + SITE.replace("https://", "").replace(/\/$/, "") + " ✝️";
        const labelW = ctx.measureText(label).width + 60;
        ctx.fillStyle = "rgba(0,0,0,.6)";
        roundRect(ctx, (W - labelW) / 2, 1790, labelW, 64, 32);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.fillText(label, W / 2, 1806);
        return canvas;
    }

    $("imageBtn").addEventListener("click", async () => {
        const canvas = await buildPicture();
        canvas.toBlob(async (blob) => {
            const file = new File([blob], "nalvaakku.png", { type: "image/png" });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                try { await navigator.share({ files: [file], text: SITE }); return; }
                catch (error) { if (error.name === "AbortError") return; }
            }
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = file.name;
            link.click();
        });
    });

    /* 3. Listen in Tamil and then English, slowly */
    const ORDINALS = {
        ta: { 1: "முதலாம்", 2: "இரண்டாம்", 3: "மூன்றாம்" },
        en: { 1: "First", 2: "Second", 3: "Third" }
    };

    /* "Romans 15:13" -> "Romans Chapter 15 verse 13" (so it is not read as a time) */
    function spokenReference(reference, lang) {
        const match = reference.match(/^(.*?)\s*(\d+)\s*[:.：]\s*(\d+)(?:\s*[-–—]\s*(\d+))?/);
        if (!match) return reference.replace(/[:：]/g, " ");

        const [, name, chapter, from, to] = match;
        const book = name
            .replace(/^[\s(\-–—]+/, "")
            .replace(/^([123])\s+/, (_, n) => ORDINALS[lang][n] + " ");

        if (lang === "ta") {
            const verse = to ? `${from} முதல் ${to} வரை` : from;
            return `${book} அதிகாரம் ${chapter} இறைவார்த்தை ${verse}`;
        }
        return to
            ? `${book} Chapter ${chapter} verses ${from} to ${to}`
            : `${book} Chapter ${chapter} verse ${from}`;
    }

    /* Short parts are read one by one with a small pause, which sounds calmer
       and stops the phone from cutting a long verse in the middle. */
    function parts(value) {
        const out = [];
        value.split(/(?<=[.!?;।])\s+/).forEach((sentence) => {
            if (sentence.length <= 90) { out.push(sentence); return; }
            let piece = "";
            sentence.split(/(?<=,)\s+/).forEach((bit) => {
                if (piece && (piece + " " + bit).length > 90) { out.push(piece); piece = bit; }
                else piece = piece ? piece + " " + bit : bit;
            });
            if (piece) out.push(piece);
        });
        return out.filter((part) => part.trim());
    }

    /* Choose the best voice: natural / Google / online voices sound the smoothest */
    function bestVoice(prefix) {
        const all = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(prefix));
        const score = (v) =>
            (v.lang.replace("_", "-").toLowerCase() === `${prefix}-in` ? 4 : 0) +
            (/natural|neural|online/i.test(v.name) ? 6 : 0) +
            (/google/i.test(v.name) ? 4 : 0) +
            (v.localService ? 0 : 2);
        return all.sort((a, b) => score(b) - score(a))[0];
    }

    const listen = $("listenBtn");
    if (!("speechSynthesis" in window)) {
        listen.hidden = true;
    } else {
        speechSynthesis.getVoices();   // start loading voices early
        let session = 0;               // changes every time reading starts or stops
        let reading = false;

        listen.addEventListener("click", () => {
            const bgm = $("bgm");
            const restore = () => { if (bgm) bgm.volume = 0.5; };

            /* second tap = stop */
            if (reading || speechSynthesis.speaking || speechSynthesis.pending) {
                session++;
                reading = false;
                speechSynthesis.cancel();
                restore();
                return;
            }

            const haveVoices = speechSynthesis.getVoices().length > 0;
            const tamilVoice = bestVoice("ta");

            const queue = [];
            const add = (lang, value, rate, last) => {
                const voice = bestVoice(lang);
                parts(value).forEach((part, index, all) => {
                    const speech = new SpeechSynthesisUtterance(part);
                    speech.lang = `${lang}-IN`;
                    if (voice) speech.voice = voice;
                    speech.rate = rate;
                    speech.pitch = 1;
                    speech.volume = 1;
                    queue.push(speech);
                    /* small pause after each part */
                    if (!(last && index === all.length - 1)) speech._pause = PAUSE_MS;
                });
            };

            if (!haveVoices || tamilVoice) {
                add("ta", `${text("tamilVerse")}. ${spokenReference(text("tamilReference"), "ta")}.`, TAMIL_RATE, false);
            } else {
                alert("இந்த போனில் தமிழ் குரல் இல்லை. ஆங்கிலத்தில் மட்டும் வாசிக்கப்படும்.");
            }
            add("en", `${text("englishVerse")}. ${spokenReference(text("englishReference"), "en")}.`, ENGLISH_RATE, true);

            if (bgm) bgm.volume = 0.1;

            /* speak one by one, waiting between parts */
            let position = 0;
            const mine = ++session;
            reading = true;
            const next = () => {
                if (mine !== session) return;
                if (position >= queue.length) { reading = false; restore(); return; }
                const speech = queue[position++];
                speech.onend = () => setTimeout(next, speech._pause || 0);
                speech.onerror = (event) => {
                    if (event.error === "canceled" || event.error === "interrupted") return;
                    next();
                };
                speechSynthesis.speak(speech);
            };
            next();
        });
    }

    /* 4. Add to home screen */
    let installEvent = null;
    const install = $("installBtn");
    window.addEventListener("beforeinstallprompt", (event) => {
        event.preventDefault();
        installEvent = event;
        install.hidden = false;
    });
    install.addEventListener("click", async () => {
        if (!installEvent) return;
        await installEvent.prompt();
        install.hidden = true;
    });

    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
});
