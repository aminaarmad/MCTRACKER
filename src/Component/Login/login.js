import { getMcidLoginUrl } from "../../api/mcid.js";

document.querySelector("#login-discord-button").addEventListener("click", () => {
  window.location.assign(getMcidLoginUrl());
});
