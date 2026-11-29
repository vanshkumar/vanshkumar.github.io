---
slug: notes-on-adaptive-behaviors-emerge-from-hebbian-like-plasticity-through-flexible-attractors
title: Notes on Adaptive behaviors emerge from Hebbian-like plasticity through flexible attractors
date: 2026-11-26
lastmod: 2026-11-29
type: post
description: local learning rules
---

Notes on [this preprint](https://www.biorxiv.org/content/10.64898/2026.11.18.767638v1). I chatted/worked some with the first author early in 2026 on the code underlying the simulations in this paper.

In progress.

Stream of consciousness notes from my first pass:
- "In these networks, actions that produce input become self-sustaining states (attractors) of network dynamics. Attractors reside in an activity-weight space and mediate behaviors, and adapt to their environments rather than being fixed properties of the networks."
	- Online, closed-loop with environment nature of this approach appeals to me
- Feels like work that depends a lot on how the network architecture is configured
- "We consider that the rewards animals receive can themselves be sensory events, or be cued by them—the taste of sugar, or the sound of a bell—and that these signals reach neurons as ordinary inputs. Animals will also work for sensory stimulation alone, and some forms of reward learning survive the loss of dopamine."
	- In other words, animals will seek out *any* signal rather than nothing. I guess this is another way of saying animals are curious/exploratory by default?
- Rewards arriving as ordinary sensory input is the key distinction here vs other approaches. How might this map to biology?
	- In particular, rewards are recognized as rewards in an online fashion and the closed-loop with the env creates attractors that prioritize rewards. So it's more like flexible, within-lifetime learning of rewards vs specifying what is a reward up front [^1]
	- The other approach (reward as a prespecified optimization objective) is still obviously useful though. Presumably it would be encoded in the genome.
	- Seems like a porque no los dos situation. Real biology uses both approaches.
	- I could see that much simpler, almost proto-organisms, relied more on the online approach early on, but I would think that natural selection would pressure at least some of the within-lifetime learnings of what is reward or not to get encoded into the genome?
		- Still, it makes sense to me that the very earliest proto-animals likely relied on such within-lifetime learning first
- What if we think about very specific animals? Take the first breakthrough (steering, C elegans) from [[A Brief History Of Intelligence]]
	- Key point in the book is that steering requires changes to what were previously independent local neuronal circuits – an integrated single decision maker (brain) for choosing a direction to go in
	- Does this require globally broadcast signals (reward, etc)? Not necessarily, but it obviously is useful & feels like something would quickly evolve
	- OK perhaps we go to the "world before brains" part from the book, which is the period before the first breakthrough/C elegans
		- World was primarily bacteria made up of DNA + proteins, which was enough for rudimentary forms of intelligence – moving away from environments that lower the probability of successful replication, etc
		- At some point (~800mya) the neuron showed up, but it's debated what the first animal was like
		- One interpretation is that first animal was a coral, which is a colony of independent coral polyps (essentially a stomach with neurons & muscles). They have little tentacles which use neurons to detect food & rapidly pull prey into the stomach. Good ex of the reward signal being a sensory event itself, and how many local independent neuronal circuits (polyps) can make up an animal (coral)
	- So I suppose if the paper is making the claim that "global signals are not needed for reward seeking," I think I already agree with that – local neuronal circuits were already enough to produce functional animals before any centralized brains came about. Reward-seeking/pain-avoiding was also done by bacteria well before the neuron existed, with chemical & protein signaling cascades.
		- There is an assumption here that centralized brain => global signals becoming incentivized & evolving quickly. Does that hold up?
- Kind of outside the scope of this paper, but.. even if you don't have some globally broadcast reward signal, couldn't the reward-seeking behavior be specified via the network architecture, which in turn is specified fairly thoroughly by the genome (at least for very early animals)[^2]?
	- I guess it can't make the network prioritize a *specific* reward vs others? It can only make broad decisions like "seek out any sensory signal" vs not?
- "The specific tasks a network could perform depended on its parameters (α, β, η, τ) as much as on its rule, and best-performing settings differed between rules as well as between tasks"
	- Parameters are things that neuromodulation could plausibly adjust



[^1]: Hm I am conflating things here that I need to tease apart – within-lifetime vs innate behavior and local rules vs prespecified reward optimization are not exactly the same thing

[^2]: The coral example might be an illuminating concrete case to think thru here