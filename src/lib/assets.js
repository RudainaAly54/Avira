const files = import.meta.glob("../assets/{Logo_*,404}.{svg,png,jpg,jpeg,webp}", { eager: true, query: "?url", import: "default" })

export const asset = name =>
    Object.entries(files).find(([path]) => path.split("/").pop().split(".")[0] === name)?.[1]
