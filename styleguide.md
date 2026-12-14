---
title: Style guide
kicker: Reference
description: Every element the theme knows how to draw, and the Markdown that makes it.
permalink: /styleguide/
sitemap: false
---

## The argument block

For laying out a decision one premise at a time. Write it as an ordinary numbered list and put `{: .argument}` on the line right after it. Premises are labeled P1, P2… automatically, and **the last item is always the conclusion**. Add a small note under a premise with a `because` span.

1. Example premise: a statement the reader can check against their own experience. <span class="because">Defended in §2</span>
2. Example premise: a fact about the specific environment the decision was made in. <span class="because">Defended in §3</span>
3. Example premise: what the alternative would have cost in time, people or risk.
4. Example conclusion: the decision that follows from P1–P3.
{: .argument}

{% raw %}
```markdown
1. First premise. <span class="because">Defended in §2</span>
2. Second premise.
3. Therefore, the conclusion.
{: .argument}
```
{% endraw %}

## Callouts

{% include callout.html title="Note" content="Use for asides the reader can skip without losing the thread." %}

{% include callout.html type="warning" title="Careful" content="Use sparingly, for things that will actually bite: data loss, a misleading default, a command you shouldn’t paste into production." %}

{% raw %}
```liquid
{% include callout.html title="Note" content="Text with *Markdown*." %}
{% include callout.html type="warning" title="Careful" content="…" %}
```
{% endraw %}

## Code

Inline code in backticks: `ip -6 neigh show`. Fenced blocks are highlighted by Rouge when the site is built, so readers' browsers don't need to run any JavaScript for it. On large screens blocks extend wider than the text, and long lines scroll sideways rather than wrapping. Every block gets a copy button.

To add a filename bar, put `{: data-file="name"}` on the line directly after the closing fence:

```go
package main

import (
	"fmt"
	"net"
)

func main() {
	ifaces, err := net.Interfaces()
	if err != nil {
		panic(err)
	}
	for _, i := range ifaces {
		fmt.Printf("%-8s mtu=%d  %s\n", i.Name, i.MTU, i.HardwareAddr)
	}
}
```
{: data-file="main.go"}

Use `console` for terminal sessions. Prompts and output are dimmed, and the copy button copies only the commands:

```console
$ docker run --rm -it alpine ip addr show eth0
2: eth0@if7: <BROADCAST,MULTICAST,UP,LOWER_UP,M-DOWN> mtu 1500 qdisc noqueue state UP
    link/ether 02:42:ac:11:00:02 brd ff:ff:ff:ff:ff:ff
    inet 172.17.0.2/16 brd 172.17.255.255 scope global eth0
```

```yaml
services:
  web:
    image: nginx:1.27-alpine
    ports:
      - "8080:80"     # host:container
    restart: unless-stopped
```
{: data-file="compose.yaml"}

```diff
- MaxStartups 10:30:100
+ MaxStartups 3:50:10
  PermitRootLogin no
```

Keyboard keys are inline HTML: <kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>K</kbd>.

## Text

Body text is Source Serif 4 at 20–24px, depending on screen width, with lines of about 68 characters. *Italic*, **bold**, <mark>highlighted</mark>, [a link](#), an abbreviation like MTU, and a footnote.[^sg]

*[MTU]: Maximum Transmission Unit

### A third-level heading

Hover over any second- or third-level heading to get a `#` permalink.

#### A fourth-level label

- Unordered list item
- Another, with `inline code`

1. Ordered list item
2. Second step

Baud
: Symbols per second on the line.

Bit rate
: Data per second; baud × bits per symbol.

> A blockquote for quoting someone else.
>
> <footer>— Source, Title</footer>

> A pull quote, for the one sentence you want people to remember.
{: .pullquote}

| Left       | Right-aligned |
|------------|--------------:|
| Tables     |           1.0 |
| scroll     |          10.0 |
| sideways   |         100.0 |

---

That’s everything.

[^sg]: Footnotes open as a popover on desktop and slide up from the bottom on phones. With JavaScript off they appear as a normal list at the end. They can hold `code` and [links](#).
