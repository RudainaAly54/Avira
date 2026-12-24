// src/lib/password.js
const SETS = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnpqrstuvwxyz", "23456789", "!@#$%*?"]
const random = n => crypto.getRandomValues(new Uint32Array(1))[0] % n
const pick = s => s[random(s.length)]

export function generatePassword(length = 14) {
  const chars = SETS.map(pick)
  while (chars.length < length) chars.push(pick(SETS.join("")))
  for (let i = chars.length - 1; i > 0; i--) {
    const j = random(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join("")
}

// mirrors the backend Identity rules
export const PASSWORD_PATTERN = "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{10,}"