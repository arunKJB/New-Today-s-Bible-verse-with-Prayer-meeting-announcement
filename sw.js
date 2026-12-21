// /* Fresh from the internet first, saved copy when offline */
// const CACHE = "nalvaakku-v1";
// self.addEventListener("fetch", (event) => {
//     const request = event.request;
//     if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
//     event.respondWith(
//         fetch(request).then((response) => {
//             if (response.ok) {
//                 const copy = response.clone();
//                 caches.open(CACHE).then((cache) => cache.put(request, copy));
//             }
//             return response;
//         }).catch(() => caches.match(request))
//     );
// });

/* Fresh from the internet first, saved copy when offline */
const CACHE = "nalvaakku-v1";
self.addEventListener("fetch", (event) => {
    const request = event.request;
    if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
    event.respondWith(
        fetch(request).then((response) => {
            if (response.status === 200) {
                const copy = response.clone();
                caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
        }).catch(() => caches.match(request))
    );
});