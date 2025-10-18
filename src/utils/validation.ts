const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

export const isValidEmail = (value: string) => emailPattern.test(value.trim().toLowerCase())

export const passwordMeetsRequirements = (value: string) =>
  passwordPattern.test(value.trim())
