---
title: "Why my iOS widget couldn't get a location: it wasn't the Always permission"
excerpt: "What I ran into over the updates since the first release (1.0.0). The highlight, I'd say, is my wild goose chase over the widget's location."
image: '~/assets/images/lotto-1pan-dev-note-2-thumbnail-en.jpg'
publishDate: "2026.08.09"
author: ''
draft: false
lang: en
translationKey: lotto-1pan-dev-note-2
---

## 1.0.1 — Embarrassing bugs right after launch

The first thing I learned right after the first release was, honestly, a few embarrassing bugs.

* **It shipped with English as the primary language.** The app only supports Korean, but I uploaded it as English by mistake, so the App Store listing got stamped with "EN". Nothing broke, but it taught me to be careful with this when making a multilingual app.
* **Draws got mixed up after 8 p.m. on Saturday.** Ticket sales for Lotto, Korea's national lottery, close at 20:00 on Saturday and the draw is at 20:35, but it took longer than that for the latest draw's data to come through the API. I'd built it to simply check the draw number and update once a newer draw showed up, so opening the app on a Saturday night showed empty data. After two weeks of repeated testing, I found that at certain times the API hands over an empty draw, so I changed it to skip the update when the draw number has gone up but the content is still empty.
* **The widget wasn't showing the distance properly.** I fixed that, and it turned out to be tied to the problem above as well. Then I wrongly assumed the feature was working fine. (I had no idea yet that this was the opening act of the long 1.0.3–1.0.4 saga.)

## 1.0.2 — Polishing the focusing and adding an update notice

Moving the map camera (focusing) is central to how usable this app is. SwiftUI's declarative `Map(position:)` alone wasn't enough, so I built a separate UIKit bridge (`MapFitView`) and called `MKMapView.setVisibleMapRect(edgePadding:)` directly. The especially tricky part was measuring the map's padding before and after the route card appears and recalculating it on the fly.

The problem was that switching tabs and tapping the list both touched the focusing, so tapping quickly made them collide. In the end, code went in that works around the edge cases with flags like `skipNextCameraFitOnRankChange`, and I'm still not happy with it when I look at it now. I plan to refactor it if the app gets more complex later.

One more: I fixed the map not focusing on the retailer when you tap the widget to launch the app from scratch (starting from the loading screen). It turned out the app skipped focusing while it was still loading.

When a new version comes out, the app now tells you about the update at launch (once a day, optional). It looks up the store version with the App Store lookup API and shows a notice if it's higher than the installed version.

## 1.0.3–1.0.4 — The widget's location not changing on refresh

This is where the real story starts. "The widget shows distances from where you are right now" is the whole reason this app exists, and it didn't work. The widget only used the location the app had last saved, so even after I moved and refreshed the widget, the distance stayed the same. The point of a widget is seeing things without opening the app, so it was basically useless. I kept using the app as I moved around, but since I usually opened the app before trying a refresh, the distance calculation looked like it was working.

What finally gave it away was refreshing for the first time in a while from somewhere far away: it didn't work at all. And because I badly misunderstood how location permission works for widgets, I spent the last few weeks fixing just this one bug.

Along the way to fixing it, I went digging in the wrong place three times.

### Act 1: "One line of NSWidgetWantsLocation"

At first I called `CLLocationManager.requestLocation()` directly inside the widget's AppIntent. It came back `nil` every time. I even fixed the issue where creating the manager on a background thread means the delegate callbacks never arrive, and it was still `nil`. Then I wrongly concluded that "widgets can't get a location with When In Use." That's what AI told me.

So at first I implemented `Always` permission plus background location monitoring. But when I installed and tried other apps with widgets that use location, theirs worked fine. I'd already updated everything, down to the App Review justification and the privacy policy, and in the end I rolled back all the work I'd done that first week.

I went back to treating it as a problem in my own code, and that's where I picked up a whole new misunderstanding. I figured the real cause was that the `NSWidgetWantsLocation` key was missing from the widget's Info.plist. Without it, iOS doesn't give the widget a location at all, so no matter how high I raised the permission, it wouldn't help.

So 1.0.3 shipped with this flag turned on. But refreshing the widget still didn't work.

> Lesson: before deciding "it can't be done," check the configuration keys in the official docs first. The cause was a single line, and trying to tear out the whole permission model was my biggest waste of time.

### Act 2: "Always really is required" (wrong)

I installed the version with `NSWidgetWantsLocation` turned on and used it for a week. Truth is, even at this stage I could see it only got a location while the app was briefly in the foreground.

At this point I was completely convinced it needed Always permission, and I ended up implementing Always once again and testing it. Of course, the Always version worked fine. But this permission still felt like too much. The Always idea was wrong too.

### Act 3: The hidden "While Using the App or Widgets" (the answer)

The real cause was that the permission on my test device was "While Using the App" (the older grant). Without the widget-specific sub-permission, `isAuthorizedForWidgetUpdates` was `false`, and that's why it hit a `timeout`. Testing with the wrong permission, I misread it as "doesn't work → needs Always."

When `NSWidgetWantsLocation` is on, iOS changes the location permission option to "While Using the App or Widgets". If you allow that, the widget gets a location with When In Use too (no Always needed). Once I switched to this permission, the `timeout` went away and `loc:OK` came back reliably.

So the final setup is:

* The widget requests the current location itself in `getTimeline` (`NSWidgetWantsLocation` + the "While Using the App or Widgets" permission). 100 m accuracy, with recent cached locations preferred, to keep timeouts to a minimum.
* Always, background location, the App Review justification and the background-location wording in the privacy policy are all gone.
* The app only provides UI for checking the permission and explaining how to set it.

> Lesson: don't decide "it works" from a single `loc:OK`. The root reason I went back and forth between A and B so many times was that each time, I drew a conclusion from "a single observation." Reproducing it with the conditions controlled (permission state, whether the app was in the foreground) was the answer.

### Act 4: Telling apart two permissions with the same value

Once I'd found the answer, a new problem showed up. The app's permission check UI couldn't tell "While Using the App" apart from "While Using the App or Widgets". Both are `CLAuthorizationStatus.authorizedWhenInUse` (value 4), exactly the same value. Even when a user had only turned on "While Using the App", the UI said "Permission granted," and the widget still didn't work, with no way of knowing why.

The only signal that separates the two wasn't `authorizationStatus` but `CLLocationManager.isAuthorizedForWidgetUpdates`. So:

* when the app saves the permission, it reads this value too and tracks it separately,
* the settings sheet decides "granted / not granted" based on this value, so it correctly shows "While Using the App only (not shown on the widget)" and explains how to change it,
* and the widget's guard now checks `isAuthorizedForWidgetUpdates`, so if the permission is only "While Using the App" it exits right away and avoids the 8-second timeout.

> Lesson: an iOS permission isn't fully described by one enum value. Don't lump it all together as "Permission granted" for the user; show the conditions under which the feature actually works. Inside the same "While Using the App" state there's a hidden widget sub-permission, and you can only check it through a separate API.

### Other things I fixed along the way

* **2nd and 3rd prizes not showing on the widget**: loading the 2nd- and 3rd-prize data was tied to the in-app ad lock. I split it so the data always loads regardless of the lock, and only the in-app display stays locked. (The widget shows them regardless of ads.)
* **Distances showing for an online seller**: the "Donghaeng Lottery" (동행복권, online-only) seller is now excluded at the step where candidates are saved. I also moved the check for online sellers into one place, `LotteryStore.isOnlineSeller`.
* **Mismatched draw display**: before a new draw was announced, the list showed the previous draw while only the draw number at the top showed the latest one. I fixed it so the list and the draw display match.
* **Added a permission settings button**: I found out that changing permission settings after the first install is a real hassle and hard to figure out. So I added a settings button that makes changing the permission easy.

## Wrapping up

The widget location problem I flip-flopped on three times ended up teaching me one thing: the cause of "it doesn't work" can be my test environment, not the code. Before tearing up a design, I've decided to make a habit of controlling the conditions and reproducing the problem first. I'm going to remember this one as one of the big prices you pay as a beginner.

***

[_Check out Lotto 1pan_](/en/apps/lotto-1pan/#features)

_We can't pick your numbers for you, but we'll definitely find you the nearest first-prize retailer - Lotto 1pan_

_This post was translated from the Korean original with AI._
