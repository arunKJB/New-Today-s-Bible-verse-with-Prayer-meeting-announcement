/* Fetches a Pinterest picture so the status image can use it.
   Only i.pinimg.com is allowed. */
module.exports = async (req, res) => {
    try {
        const target = new URL(String(req.query.u || ""));
        if (target.protocol !== "https:" || target.hostname !== "i.pinimg.com") {
            res.status(400).send("Not allowed");
            return;
        }
        const upstream = await fetch(target.href, {
            headers: { "User-Agent": "Mozilla/5.0", "Referer": "https://www.pinterest.com/" }
        });
        if (!upstream.ok) {
            res.status(502).send("Picture not found");
            return;
        }
        const type = upstream.headers.get("content-type") || "image/jpeg";
        if (!type.startsWith("image/")) {
            res.status(400).send("Not a picture");
            return;
        }
        res.setHeader("Content-Type", type);
        res.setHeader("Cache-Control", "public, s-maxage=2592000, max-age=86400");
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.status(200).send(Buffer.from(await upstream.arrayBuffer()));
    } catch (error) {
        res.status(400).send("Bad request");
    }
};
