---
slug: notes-on-adaptive-behaviors-emerge-from-hebbian-like-plasticity-through-flexible-attractors
title: Notes on Adaptive behaviors emerge from Hebbian-like plasticity through flexible attractors
date: 2026-11-26
lastmod: 2026-12-05
type: post
description: local learning rules
---

Working through [this preprint](https://www.biorxiv.org/content/10.64898/2026.11.18.767638v1). I chatted/worked some with the first author early in 2026 on the code underlying the simulations in this paper.

##  Notes

Mostly stream of consciousness + a few updates from Claude Socratic questioning:
- "In these networks, actions that produce input become self-sustaining states (attractors) of network dynamics. Attractors reside in an activity-weight space and mediate behaviors, and adapt to their environments rather than being fixed properties of the networks."
	- Online, closed-loop with environment nature of this approach appeals to me
- Feels like work that depends a lot on how the network architecture is configured
- "We consider that the rewards animals receive can themselves be sensory events, or be cued by them—the taste of sugar, or the sound of a bell—and that these signals reach neurons as ordinary inputs. Animals will also work for sensory stimulation alone, and some forms of reward learning survive the loss of dopamine."
	- In other words, animals will seek out *any* signal rather than nothing. I guess this is another way of saying animals are curious/exploratory by default?
- Rewards arriving as ordinary sensory input is the key distinction here vs other approaches. How might this map to biology?
	- In particular, rewards are recognized as rewards in an online fashion and the closed-loop with the env creates attractors that prioritize rewards. So it's more like flexible, within-lifetime learning of rewards vs specifying what is a reward up front [^~within-lifetime-vs-innate]
	- The other approach (reward as a prespecified optimization objective) is still obviously useful though. Presumably it would be encoded in the genome.
	- Seems like a porque no los dos situation. Real biology uses both approaches.
	- I could see that much simpler, almost proto-organisms, relied more on the online approach early on, but I would think that natural selection would pressure at least some of the within-lifetime learnings of what is reward or not to get encoded into the genome?
		- Still, it makes sense to me that the very earliest proto-animals likely relied on such within-lifetime learning first [^~baldwin-effect]
- What if we think about very specific animals? Take the first breakthrough (steering, C elegans) from [[A Brief History Of Intelligence]]
	- Key point in the book is that steering requires changes to what were previously independent local neuronal circuits – an integrated single decision maker (brain) for choosing a direction to go in
	- Does this require globally broadcast signals (reward, etc)? Not necessarily, but it obviously is useful & feels like something would quickly evolve
	- OK perhaps we go to the "world before brains" part from the book, which is the period before the first breakthrough/C elegans
		- World was primarily bacteria made up of DNA + proteins, which was enough for rudimentary forms of intelligence – moving away from environments that lower the probability of successful replication, etc
		- At some point (~800mya) the neuron showed up, but it's debated what the first animal was like
		- One interpretation is that first animal was a coral, which is a colony of independent coral polyps (essentially a stomach with neurons & muscles). They have little tentacles which use neurons to detect food & rapidly pull prey into the stomach. Good ex of the reward signal being a sensory event itself, and how many local independent neuronal circuits (polyps) can make up an animal (coral)
	- So I suppose if the paper is making the claim that "global signals are not needed for reward seeking," I think I already agree with that – local neuronal circuits were already enough to produce functional animals before any centralized brains came about. Reward-seeking/pain-avoiding was also done by bacteria well before the neuron existed, with chemical & protein signaling cascades[^~chemical-reward-seeking].
		- There is an assumption here that centralized brain => global signals becoming incentivized & evolving quickly. Does that hold up?
- Kind of outside the scope of this paper, but.. even if you don't have some globally broadcast reward signal, couldn't the reward-seeking behavior be specified via the network architecture, which in turn is specified fairly thoroughly by the genome (at least for very early animals)[^~coral-innate-architecture]?
	- I guess it can't make the network prioritize a *specific* reward vs others? It can only make broad decisions like "seek out any sensory signal" vs not?
- "The specific tasks a network could perform depended on its parameters (α, β, η, τ) as much as on its rule, and best-performing settings differed between rules as well as between tasks"
	- Parameters are things that neuromodulation could plausibly adjust
- Reward magnitude learning: only PC matches the high reward -> higher learning rate + fixed asymptote that is observed in animal behavior
	- "This outcome is parameter-dependent, and examples of various combinations of rate and asymptote sensitivity can be found in all rules (Fig. S4), although not at the best signal-seeking parameters for rules other than PC"
- Probability matching: many rules match in both unbaited & baited bandit envs
- Matching pennies game
	- "Mice playing a computer opponent that exploits patterns in their choices learn to be highly stochastic (Fig. 3h; Methods), but when the opponent is replaced by a coin flip, they quickly become biased, suggesting that acting stochastically carries a cost (Fig. 3i)"
	- Wow didn't know that!
	- "Most networks were less random than the mice against the computer: mice reached close to the maximum of 3 bits (2.81 ±0.06, mean ±s.e.m. across 7 mice), as did LC (2.90), but PC reached 1.87"
- Discrete behavioral states: many rules allowed for autonomous balancing between discrete explore-exploit states
- Env sensitive heavy-tailed run lengths: "\[PC\] Networks transition between heavy- and light-tailed run-length distributions depending on the statistics of the environment"
- Memory
	- "McGeoch argued that forgetting did not come from the passage of time but from events that interfered with stored memories"
	- Huh I didn't know that either! Worth looking into in more detail
	- Many networks reproduced this interference-dependent forgetting, retaining more memory with no input than with constant input
		- Makes sense given presynaptic input is a gate to plasticity
	- When switching across contexts, PC/LPL but not the RPE rule retained memory of the prior context
		- "the RPE rule nearly erases the inactive context when contexts alternate (Fig. 5e,f), consistent with its error signal reaching every synapse rather than only those of the active context"
		- Hmm but RPE also has presynaptic input as a gate to plasticity, so why does it forget the inactive context? Shouldn't they all retain the inactive context because weight updates don't happen when there is no input to the inactive context neuron?
		- Ah it's because of activity noise – during a context A block, the B input neuron is sometimes active due to noise, leading to weight updates for B synapses even during an A block. RPE thus performs weight updates for B synapses using A error signals because there is noise[^~claude-rpe-sim]
		- In other words, the RPE "error signal reaching every synapse" only works because noise keeps the inactive input active
- "Is the input neuron simply a reward signal under another name?"
	- Yeah this is the question on my mind, though one obvious difference is the propagation of the reward signal thru the network rather than an unchanged reward signal broadcast to all neurons immediately
		- Hm in the three-neuron network at least, the two synapses share the same presynaptic signal, so there's no architectural difference between propagated input and broadcast information. More of a difference in networks with hidden layers & also in networks with multiple input neurons
		- The update rules remain different, though
	- They give 3 differences
		- 1. No additional modulatory factor is needed, the gate is purely the presynaptic signal
		- 2. Reward propagates thru the network rather than broadcast identically
		- 3. RPE vs local rules give different behavior, primarily in the switching contexts memory task
	- So, yeah I do agree this is quite different from an identical reward signal being broadcast to all neurons. Again this is probably a both/and situation in real biology
- "Like animals, our models learn online, with no separate training and test phases, and they naturally allow for “suboptimal” behaviors that animals show—as from a purely reward-seeking perspective, probability matching in two-armed bandits and continued exploration in static environments are suboptimal."
- "We take a different approach, asking which behaviors can emerge from which mechanisms and a handful of parameters, and instead of competing with evolutionary accounts, these mechanisms may be the way in which these evolutionary pressures act."
- "This framework also leads to a different notion of reward than Markov decision processes (MDPs), a standard treatment of agent-environment interactions. In an MDP, reward is a scalar defined separately from the stimulus. Here, reward is the set of inputs an agent learns to seek out and is an emergent property of the agent–environment interaction"
	- Connects to the notion that "in biology, all rewards are intrinsic"
- "noise does not just make behaviors noisier—increasing neuronal noise can even make behaviors more consistent"
	- Mechanistically, at least in the PC case with a 2 arm bandit, this happens because noise destabilizes the s=0 attractor but not the s=r attractor
- "It would be useful to probe which attractors in the brain are relatively static and which may emerge from environmental interactions. In either case, our model offers an explanation of how such attractors may be learned in the first place."
	- Going back to how did reward seeking evolve in the first place.. it has to be first through within-lifetime learning that's later codified into DNA I think. So I agree with the conclusion that this kind of local learning rule might be how such environmental closed-loop attractors that define useful behavior might have come about
- Proposed tests of this framework
	- Experimental: attractors are in activity-weight-diff space which is hard to observe directly, so look for signatures in activity when making a decision
	- Behavioral: vary inter-trial intervals within a task to see if they match what PC networks would predict, look for point/line attractors in foraging behavior

Nice paper! Echoes a lot of what I've been thinking about this year

## Thinking about how *in vitro* neuron cultures might test the paper's ideas

All of this section is based on Socratic questions + discussion with Claude & ChatGPT

Some relevant references from the stimulus-avoidance literature (didn't read in detail, only chatted through with LLMs):
- [Shahaf & Marom 2001](https://doi.org/10.1523/JNEUROSCI.21-22-08782.2001): original learning **in cultures**
	- Neuron culture stimulated with fixed frequency until it produces a target response, at which point stimulation stops for a period of time
	- Culture learns to produce the target response over time
	- Their interpretation[^~sinapayen-explanation] is that stimulation promotes exploration of network configurations, while removing it reduces that drive and allows configurations producing the target response to persist
	- Notably no experiment where the network's response can *bring* stimulation, so no direct test of a preprint-style 2AFC
- [Sinapayen et al. 2017](https://doi.org/10.1371/journal.pone.0170388): learning by stimulation avoidance (LSA), **simulation only**
	- Intuitively follows from STDP in a closed loop
		- If an output's spike turns stimulation off, the input neurons fired before that spike and go quiet after it. The input neurons tend to spike before the output does, so their synapses onto it strengthen
		- If an output's spike turns stimulation on, the input neurons start firing just after it, so those synapses weaken
	- Over many cycles, whatever ends stimulation gets stronger and whatever starts it gets pruned. The timing set by the environment is key
	- Another stimulation-avoidance style principle
	- Think network-wide bursts interfere with this effect
- [Masumori et al. 2020](https://doi.org/10.1162/artl_a_00314): stimulus avoidance **in cultures** driving robots
	- Similar protocol to Shahaf where a target response ends stimulation
	- Like Shahaf, does not directly test a 2AFC where one action produces stimulation and the alternative produces silence
- [Wagenaar et al. 2006](https://doi.org/10.1186/1471-2202-7-11): bursting in cortical cultures

### 2AFC task

The 2AFC task in the preprint has one input neuron, optional hidden layer(s), and two output neurons, where the output neurons' difference in activity determines if the next input to the network is activity or silence.

![[Screenshot 2026-12-05 at 6.19.26 AM.png|from Fig 1 in the preprint]]

A stimulation-vs-silence choice task like this 2AFC seems useful because the existing studies leave its outcome **in culture** unresolved, but point towards stimulation-avoidance rather than the stimulation seeking the preprint demonstrates.

Shahaf runs experiments in culture which are *similar* to this 2AFC but (1) don't have a way for the culture to choose to bring stimulation back, and (2) have different temporal characteristics – stimulation continues at a fixed frequency until a target response criterion is met, after which it stops for five minutes. My guess is that PC might also reproduce Shahaf’s learning result, through changes during stimulation and preservation of selected configurations during pauses. This is worth testing using their actual protocol in simulation.

Sinapayen is simulation only, but also don't seem to have run something directly comparable to the 2AFC task above. Their STDP mechanism showed stimulation avoidance in a 3-neuron chain (Fig. 4C in their paper).

So doing a 2AFC experiment on a neuron culture seems quite useful, as it would help distinguish between these accounts.

### Simulations that might be useful to run before culture experiments

What happens if you run the protocol from the Shahaf paper on the simulated network? Do you get similar learning curves to that paper? My guess is yes based on my understanding of their protocol, but worth testing.

Do the local learning rules from the preprint still predict stimulation seeking in a network that looks more like a culture? Specifically ones that have:
- Recurrence, probably the biggest difference
- Spontaneous bursting (Wagenaar paper above shows that cultures do this)
- Plasticity during spontaneous bursting (and seeing what it does to learned weights)

The preprint already shows that inter-trial intervals affect the dynamics. For comparison with the culture protocols, it might be worth varying response-to-stimulation delay, stimulation frequency, and the duration of response-contingent pauses. These timing variables will be important factors in a live culture as well.

Masumori also found reduced downstream responses to inputs that the culture could not successfully control. Their simulations showed that this depended on the balance of potentiation and depression in the STDP window. It would be useful to compare how the preprint’s rules respond to controllable versus uncontrollable stimulation.

### Other thoughts

- To approximate the preprint’s architecture, we need controlled stimulation of an input population, and measurements of how direct stimulation & evoked bursts affect the output readouts
- How many neurons will the culture contain? Is there "size risk" to the experiment from having too many?
- Will inhibitory neurons be present in the culture? Does that matter?




[^~within-lifetime-vs-innate]: Hm I am conflating things here that I need to tease apart – within-lifetime vs innate behavior and local rules vs prespecified reward optimization are not exactly the same thing

[^~baldwin-effect]: Some key names in this debate for looking into this further later – [Baldwin effect](https://en.wikipedia.org/wiki/Baldwin_effect), [genetic assimilation](https://en.wikipedia.org/wiki/Genetic_assimilation)

[^~chemical-reward-seeking]: The big difference is that chemical/protein networks can't change as flexibly based on local coincident activity (plasticity). Tangential, but I wonder if there is a particular behavior/environment, even in the set tested in this paper, that could differentiate between what the two are capable of doing? Hm actually it seems like chemical/protein networks might be *more* like circuits directly optimized for a specific reward, given they can't learn/change as much? Interesting.

[^~coral-innate-architecture]: The coral example might be an illuminating concrete case to think thru here

[^~claude-rpe-sim]: Confirmed by Claude running a simulation on the public repo. Zeroing the noise on the two input neurons in the Fig. 5e–f notebook took RPE from holding the inactive context in 18% of seeds to 100%, and its accuracy from 0.69 to 1.00. PC held it in 100% either way.

[^~sinapayen-explanation]: From [Sinapayen et al. 2017's summary of their explanation](https://doi.org/10.1371/journal.pone.0170388)