---
title: 'Lotto 1pan 1.1.2 retrospective: polishing the route card and the iPhone Duo layout'
excerpt: 'In the two days after 1.1.0, I went through 1.1.1 and 1.1.2 polishing the screens. There are no new features. This is about lining the route card and the iPhone Duo layout up the way Apple Maps does it.'
image: '~/assets/images/lotto-1pan-dev-note-4-thumbnail-en.jpg'
publishDate: 2026-12-20T07:00:00.000Z
author: ''
draft: false
lang: en
translationKey: lotto-1pan-dev-note-4
---

These are the things I fixed in the two days from the day after I uploaded 1.1.0 through 1.1.2. There are no new features; it's all about polishing the screens. Most of the time the yardstick was "Apple Maps does it this way, doesn't it?", and the iPhone Duo layout in particular gave me a hard time.

I uploaded 1.1.1 to App Store Connect too, but the padlocks on the period tabs were still missing, so I shipped 1.1.2 in its place. That's why I've split this into what changed in 1.1.1 and what changed in 1.1.2.

## 1.1.1 — The route card and the iPhone Duo

### A route card that didn't fill the width

Tap a retailer and a route card appears below the map. It's a card with the store name, the travel time and distance, a walking/driving choice and a Directions button, all on one line. In 1.1.0 the card had a fixed maximum width and a margin of its own around it, so it didn't match the width of the list panel. On the iPhone Duo, folded or unfolded, the card floated small in the middle, and the Directions button stopped partway instead of reaching the right edge. On the iPhone it went the other way: shrink the list to its smallest and the card stuck out wider than the list panel.

I took out the maximum width and the outer margin and lined the card's left and right edges up exactly with the edges of the list panel's background. The Directions button moved to the right end of the card. Now the card and the panel are the same width whatever height you leave the list at.

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-4/route-card-before-after.webp" alt="The 1.1.0 route card on the left and the 1.1.2 route card on the right" width="900" height="948" loading="lazy" style="margin-inline: auto" />
  <figcaption>The route card in 1.1.0 on the left and in 1.1.2 on the right. The app is in Korean. In 1.1.2 the card's edges line up with the list panel below it.</figcaption>
</figure>

### A card that popped in small, then grew

Once the card was that wide, I noticed it appeared small and then snapped bigger. At first I thought the animation that changes the list panel's height was to blame and looked in the wrong place. When I captured the screen frame by frame and stepped through it, the culprit turned out to be the card itself. I'd given it an entrance effect that starts slightly small with `scale(0.94)`. While the card was small, that 6% went unnoticed, but once the card spanned the screen it visibly grew. I removed the size change and now it just rises a little from below as it appears.

> Lesson: an effect that looked natural on a small element looks like a bug once its size changes. If you change the layout, check the animations again too.

### Fitting the route into the "visible map"

When a route is drawn, the map zooms so both the starting point and the retailer are in view. But on the folded Duo, the screen's proportions mean the list panel comes up quite high, and half the route hid behind it.

So I recalculated the padding given to the map based on the area that's actually visible. The route's space runs from the top of the screen down to the top of the route card. What tripped me up here was the Apple Maps logo. To keep the logo from being covered by the list panel, I'd made the bottom of the map's safe area large (577pt on the folded Duo). The route padding has to be given with that safe area subtracted, so the calculation came out negative. I didn't know whether MapKit accepts negative padding, so I checked for myself. The resulting map region matched the box I intended exactly.

I also made the route refit when the list height changes. Lower the list and the route comes back to the middle of the screen. But it worked on the Duo and not on the iPhone. I stared at it for a good while, and it turned out the iPhone simulator just had an old build installed. After a fresh build it behaved the same.

> Lesson: if it works here but not there, suspect the build before the code.

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-4/duo-folded-route.webp" alt="The 1.1.2 route on a folded iPhone Duo, visible above the route card" width="619" height="900" loading="lazy" style="margin-inline: auto" />
  <figcaption>A route on the folded Duo in 1.1.2. The route fits in the visible map, above the route card.</figcaption>
</figure>

### The missing "pull to shrink"

Originally, pulling the list all the way down from the top made the list panel smaller. At some point that stopped working. It happened when 1.1.0 turned the list into a panel floating over the map.

The old approach put an invisible marker at the top of the list and read how far you'd pulled from that marker's position. After the panel's structure changed, that value read around 670 even at rest, so the app never knew you'd pulled. I switched to reading the scroll position directly with `onScrollGeometryChange`, available since iOS 18. Pull more than 60pt and the panel shrinks; once it's back in place, it accepts the next pull again.

### On the unfolded Duo, just keep it big

On the unfolded Duo I fixed the left list at a large size and removed the drag handle. The screen is wide, so there was no reason to shrink the list. Instead, folding the phone again brings the list back to the size you had before you unfolded it.

I moved the settings and current-location buttons to the bottom of the vertical bar on the right of the screen, because that's easier to reach. It's the official spot where the system draws a toolbar at the bottom of the bar, so no tricks were needed. The route card now spans from the right of the list to just before this bar, and I lined its bottom edge up with the bottom edge of the button group. I first set the card's distance from the bottom of the screen to 30pt, but measuring the screen pixel by pixel showed it sat about 8pt higher than the buttons, so I changed it to 22pt.

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-4/duo-unfolded-home-before-after.webp" alt="The home screen on an unfolded iPhone Duo, 1.1.0 on top and 1.1.2 below" width="1200" height="1712" loading="lazy" />
  <figcaption>The home screen on the unfolded Duo, 1.1.0 on top and 1.1.2 below. In 1.1.2 the settings and current-location buttons moved down to the bottom right.</figcaption>
</figure>

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-4/duo-unfolded-route-before-after.webp" alt="The route screen on an unfolded iPhone Duo, 1.1.0 on top and 1.1.2 below" width="1200" height="1742" loading="lazy" />
  <figcaption>The route screen on the unfolded Duo, 1.1.0 on top and 1.1.2 below. In 1.1.2 the route card spans from the right of the list to just before the button bar.</figcaption>
</figure>

### Smaller fixes along the way

* Tapping an empty spot on the map now clears the selection and the route.
* The floating button group used to pop in when you dragged the list down; now it fades in as the list comes down.
* I removed the X button from the location permission panel. It closes when you swipe it down or tap outside, so the button wasn't needed. VoiceOver can still close it.
* I also considered putting a banner every three rows in the list. AdMob officially supports banners inside a scrolling list, but its documentation doesn't clearly say whether several banners on one screen are fine. I decided to keep the single banner as it is.

## 1.1.2 — I ran into the padlock again after uploading

I'd uploaded 1.1.1 and was taking new App Store screenshots. The period tabs Last 5, Last 10 and All open after you watch an ad, but the locked segments showed no padlock. I'd even written in the [1.1.0 retrospective](/en/posts/lotto-1pan-dev-note-3/) that I couldn't put a padlock on locked segments, so it was a problem I already knew about. 1.1.1 went up without the fix anyway.

The iOS 26 system segmented control strips out SF Symbols mixed into a segment's text. So I drew the padlock and the tab name together as a single image and put that in the segment. Locked segments also get dimmed text. I thought about moving the padlock on the sort button (by distance / by wins) to the front like the draw tabs, but there the swap arrow appears in the same spot once it's unlocked, so keeping it at the end was right.

While I was at it, I renamed the "All" tab to "All draws" and changed the heading above the list (text like "This draw's first-prize retailers") from a faded colour to a darker one.

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-4/period-tabs-before-after.webp" alt="The period tabs, 1.1.0 on top and 1.1.2 below" width="900" height="452" loading="lazy" style="margin-inline: auto" />
  <figcaption>The period tabs in 1.1.0 (top) and 1.1.2 (bottom). Locked segments show a padlock and dimmed text, "All" became "All draws", and the heading above is darker.</figcaption>
</figure>

### Turning the unfolded Duo upright

One more thing came up while taking the screenshots. Turn the unfolded Duo upright and the screen becomes 924×1314. Since the width is over 600, the app treated it as a wide screen and stood the list up on the left, but the panel was too narrow and the text got cut off.

My first thought was to block rotation. But even with only portrait allowed in Info.plist, the Duo just rotated anyway. On a device whose size changes, the app has to cope with the new size. So instead of blocking it, I made the app cope. The wide layout with the list on the left is now used only on screens at least 600 wide that are also wider than they are tall; tall screens float the list at the bottom, like on an iPhone.

> Lesson: put off a known bug until "later" and you'll meet it again after uploading. This time it cost me an extra version.

## Wrapping up

These two versions don't have a single new feature. But put the 1.1.0 screenshots next to the new ones and the difference is quite big. The card fills the width, the buttons sit where your hand reaches, and locked segments show a padlock. None of it makes a feature list, but I think these are the things people using the app notice first.

The Duo has three screens to get right: folded, unfolded, and unfolded and turned upright. That's why it took so much work this time.

_This post was written with AI's help, based on notes I kept during development._

***

[_Check out Lotto 1pan_](/en/apps/lotto-1pan/#features)

_We can't pick your numbers for you, but we'll definitely find you the nearest first-prize retailer - Lotto 1pan_

_This post was translated from the Korean original with AI._
