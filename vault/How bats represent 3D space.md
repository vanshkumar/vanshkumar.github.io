---
slug: how-bats-represent-3d-space
title: "How bats represent 3D space"
date: 2026-12-09
lastmod: 2026-12-09
type: note
---

Listened to [this lecture](https://www.youtube.com/watch?v=mDynXJYK3pc) yesterday from Michael Yartsev, which was *very* interesting. Some notes/highlights:
- Original discovery of place cells in the hippocampus by John O'Keefe in 1971 – cells that fire when you enter a specific spot in your environment, like GPS cells basically. Measured in 2D, I think for rats in a maze
- Papers came out showing that over time (days, weeks), the hippocampal code that uses place cells to represent an animal's location drifts a *lot* over time even with no changes in the environment. ~75% cells change, etc
- Very surprising result, as one would think the hippocampal location code is quite stable
- Yartsev lab focuses on freely flying bats (natural behavior) and tries to never have human experimenters in the room. They had been unable to replicate some result about the hippocampal code in bats, which they realized via experiment was because the result had human experimenters that were not controlled for. Neural code that shows up is affected by humans being there
- Neural code is *also* affected by the behavior the animal is doing. A bat flying in a particular pattern vs another shifts which place cells fire in its hippocampal code. You have to control for both humans being there & for behavioral variability
- Bats are insanely precise in their 3D trajectories – correlation level of ~1 in their trajectories over multiple days
	- ~No jitter while flying a particular trajectory despite moving at like 50-60kmh. Wild!
- Because of these extremely stable flight paths, they were able to control for the behavior variability confound above (and ofc controlled for the human one), so were able to study how the hippocampal code represented these stable trajectories
- Found that it was also extremely stable across these stable trajectories, over days
- Also tried turning the lights on and off (which doesn't affect the stability of bats' flight paths), and found that the hippocampal code was also extremely stable there. So it's robust to sensory input too
- Grid cells in the entorhinal cortex – fire in repeating hexagonal patterns across an environment to provide a metric coordinate system
	- Place cells are like a "you are here" pin, firing when you enter a specific spot
	- Grid cells are the "measuring tape," firing at multiple evenly spaced locations
- The discovery of grid cells was with rats in an empty room, which is 2D, and it's unclear if grid cells even exist in 3D or how they might work. For bats people had found periodic grid cells for crawling bats but not in 3D
- They used wireless recordings of the brains of free flying bats (sick technology!) to test it. Found periodic activation of grid cells in 3D when controlling for behavior – when bats were flying the same extremely stable trajectory
- Theoretical work had suggested continuous attractor network models could be the network solution for generating grid cells. Population activity of the entorhinal cortex lives on the surface of the neural sheet, which wraps around itself, forming a torus/donut. Recurrent connectivity is set up to enable this
	- People found evidence of this in rodents
- Does this torus exist in 3D? They found it does
- But how does a torus represent 3D? Doesn't seem possible because a torus is a 2D sheet folded on itself; would need an infinite number of tori stacked on each other to represent 3D
- Solution is that bats move through 3D in a planar fashion, which is enough to still be able to use a toroidal 2D representation. Kinda crazy! Evolution loves these hacks lol
- One of my learnings: these networks are more like hardwired recurrent networks which fire in a fixed periodic way to represent an animals' position & location
	- He answered a q saying that even when a bat is sitting in a corner not moving, the hippocampal network is firing in this same periodic way, representing its location
- There was an interesting question someone asked along the lines of – how do the bats know which plane/torus they are on during their 3D flight? They still need *some* representation of 3D space even if they fly in a planar fashion
	- Answer was unclear but mentioned something around a gravity-based representation?


The 3 conclusions presented in the talk:
1. Positional representation in the hippocampus of flying bats is highly stable across days and weeks and sensory contexts
2. Natural behavior can enable controlled experiments
3. Natural behavior may be *necessary* for discovery