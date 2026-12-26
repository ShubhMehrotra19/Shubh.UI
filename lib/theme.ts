export type Theme = "light" | "dark" | "system";

export const THEME_KEY = "crescent-theme";

/** The mode to show. Anything other than a stored light or dark follows the system. */
export function resolveMode(stored: string | null, systemDark: boolean): "light" | "dark" {
  if (stored === "light" || stored === "dark") return stored;
  return systemDark ? "dark" : "light";
}

/** Runs before the page is drawn, so it never flashes the wrong mode. */
export const themeScript = `(function(){var s=null;try{s=localStorage.getItem("${THEME_KEY}")}catch(e){}
var d=s==="dark"||(s!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);
document.documentElement.classList.toggle("dark",d)})()`;
