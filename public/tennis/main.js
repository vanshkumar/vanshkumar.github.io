import { mountLegends } from "./legends.js";
import { mountGameTape } from "./game-tape.js";

try {
  await mountLegends(document.querySelector(".legend-root"), window.fullCourtData, mountGameTape);
} catch (error) {
  console.error("Could not load the Full Court match archive", error);
  const message = document.createElement("p");
  message.className = "chapter-fallback";
  message.textContent = "The match archive could not load. Reload the exhibit to try again.";
  document.getElementById("matches").replaceChildren(message);
}
