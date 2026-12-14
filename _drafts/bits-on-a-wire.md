---
title: Bits on a Wire
description: How a gigabit Ethernet card turns five voltage levels on four pairs of copper into a billion bits a second, in both directions at once.
date: 2026-12-14
topic: Networking
series: From the Wire Up
series_part: 1
draft: true          # shows "Draft" in the byline; delete when publishing
---

{% include callout.html title="Template note" content="This is sample content that shows every element the theme styles. Swap in the real article when it’s ready." %}

Plug a cable into a laptop and a little green light comes on. Behind that light, two chips have just agreed on a clock, measured the cable, figured out which wire is which, and started talking in a language of *voltage levels* instead of ones and zeros. None of it is magic, and all of it is worth knowing if you’ve spent a career a few layers higher up the stack.

This post is about **1000BASE-T**: gigabit Ethernet over ordinary twisted-pair copper, standardized as IEEE 802.3ab.[^1] It is a good place to start because it is clever in ways you would not guess from the outside.

## The problem: a gigabit through Cat 5

The obvious way to go ten times faster than Fast Ethernet is to signal ten times faster. That doesn’t work. Cat 5 cable was only specified to 100&nbsp;MHz,[^2] and pushing a 1.25&nbsp;GHz signal down a hundred meters of it would leave you with mush at the far end.

Instead, 1000BASE-T keeps the *same symbol rate* as 100BASE-TX, 125 million symbols per second, and gets its extra speed from three other places:

1. **More pairs.** It uses all four pairs in the cable, not two.
2. **More bits per symbol.** Each symbol is one of five voltage levels (PAM-5) instead of three, so it can carry two bits of data.
3. **Both directions at once.** Every pair carries traffic both ways at the same time, which means each end has to cancel out its own echo.

Multiply it out: 125&nbsp;MBd × 2&nbsp;bits × 4&nbsp;pairs = <mark>1,000&nbsp;Mb/s in each direction</mark>.[^3]

| Standard   | Pairs used | Line code    |      Symbol rate |  Data rate |
|------------|-----------:|--------------|-----------------:|-----------:|
| 10BASE-T   |          2 | Manchester   |           20 MBd |   10 Mb/s  |
| 100BASE-TX |          2 | 4B5B + MLT-3 |          125 MBd |  100 Mb/s  |
| 1000BASE-T |          4 | 4D-PAM5      |   125 MBd / pair | 1000 Mb/s  |

## Five levels instead of two

A PAM-5 transmitter drives the pair to one of five voltages, nominally −2, −1, 0, +1 and +2 (about −1&nbsp;V to +1&nbsp;V). Each level holds for one symbol period: 8&nbsp;nanoseconds at 125&nbsp;MBd.

<figure class="diagram wide">
<svg viewBox="0 0 640 260" role="img" aria-labelledby="pam5-title pam5-desc" style="font-family: var(--sans); font-size: 13px;">
<title id="pam5-title">A PAM-5 waveform</title>
<desc id="pam5-desc">A stepped signal moving between five voltage levels, one level per 8-nanosecond symbol period.</desc>
<g style="stroke: var(--rule);" stroke-width="1" stroke-dasharray="3 4">
<line x1="70" y1="40" x2="610" y2="40"/><line x1="70" y1="80" x2="610" y2="80"/><line x1="70" y1="120" x2="610" y2="120"/><line x1="70" y1="160" x2="610" y2="160"/><line x1="70" y1="200" x2="610" y2="200"/>
</g>
<g style="fill: var(--muted);" text-anchor="end">
<text x="56" y="44">+2</text><text x="56" y="84">+1</text><text x="56" y="124">0</text><text x="56" y="164">−1</text><text x="56" y="204">−2</text>
</g>
<path d="M70 120 H115 V40 H160 V80 H205 V160 H250 V200 H295 V120 H340 V80 H385 V40 H430 V160 H475 V120 H520 V200 H565 V80 H610" fill="none" style="stroke: var(--accent);" stroke-width="2.5" stroke-linejoin="round"/>
<g style="stroke: var(--muted);" stroke-width="1"><line x1="70" y1="228" x2="115" y2="228"/><line x1="70" y1="223" x2="70" y2="233"/><line x1="115" y1="223" x2="115" y2="233"/></g>
<text x="125" y="232" style="fill: var(--muted);">one symbol = 8 ns</text>
</svg>
<figcaption>A PAM-5 signal on one pair. The other three pairs are doing the same thing at the same moment.</figcaption>
</figure>

Five levels can represent log₂&nbsp;5&nbsp;≈&nbsp;2.32 bits per symbol, but 1000BASE-T only uses two of them for data. The spare capacity pays for **trellis coding**: the encoder treats each set of four simultaneous symbols as a single point in four-dimensional space and only uses points that are far apart from each other. The receiver runs a Viterbi decoder to choose the most likely valid sequence, which gets back the noise margin lost by squeezing five levels into the same voltage swing.

Here’s the core idea as a toy, without the scrambler or the trellis:

```python
# A toy PAM-5 modulator. NOT the real 802.3ab mapping: the standard
# scrambles the data and trellis-encodes it across all four pairs first.
LEVELS = {0b00: -2, 0b01: -1, 0b10: +1, 0b11: +2}


def dibits(data: bytes):
    """Yield the input two bits at a time, most significant first."""
    for byte in data:
        for shift in (6, 4, 2, 0):
            yield (byte >> shift) & 0b11


def modulate(data: bytes) -> list[int]:
    return [LEVELS[d] for d in dibits(data)]


if __name__ == "__main__":
    print(modulate(b"Hi"))   # [-1, -2, 1, -2, -1, 1, 1, -1]
```
{: data-file="pam5_toy.py"}

## Both directions on the same wire

Every pair carries a transmitter and a receiver at each end, and they’re all talking at once. The trick that makes this possible is a *hybrid*,[^4] plus a lot of digital signal processing. Each PHY knows exactly what it just sent, so it can subtract its own transmission, and the predictable echoes of it, from what it hears. What remains is the far end’s signal.

> The receiver’s job isn’t to hear the signal. It’s to remove everything that isn’t the signal.

It also has to cancel NEXT and FEXT, the bleed from its own three neighboring pairs. Those cancellers are a big part of why a gigabit PHY needs much more silicon than a Fast Ethernet one.

*[NEXT]: Near-End Crosstalk
*[FEXT]: Far-End Crosstalk

### Who keeps time?

Echo cancellation works best when both ends share a clock, so during auto-negotiation one PHY becomes the *master* and the other recovers its clock from the master’s signal. You can see the result on Linux:

```console
$ sudo ethtool eth0
Settings for eth0:
	Supported ports: [ TP ]
	Speed: 1000Mb/s
	Duplex: Full
	Port: Twisted Pair
	Auto-negotiation: on
	master-slave cfg: preferred slave
	master-slave status: slave
	MDI-X: on (auto)
	Link detected: yes
```

See `man ethtool` for the full list of fields. The `master-slave status` line comes from the negotiation described above.

---

## Next: from symbols to frames

We now have a stream of PAM-5 symbols coming out of the DSP. Part 2 follows them through descrambling and the GMII interface until they become an Ethernet frame the operating system can see.

[^1]: Ratified in June 1999. Gigabit over copper arrived after gigabit over fiber (1000BASE-X, 802.3z), which came out the year before.
[^2]: Cat 5e tightened the crosstalk and return-loss specs with 1000BASE-T in mind. Plain Cat 5 often works, but Cat 5e is what the standard really expects.
[^3]: *Baud* counts symbols per second; *bits per second* counts data. They are only equal when each symbol carries exactly one bit, which is why they’re so often confused.
[^4]: The same idea analog telephones used to put both sides of a call on a single pair of copper.
