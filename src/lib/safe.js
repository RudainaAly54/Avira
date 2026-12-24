export function safeImageUrl(u) {
    if(!u) return null
    if(/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(u)) return u
    try {return new URL(u).protocol === "https:" ? u: null} catch {return null}
}

export function safeRedirect(path) {
    return typeof path === "string" && path.startsWith("/") && !path.startsWith("//") ? path : "/"
}