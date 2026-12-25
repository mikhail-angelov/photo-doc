export const ru = document.documentElement.lang === "ru";
export const t = (russian: string, english: string) => ru ? russian : english;
