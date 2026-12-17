---
title: How to use CSS flex gap in unsupported browsers
date: "2021-04-23"
author: franleplant
lastmod: 2026-12-17T10:30:00-03:00
searchTitle: "CSS flexbox gap support and a margin fallback"
description: "To test flex gap, measure the space between two flex items. Older Safari can pass a CSS feature query through grid support and still need a margin fallback."
image: comp.png
topic: CSS
tags:
  - css
  - flex
  - gap
  - layout
  - safari
---

## Does this browser support flex gap?

Use `gap` directly for modern browsers. [Safari added flexbox gap in 14.1](https://webkit.org/blog/11648/new-webkit-features-in-safari-14-1/). One trap when maintaining a site for older devices is that `@supports (gap: 1px)` can succeed because the browser understands grid gap. It says nothing about the layout of your flex items.

Here's a small test you can paste into a browser console. Two one-pixel items and one pixel of space should make a column three pixels tall.

```js
function supportsFlexGap() {
  const column = document.createElement("div")
  column.style.cssText = "all:initial;position:absolute;display:flex;flex-direction:column;row-gap:1px;visibility:hidden"
  const item = document.createElement("div")
  item.style.cssText = "all:initial;height:1px"
  column.append(item, item.cloneNode())
  document.body.append(column)
  const supported = column.offsetHeight === 3
  column.remove()
  return supported
}

supportsFlexGap()
```

If the test returns `false`, use the [margin fallback](#without-flex-gap) below. For a 10-pixel gap each neighbor supplies 5 pixels. Keep those margins off when native gap is active or the spaces will double.

---

I recently have been writing a decent amount of CSS and
one of the things I have really enjoyed is the new
[grid layout](https://css-tricks.com/snippets/css/complete-guide-grid/)
and specially the [grid gap](https://developer.mozilla.org/en-US/docs/Web/CSS/gap)
property that let's you set the distance, sometimes
called `gutter`,
between the grid cells which is actually a supper common thing to do.

> **IMPORTANT** the `gap` property only modifies the **distance between cell items**,
> and it does not affect the distance of those cell items to the edges of the grid container.

It turns out that the `gap` property can also be used with
[flex layout](https://css-tricks.com/snippets/css/a-guide-to-flexbox/)
and it solves so many problems!

Older browsers such as Safari before 14.1 lack `gap` support in flex layouts,
see [compatibility table](https://developer.mozilla.org/en-US/docs/Web/CSS/gap#browser_compatibility),
so below there is a really easy method to simulate the gap between flex box items.

## With flex gap

```css
.container {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  /* the magic property */
  gap: 10px;

  /* demo only properties omitted */
}

.item-a {
  flex: 1;

  /* demo only properties omitted */
}
```

You get something like this:

![flexbox gap](./gap.png)

- yellow: a trivial wrapper, not involved in the actual layout.
- pink: the flex container, it only shows through the `gaps`.
- black: the flex items.

## Without flex gap

We can easily simulate the gap property with a slightly
more complicated method of giving each item half of the
size of gap via `margin` and offsetting the container by
giving it a negative margin of that same amount.
This is because the `gap` property only affects the distance
between items and it does not affect the distance between items and
the edges of the flex container.

```css
.container {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  /* gap replacement, part 1 */
  margin: -5px;

  /* demo only properties omitted */
}

.item-b {
  flex: 1;
  /* gap replacement, part 2 */
  margin: 5px;

  /* demo only properties omitted */
}
```

![flexbox gap without using the gap property](./patch.png)

As you can see, the flex container will eat up some space of its
parent, the `wrapper`, which is going to be most of the time necessary
to render things as you would expect with `gap`.

## Comparing

The end result is about the same, but you might need to
wrap it up in another container for more flexible composition.

![both solutions compared](./comp.png)

## Closing

Check the [example code](https://github.com/franleplant/css-flex-gap-patch),
let me know if you have any questions.

<br/>
