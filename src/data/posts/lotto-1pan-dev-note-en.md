---
title: "I made Lotto 1pan, an odd lottery app that doesn't pick your numbers"
excerpt: "Why I cut the number generator, and what I learned for the first time getting the app through review and release."
image: '~/assets/images/lotto-1pan-dev-note-thumbnail-en.jpg'
publishDate: 2026-07-25T08:45:00.000Z
author: ''
draft: false
lang: en
translationKey: lotto-1pan-dev-note
---

## It started as an all-in-one lottery app

The original idea was much bigger. Automatic number generation, finding retailers on a map, looking up past winning numbers, even a fun extra where a 3D physics simulation draws the numbers... I wanted to build an all-in-one app with every feature you'd expect from a lottery app (for Lotto 6/45, Korea's national lottery).

But once I picked the features apart one by one, the market was already full of well-made apps for number generation and winning-number lookups. There was no reason to throw one more into that race. Instead, I decided to focus on the one feature that bugged me most when I used those apps myself.

> ### **Finding the nearest retailer that sold a first-prize ticket, on a map.**

So I dropped number generation entirely and decided to make an app with nothing but a map. I named it "Lotto 1pan", short for "로또 1등 판매점 찾기", Korean for "find a Lotto first-prize retailer" ("1" for first prize, "pan" from *panmaejeom*, the word for retailer).

## What picking MapKit decided for me

Choosing a map SDK turned out to be a bigger fork in the road than I expected. The Korean map SDKs (KakaoMap, Naver Map) switch to paid once usage passes a certain threshold, and I never meant for this app to keep people around for long. The goal was for someone to open the map for a moment, quickly check the nearest retailer and leave, and I figured that with so little time spent in the app, ad revenue wouldn't cover a paid SDK. So I went with Apple MapKit, which is free.

That choice led to another one. The project had actually started out in Flutter, but native was the better bet for using MapKit properly. So I gave up on Flutter and switched to a native SwiftUI app, which effectively made it iOS-only. I figured I'd probably be the only one using it anyway, so it wasn't a hard decision.

The rest of the map spec was fairly simple. I set bounds so the camera can't leave South Korea, turned off all the default map controls and built just a current-location button myself. The screen is split 58% map and 42% list. I picked that ratio because about three retailers showing in the list felt just right.

## The feature I spent the most time on: focusing

Surprisingly, the part that took the most work was "how far to zoom the map, and centered on what." The declarative camera that SwiftUI's `Map` gives you (`position:`) couldn't get the precision I wanted, so I ended up writing a separate UIKit bridge (`MapFitView`) that calls `setVisibleMapRect(edgePadding:)` directly on the actual `MKMapView`.

I made a mistake here at first. I worked out the map padding without subtracting the space taken by the safe area and the list panel at the bottom. As a result, pins kept getting hidden behind the list cards, or the center of the screen was slightly off. I even had to build a separate debug overlay so I could tune things while checking the coordinates and padding values by eye. It's still in the code, dead behind `#if DEBUG && false`. If I ever get around to cleaning up this map-fitting logic, I plan to pull it back out.

## The tab menu and the list kept stepping on each other's toes

The "All / 1st / 2nd / 3rd" filter isn't a `TabView`. It's a custom tab bar of horizontally scrolling chips I built myself. The problem was that switching the filter and tapping a retailer in the list shared the same side effect: "refit the camera." Changing the filter should refit the camera to the newly selected rank, and tapping a retailer should refit it around the route. The two clashed, and the camera would jump at moments I didn't want it to.

I wanted to separate them cleanly, but it didn't work out. In the end I patched it with a flag, `skipNextCameraFitOnRankChange`, that skips the side effect only in specific situations (like when the app is opened from a deep link). There was probably a cleaner way to solve it structurally, and it's still a part I'm not happy with.

## With the widget, the question was how often to refresh

The widget has to work without opening the app, so the app and the widget share the nearest-retailer data through an App Group. If it's still the same weekly draw, it doesn't call the API again. It just re-sorts the saved candidates by location, and only fetches everything again when the draw changes.

I put a 10-minute cooldown on the manual refresh button, but honestly there wasn't a clear reason behind it. It was closer to a vague hunch that letting people tap it endlessly probably wouldn't be great for the battery. Winning-retailer info isn't data that changes often, so I figured 10 minutes was plenty, but I'll have to keep watching to see how actual users feel about it.

Another hassle: the widget extension runs in a process completely separate from the main app, so even data that looks identical needed its own type definitions. The app's `LotteryStore`/`WidgetCandidate` and the widget's `StoreRaw`/`Candidate` have the same structure but separate names and definitions, which felt a little ironic.

And even though I shipped it with the refresh feature, there's still a bug where the distance isn't calculated correctly. AI had told me that widgets can use location too, so I didn't question it much and kept going. It turns out widgets seem to need a separate implementation. I'm studying how to build it now.

## Things I learned for the first time going through review and release

Finishing an app and getting it onto the store turned out to be completely different kinds of work.

* **The build number has to go up with every upload.** Even if the version stays the same, uploading a new build to App Store Connect required increasing the build number.
* **The version number goes up after review is over.** You can't reuse a version number that has already passed review and been released.
* **I once shipped with the language setting set to English by mistake.** The app itself only supports Korean, so functionally nothing was wrong, but the App Store listing showed "EN". If I make a multilingual app next time, I need to pay more attention to this.
  * Even if your App Store Connect info is in Korean, if the app's supported language is set to English, it shows up as EN.
* **With AdMob, verifying the ad account takes a while even after the app is on the store.** For me it felt like about a day. There was no need to panic when ads didn't show up right after release.
  * iOS has a setting that stops apps from tracking you, and I had mistakenly thought it blocked ads themselves. I always keep tracking blocked and had already seen ads show up in other apps, and yet I didn't realize that in my own app it had nothing to do with whether ads appear.
  * So even during development, for about a week, I thought ads weren't showing because of that tracking setting.
  * The bottom line: ads show up just fine with tracking blocked. Once the time it takes AdMob to verify the app had passed, ads have been showing without any problems.

## Marketing screenshots were a whole other project

Getting the App Store screenshots ready felt like a separate little project, almost more than building the app itself. While searching the web, I found out that Claude Code skills could help.

* [ios-marketing-capture](https://github.com/ParthJadhav/ios-marketing-capture), which automatically builds and runs the app in the simulator and captures the screens
* [app-store-screenshots](https://github.com/ParthJadhav/app-store-screenshots), which puts a phone mockup, headline and background on those screens and exports them as marketing images.

I wanted to use real retailer data as is, so I pinned the simulator's location to the coordinates of Apple Korea (in Gangnam, Seoul) and captured from there. No need to plant fake data: the real retailers returned by the actual API showed up on the map. A few things did trip me up in places I didn't expect, though.

* **The map zoom (route fitting) animation didn't work when triggered from code.** If I called `selectStore`/`showRoute` directly in code and captured, the map didn't zoom in. It only happened when I actually tapped the screen. In the end, I left the simulator running, tapped that one screen myself, and shot it separately with `xcrun simctl io <device> screenshot`.
* **The widget runs in a separate process, so I couldn't capture it directly.** The widget view lives in an extension target separate from the main app, so the capture code couldn't just use it. Pulling the widget source into the main target would drag that code into the Release build too, so I solved it by building a new DEBUG-only mini renderer that reads the same shared data (App Group) as the widget.
  * The AI did the rendering and took the screenshots on its own.
* **The Next.js screenshot editor kept returning 404s.** It turned out that because the default macOS file system is case-insensitive, the `app/` router folder Next.js looks for was colliding with the Swift project's `App/` folder. It only worked after I moved the editor into its own subfolder (`screenshot-studio/`).
* **The map attribution ("Legal") kept showing up in English in the simulator.** I switched the simulator's system language to Korean and even rebooted it, but MapKit's copyright link alone stayed stuck in English. It looks like a limitation of the simulator environment.
  * On a real device it showed up in Korean just fine.
* **The size slots confused me for a bit when uploading to App Store Connect.** When I tried to put images made for 6.9-inch (1320×2868) into the 6.5-inch slot, I got an error along the lines of "must be 1242×2688 or 1284×2778." That's when I learned there are separate upload slots for each size.
  * When I uploaded only the 6.9-inch images, it fit them to the other sizes automatically.

## Wrapping up

This app is what got me to join the Apple Developer Program, and it made me feel a bit like a real app developer. I finished it mostly with AI's help, but I think I might be able to build more apps I need from here on. What will I make next? I don't know yet!

***

[_Check out Lotto 1pan_](/en/apps/lotto-1pan/#features)

_We can't pick your numbers for you, but we'll definitely find you the nearest first-prize retailer - Lotto 1pan_

_This post was translated from the Korean original with AI._
