import { browser } from "$app/environment";

class ThemeManager {
  private theme: string;

  constructor() {
    this.theme = $state(this.getInitialTheme());
  }

  public toggleTheme() {
    this.theme = this.theme === "light" ? "dark" : "light";
    if (browser) {
      localStorage.setItem("theme", this.theme);
      this.updateDom();
    }
  }

  private updateDom() {
    if (!document.startViewTransition) {
      document.documentElement.dataset.theme = this.theme;
      return;
    }

    document.startViewTransition(() => {
      document.documentElement.dataset.theme = this.theme;
    });
  }

  private getInitialTheme(): string {
    if (browser) {
      return (localStorage.getItem("theme") ??
        window.matchMedia("(prefers-color-scheme: dark").matches)
        ? "dark"
        : "light";
    }
    return "light";
  }
}

export const themeManager = new ThemeManager();
