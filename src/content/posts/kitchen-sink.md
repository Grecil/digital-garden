---
title: "Every element on one page"
date: 2026-01-01
draft: true
---

This draft never gets published. It holds one of everything, so a change to the styles can be checked in one place. Here is a [link](https://example.com), some **bold text**, some *italic text*, ~~a mistake~~, `inline code`, a **bold `code` mix** and a footnote.[^1] Press <kbd>Ctrl</kbd> + <kbd>K</kbd>. Inline maths like $e^{i\pi} + 1 = 0$ and $\sum_{k=1}^{n} k = \frac{n(n+1)}{2}$ sits in the line.

## Text

> A quote can be one paragraph.
>
> Or two, with `code` and a [link](https://example.com) inside.

A paragraph after the quote, long enough to wrap onto a second line so the space above and below it can be compared with everything around it.

---

A paragraph after the divider.

### Lists

- One item
- Another item that is long enough to wrap onto the next line, because that is where the hanging indent shows whether it was done properly
    - A nested item
    - Another nested item
        - And one more level
- The last item

1. First
2. Second, with a paragraph inside

    The second paragraph of the same item.

3. Third
    - with a bullet
    1. and a number

- [ ] Something to do
- [x] Something done

#### A fourth level heading

Text under a small heading.

## Tables

| Site       | Rank     | Rating | Notes                                     |
| ---------- | -------- | -----: | ----------------------------------------- |
| Codeforces | Expert   |   1749 | Rounds on weekday evenings                |
| CodeChef   | 5 stars  |   2045 | A shorter note                            |
| LeetCode   | Guardian |   2223 | Weekly and biweekly contests, and a longer note |

| n | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| fib | 1 | 1 | 2 | 3 | 5 | 8 | 13 | 21 | 34 | 55 | 89 | 144 | 233 | 377 | 610 | 987 | 1597 | 2584 | 4181 | 6765 |

## Maths

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

A wide one has to scroll by itself:

$$
\frac{s_1}{\ell} \leq \frac{s_2}{\ell-1} \leq \frac{s_3}{\ell-2} \leq \frac{s_4}{\ell-3} \leq \frac{s_5}{\ell-4} \leq \frac{s_6}{\ell-5} \leq \frac{s_7}{\ell-6} \leq \frac{s_8}{\ell-7} \leq \frac{s_9}{\ell-8} \leq \ldots \leq \frac{s_\ell}{1}
$$

## Code

```python
@cache
def encode(x: int) -> int:  # base 3 to base 10
    num, i = 0, 1
    while x:
        x, r = divmod(x, 3)
        num += i * r
        i *= 10
    return f"{num:>10}", 'text', None, 3.14
```

```cpp
#include <bits/stdc++.h>
template <typename T>
struct Hash { size_t operator()(const complex<T>& c) const noexcept { return hash<T>{}(c.real()) ^ (hash<T>{}(c.imag()) << 1); } };
```

```
plain text with no language
```

## Diagrams

```mermaid
flowchart LR
  accTitle: How a post becomes a page
  A[Markdown] --> B{Has a diagram?}
  B -- yes --> C[Load Mermaid]
  B -- no --> D[Plain page]
  C --> E[(Done)]
  D --> E
```

```mermaid
sequenceDiagram
  accTitle: A browser loading a page
  participant R as Reader
  participant S as Site
  R->>S: Open a post
  S-->>R: HTML and CSS
  Note over R,S: Nothing else is needed
```

## Pictures

![The database from the home page](/art/pgpuzzles.svg)

*A caption is just italic text under a picture.*

> [!NOTE]
> GitHub's way of writing a note.

> [!WARNING]
> And its way of writing a warning.

<details>
<summary>Something folded away</summary>

The hidden part.

</details>

[^1]: The footnote itself, with a [link](https://example.com).
