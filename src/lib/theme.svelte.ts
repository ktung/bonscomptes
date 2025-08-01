import { browser } from "$app/environment";

let theme = $state(getLocalTheme() ?? getSystemTheme() ?? "light");

$effect.root(() => {
  $effect(() => {
    if (browser) {
      localStorage.setItem("theme", theme);

      if (!document.startViewTransition) {
        document.documentElement.setAttribute("data-theme", theme);
        return;
      }

      document.startViewTransition(() => {
        document.documentElement.setAttribute("data-theme", theme);
      });
    }
  });
});

export function getTheme() {
  return theme;
}

export function toggleTheme() {
  theme = theme === "light" ? "dark" : "light";

  if (browser) {
    localStorage.setItem("theme", theme);
  }
}

function getLocalTheme() {
  if (browser) {
    return localStorage.getItem("theme");
  }
}

function getSystemTheme() {
  if (browser) {
    return window.matchMedia("(prefers-color-scheme: dark").matches ? "dark" : "light";
  }
}
