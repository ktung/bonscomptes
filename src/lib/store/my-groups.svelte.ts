import { browser } from "$app/environment";
import { SvelteSet } from "svelte/reactivity";

const validateBrowser = () => {
  if (!browser) {
    throw Error("Only available in a browser context");
  }
};

export const MyGroups = {
  get() {
    validateBrowser();

    const myGroups: SvelteSet<string> = new SvelteSet(
      JSON.parse(localStorage.getItem("myGroups") ?? "[]")
    );
    return myGroups;
  },
  add(groupId: string) {
    validateBrowser();

    const myGroups = this.get();
    myGroups.add(groupId);
    localStorage.setItem("myGroups", JSON.stringify(Array.from(myGroups)));
  },
  setGroupUserId(groupId: string, userId: string) {
    validateBrowser();

    localStorage.setItem(`${groupId}-userId`, userId);
  },
  getGroupUserId(groupId: string) {
    validateBrowser();

    return localStorage.getItem(`${groupId}-userId`);
  }
};
