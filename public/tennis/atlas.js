const chapters = [
  ["replay", () => import("./replay.js"), "mountReplay", "The Replay"],
  ["reigns", () => import("./reigns.js"), "mountReigns", "The Reigns"],
  ["shockwaves", () => import("./shockwaves.js"), "mountShockwaves", "The Shockwaves"],
  ["drops", () => import("./drops.js"), "mountDrops", "The Drop Shot"],
];

async function mountChapter([id, load, functionName, title]) {
  const section = document.getElementById(id);
  try {
    const chapter = await load();
    await chapter[functionName](section, window.fullCourtData?.[id]);
  } catch (error) {
    console.error(`Could not load ${title}`, error);
    const message = document.createElement("p");
    message.className = "chapter-fallback";
    message.textContent = `${title} could not load. Reload the exhibit to try again.`;
    section.replaceChildren(message);
  }
}

await Promise.all(chapters.map(mountChapter));

// A direct link can land on a placeholder whose position changes as chapters load.
if (location.hash.length > 1) {
  document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
}
