/* Share, status picture, listen, install */
document.addEventListener("DOMContentLoaded", () => {
    const SITE = "https://todaysbibleversekoinoniakg.vercel.app/";
    const $ = (id) => document.getElementById(id);
    const text = (id) => $(id).textContent.trim();

    /* 1. WhatsApp */
    $("waBtn").addEventListener("click", () => {
        const message = `✝️ இன்றைய நம்பிக்கை தரும் நல்வாக்கு ✝️\n\n${text("tamilVerse")}\n— ${text("tamilReference")}\n\n${text("englishVerse")}\n— ${text("englishReference")}\n\n👉 ${SITE}`;
        window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank");
    });

    /* 2. Picture for WhatsApp / Instagram status (1080 x 1920) */
    function wrap(ctx, value, y, lineHeight) {
        let line = "";
        value.split(/\s+/).forEach((word) => {
            const next = line ? line + " " + word : word;
            if (line && ctx.measureText(next).width > 900) {
                ctx.fillText(line, 540, y);
                y += lineHeight;
                line = word;
            } else line = next;
        });
        ctx.fillText(line, 540, y);
        return y + lineHeight;
    }

    $("imageBtn").addEventListener("click", async () => {
        await document.fonts.load('700 56px "Noto Sans Tamil"', "அ").catch(() => {});
        const canvas = document.createElement("canvas");
        canvas.width = 1080;
        canvas.height = 1920;
        const ctx = canvas.getContext("2d");
        const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
        bg.addColorStop(0, "#3b1d60");
        bg.addColorStop(1, "#0f4c5c");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 1080, 1920);
        ctx.textAlign = "center";

        const write = (value, y, size, color, weight = 600) => {
            ctx.fillStyle = color;
            ctx.font = `${weight} ${size}px "Noto Sans Tamil", sans-serif`;
            return wrap(ctx, value, y, size * 1.55);
        };

        let y = write("✝️ இன்றைய நம்பிக்கை தரும் நல்வாக்கு ✝️", 260, 54, "#ffe08a", 800);
        y = write(text("tamilVerse"), y + 100, 54, "#fff", 700);
        y = write(text("tamilReference"), y + 20, 38, "#ffe08a");
        y = write(text("englishVerse"), y + 80, 42, "#e6fffb", 500);
        write(text("englishReference"), y + 20, 34, "#a7f3ec");
        write(SITE.replace("https://", "").replace("/", ""), 1830, 30, "#fff", 500);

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

    /* 3. Listen in Tamil and then English */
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

    const listen = $("listenBtn");
    if (!("speechSynthesis" in window)) {
        listen.hidden = true;
    } else {
        speechSynthesis.getVoices();   // start loading voices early

        listen.addEventListener("click", () => {
            const bgm = $("bgm");
            const restore = () => { if (bgm) bgm.volume = 0.5; };

            /* second tap = stop */
            if (speechSynthesis.speaking || speechSynthesis.pending) {
                speechSynthesis.cancel();
                restore();
                return;
            }

            const voices = speechSynthesis.getVoices();
            const findVoice = (prefix) =>
                voices.find((v) => v.lang.replace("_", "-") === `${prefix}-IN`) ||
                voices.find((v) => v.lang.startsWith(prefix));

            const makeSpeech = (lang, verseId, referenceId) => {
                const verse = text(verseId).replace(/[.\s]+$/, "");
                const speech = new SpeechSynthesisUtterance(
                    `${verse}. ${spokenReference(text(referenceId), lang)}.`
                );
                speech.lang = `${lang}-IN`;
                const voice = findVoice(lang);
                if (voice) speech.voice = voice;
                speech.rate = 0.85;
                return speech;
            };

            const queue = [];
            if (!voices.length || findVoice("ta")) {
                queue.push(makeSpeech("ta", "tamilVerse", "tamilReference"));
            } else {
                alert("இந்த போனில் தமிழ் குரல் இல்லை. ஆங்கிலத்தில் மட்டும் வாசிக்கப்படும்.");
            }
            queue.push(makeSpeech("en", "englishVerse", "englishReference"));

            if (bgm) bgm.volume = 0.1;
            const last = queue[queue.length - 1];
            last.onend = last.onerror = restore;
            queue.forEach((speech) => speechSynthesis.speak(speech));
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