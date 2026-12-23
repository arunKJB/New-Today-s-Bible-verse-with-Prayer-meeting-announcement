// Fetches a Pinterest image and serves it from your own site
module.exports = async (req, res) => {
    try {
        const url = new URL(req.query.url);
        if (url.protocol !== "https:" || url.hostname !== "i.pinimg.com") {
            return res.status(400).send("Only i.pinimg.com images are allowed");
        }

        const response = await fetch(url);
        const type = response.headers.get("content-type") || "";
        if (!response.ok || !type.startsWith("image/")) {
            return res.status(502).send("Image not available");
        }

        res.setHeader("Content-Type", type);
        res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
        res.send(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
        res.status(400).send("Invalid image address");
    }
};
