---
title: 'Lotto 1pan 1.1.0 retrospective: I removed the third-prize data and kept only first prize'
excerpt: "You can now see first-prize retailers from the last 5 draws, the last 10, or every draw, and I rebuilt almost every screen for iOS 26's Liquid Glass. I start with how I found out along the way that 1.0's third-prize data wasn't accurate."
image: '~/assets/images/lotto-1pan-dev-note-3-thumbnail-en.jpg'
publishDate: 2026-12-19T07:00:00.000Z
author: ''
draft: false
lang: en
translationKey: lotto-1pan-dev-note-3
---

I released 1.0.4 in early August. After working on 1.1.0 for more than four months since then, I uploaded it to App Store Connect in the early hours of December 19.

1.0 was an app that showed only the nearest of this draw's first-prize retailers. In 1.1.0 you can also see first-prize retailers from the last 5 draws, the last 10, or every draw, and I built a new pipeline that collects that data every week. The map, list, route and widget were almost all rebuilt to match iOS 26's Liquid Glass design. And I removed second- and third-prize information from the app. That's where I want to start.

## 1.0's third-prize data wasn't accurate

1.0 had 1st, 2nd and 3rd prize tabs, and 2nd and 3rd opened when you watched an ad. That unlock was the app's whole ad revenue model.

When I collected the data properly this time and checked, it turned out that Dong Hang Lottery, which runs Korea's Lotto, doesn't publish third-prize retailers. If you query with the rank set to 3, you don't get third prize; you get first and second mixed together. So 1.0's "3rd" tab never held accurate third-prize retailer information. I shipped it without knowing that and left it as it was all the way to 1.0.4.

When I built 1.0, the AI built the feature as if third-prize data existed, and I never checked it myself. During this round of work the AI made the same mistake once more, and only then did I ask "So there really is no third-prize data?" and check.

I was really disappointed in myself. This is information shown to users, and I had never once checked where it came from or whether it was right. I didn't know enough, left it all to the AI, and shipped it anyway.

So I decided to keep collecting the data but show only the reliable first prize in the app. Second-prize data keeps piling up in a private repository, and the app shows only first prize. "Lotto 1pan" is short for the Korean "find a Lotto first-prize retailer", so the app now fits its name better too. Period tabs (This draw / Last 5 / Last 10 / All) took the place of the rank tabs, and the ad unlock moved from 2nd and 3rd prize to the period tabs.

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-3/home-before-after.webp" alt="1.0 home screen on the left, 1.1.0 home screen on the right" width="600" height="632" loading="lazy" style="margin-inline: auto" />
  <figcaption>The home screen in 1.0 (draw 1232) on the left and in 1.1.0 (draw 1254) on the right. The app is in Korean. In 1.0 the 2nd and 3rd prize tabs had padlocks.</figcaption>
</figure>

> Lesson: even if the AI built a feature, I check where the data on screen comes from myself. I'm the one who presses the release button.

## I wanted to show the all-time lucky stores

It started in late October. 1.0 only showed the last draw's first-prize retailers, but what people often look for are "lucky stores", the ones that have sold first prize many times. Showing those needed data from every past draw.

These are the things I decided first.

* Lucky stores are shown with period tabs, not a toggle.
* Closed stores are left out. What matters most is whether you can go there and buy a ticket now.
* If you open the app after a long break, the draws in between went missing. I solved it by having the app not build up data itself but download a finished file kept on a server (a public repository).
* This draw is free, and the last 5, last 10 and all draws open when you watch a rewarded ad. It was one day at first, and I raised it to three. I expect that to work out at about two ads a week.
* The banner stays. I built a "remove banner" feature and then deleted it.

## Giving up on Android got me a data pipeline

In early December I asked what it would take to make an Android version. After hearing the answer, it was way too much work, so I shelved it.

But a useful idea came out of that conversation. If the data lives outside the app, any platform can use the same file later. So I decided to put JSON on the soleprizestudio GitHub. I split it into two repositories.

* **Private `lotto1pan-data`**: stores Dong Hang Lottery's raw responses as they are (both first and second prize). I also made human-readable tables there; the app doesn't use them, they're for checking the collected results by eye.
* **Public `lotto1pan-public`**: publishes only the `stores.json` file the app uses, through GitHub Pages.

The idea was to keep the raw data private and publish only the shape the app needs. GitHub Actions does the collecting. Scheduling it on my Mac also came up, but I didn't want anything depending on my Mac, so I said no.

The app downloads the public file, and it also carries a copy of the same file inside, so something shows right away when there's no internet or on first launch. Just before release I swapped in the latest file, which goes up to draw 1254. If the public file is late to update, the app fetches this draw from Dong Hang Lottery directly, once. That part wasn't working properly on December 12, so I fixed it.

## I sent requests one second apart and got blocked

This is where working with the AI burned me the most.

Dong Hang Lottery has no official public API. I called the address its website uses to look up winning retailers. Retailer winning data goes back to draw 262, so the collection covers draw 262 to the latest draw.

At first the AI sent a request every second. About 280 requests in, my home IP got blocked, and it was only lifted more than an hour later. I gave it an earful: who sends 280 requests one second apart? It should have gone much slower.

I also tried fetching everything in one go from GitHub Actions, but it got blocked after one to three requests. The first request always went through, though. So I split the job.

* Everything from the past (about 990 draws) was fetched just once, slowly, from my Mac at home, 30 seconds apart. It finished on December 4.
* After that, each week's new draw is fetched by GitHub Actions with a single request per run.

I decided not to dodge the block by changing IPs or the request's user agent.

I also tidied up the collection schedule. At first it ran on weekdays too, but there's no reason to run on weekdays. Now it runs in a burst from Saturday night after the draw to early Sunday morning, and once this draw is fully in, it doesn't fetch again that week.

> Lesson: when you pull data from someone else's server, go slow from the start. Once you're blocked, every plan after that changes.

## Why does "this draw" show all-time counts?

I decided to show "first prize N times" for each period. The rule I set was: for this draw, the number of first prizes in this draw; for a longer period, the total over that period.

But the AI, figuring "it'll be 1 for everyone in this draw anyway", changed it on its own to show all-time counts. In reality a single store can sell several first-prize tickets in one draw. In draw 1254, '부잉이로또명당' in Gwangju, Gyeonggi, sold five first-prize tickets (you can see it in the iPhone Duo screen below). I asked whether it had actually understood what I said, and had it fixed to exactly that.

For the same reason I reverted an attempt to block sorting with "sorting by wins means nothing for this draw". There are definitely stores with more first prizes, so you should be able to sort by wins for this draw too.

## How do you filter out stores that closed?

Dong Hang Lottery's winning-store response includes the store's status (open/closed) at the moment you fetch it. So when I first fetched everything, I could filter out the closed ones. Of the 4,642 stores that had ever sold first prize, 1,347 were closed, and the 3,295 still open went into the app (as of draw 1254).

The problem is that past draws, once fetched, are never fetched again. There's no way to know about a store that closed after that.

The AI's explanations went back and forth here, and the conversation got tangled for a long time. It lumped things together as "as of December 3" or spoke without checking the data. The key point I pinned down was this: getting winning data and checking for closures are separate jobs, and to know about closures you have to query past draws again.

So this is what I settled on.

* The last 10 draws, which is what the app shows by default, are fetched again every week so closures are filtered accurately. Each collection run fetches first prize for the previous 9 draws one more time.
* The All tab carries a notice: "Stores that won long ago may have closed. Check in a map app before you go."

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-3/all-rounds-by-wins.webp" alt="All draws sorted by number of wins" width="300" height="652" loading="lazy" style="margin-inline: auto" />
  <figcaption>All draws, sorted by wins. The closure notice sits at the top of the list; first place is online sales (138 first prizes) and second is '스파' in Nowon (54).</figcaption>
</figure>

> Lesson: before talking about the data, first look at what's actually in the repository.

## The map and the pins

The map always zooms so that "the 5 stores nearest to you" fit in.

At first the pins changed colour the luckier a store was. I thought the luckier the store, the closer to gold and the bigger the pin should be so it catches your eye, but with different colours it actually looked kind of tacky. So I settled on size steps.

* 1–4 wins: small
* 5–9 wins: a bit bigger
* 10 or more: bigger still, with a shining rim

Inside the pin head I put the number of first prizes in white. To get a Liquid Glass feel I made a few glass pin mockups, but in dark mode they went murky olive. In the end, a glassy sheen over opaque gold worked best.

With lots of pins you don't know where to look. So I made only some of them stand out.

* Sorted by wins: the top 5 by first prizes among the pins currently visible on the map
* Sorted by distance: the 5 nearest

At first I picked the top stores nationwide, and every pin in the neighbourhood faded out. I switched to the area visible on screen. When pins overlap, the highlighted one gets the tap first.

Online retailers such as Dong Hang Lottery's internet sales have no location, so they don't appear on the map and you only see their counts in the list. There's no address, and tapping one gives no directions. Yet across all draws it's number one, with 138 first prizes.

## A floating list, borrowed from Apple Maps

1.0 split the screen 58% map, 42% list. But this app's appeal is a wide map. Looking at Apple Maps, I saw the list could be folded small and was designed in Liquid Glass. So I turned the list into a glass panel floating over the map that you drag between three heights: small, medium and large.

I got stuck in plenty of places.

* The panel's bottom corners were less rounded than the iPhone's screen corners, which looked off. I matched the device's corner curve with iOS 26's `ConcentricRectangle` (a public API). This is also when it came up that using the private API (`_displayCornerRadius`) is risky in App Review.
* Folding and unfolding the panel made the map jump back to its starting position, because SwiftUI's `Map` reapplies its position whenever the map's safe area changes. I fixed it by pinning the map's padding to the medium height.
* The map was fitting too wide. The panel's height was being counted twice in the padding.
* On the Pro Max the panel seemed to float slightly, so I changed how it's attached to the bottom of the screen.
* There were also times when dragging the list didn't work (the swipe-up to expand took the gesture first) and when the period tabs got cut off.

For the period tabs I made my own Liquid Glass chips, but the red seemed to bleed and it looked off. In the end I switched to the iOS 26 system segmented control. It slides across with a swoosh, like the route options in Apple Maps. The catch is that I couldn't put a padlock on the locked segments, because the system strips it out.

The banner sits before the fourth row of the list. I tried pulling it up before the third, but put it back. I use this app too, so I wanted the first three stores to stay on top. Each row in the list is itself tappable, so I was also worried the banner might look like it was baiting a tap.

## The route card and directions

1.0's route screen had the walking time, the driving time and three map app icons (Apple Maps, Naver, Kakao) on one line. Numbers like "208 min on foot" were shown as they were.

The 1.1.0 route card changed like this.

* The store name, travel time and distance are on one card.
* Pick walking or driving with a segmented control, and the route line on the map changes too.
* If the walk is over 30 minutes, driving is selected from the start.
* Times read naturally, like "1 hr 5 min".
* There's a single Directions button. Pick a directions app (Apple Maps, Naver Map or KakaoMap) in Settings (the gear), and that app opens straight away.

I also fixed a bug where opening directions in Apple Maps gave a driving route even if you'd chosen walking. Now it opens with the travel mode set.

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-3/route-before-after.webp" alt="1.0 route screen on the left, 1.1.0 route card on the right" width="600" height="632" loading="lazy" style="margin-inline: auto" />
  <figcaption>The 1.0 route screen on the left and the 1.1.0 route card on the right. While the route card is up, the list panel folds down small.</figcaption>
</figure>

I also looked into putting the Naver and Kakao logos on the buttons. Kakao's official icon could be used, but Naver's brand guidelines have a clause banning gambling-related use. Under Korean law, lotteries are classed as a speculative industry. It isn't a gambling app, and it wasn't even reviewed as gambling in App Review, so I wondered why I couldn't use it. I went as far as writing an enquiry to send to Naver, but in the end I decided to keep the text menu as it is.

## A widget you'd want on your Home Screen

The widget had to be pretty enough that you'd want it on your Home Screen. The first mockup was a blue gradient, which was too much. I like designs that look like Apple's own widgets.

These are the things I refined after that.

* I removed the 1, 2, 3 medals. They were confusing.
* I removed the distance bars too. They weren't intuitive.
* I tidied up the large widget, where the information sagged to the bottom, and added the number of first prizes in this draw.
* Gold text looked dull in light mode, so I stopped using gold for text.
* The distance is large now, with the store name moved below it.

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-3/widget-before-after.webp" alt="1.0 medium widget above, 1.1.0 medium widget below" width="560" height="542" loading="lazy" style="margin-inline: auto" />
  <figcaption>The medium widget in 1.0 (top) and 1.1.0 (bottom).</figcaption>
</figure>

On December 12 I caught a widget refresh bug. Tapping refresh took ages, and the widget couldn't be tapped in the meantime. The request limit the app and widget shared and a long wait time were tangled together. I fixed it by cutting the widget's requests and location wait short.

As a bonus, I now have a script that reuses the widget design to make a promotional image for social media every week ("Which first-prize retailer is closest to Gangnam Station?").

## iPhone Duo

On October 23 the foldable iPhone, the iPhone Duo, came out. It felt right to support it. Simply stretching the list across the wide inner screen looked awkward, so on the inner screen the list panel sits on the left and the map on the right, side by side. The outer screen uses the same layout as an iPhone.

When I tried to create a Duo simulator I got "Incompatible device" and had to download a new iOS runtime. I also fixed the panel overlapping the status bar on wide screens.

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-3/duo-inner.webp" alt="iPhone Duo inner screen with the list on the left and the map on the right" width="1200" height="844" loading="lazy" />
  <figcaption>The iPhone Duo inner screen. '부잉이로또명당', at the top of the list, sold five first-prize tickets this draw.</figcaption>
</figure>

## Finishing touches

The launch screen used to show the words "로또 1판" (Lotto 1pan) shrinking. I changed it to two lines, "Find the nearest Lotto first-prize retailer / Lotto 1pan". I tried "1pan" in red, but it looked odd, so I left it white.

For dark mode I aimed for something clean and easy to read like Apple's own apps, yet pretty enough that you want to use it. I checked the colours of the pins, the route card and the settings button one by one. The settings button looked faded only because its icon colour was set to `.secondary`.

I made new App Store screenshots too.

* The required size now turned out to be the 6.3-inch class (1206×2622), not 6.9-inch.
* There are separate sizes for the Duo's outer and inner screens as well. They're optional for now, and the notice says they're due to become required from April 2027.
* I took the raw screens without captions in the simulator with the location pinned to Apple Korea, then composited them in a plain Apple style with large text above and the screen below.

<figure>
  <img src="/images/posts/lotto-1pan-dev-note-3/appstore-screenshots.webp" alt="Four App Store screenshots of Lotto 1pan 1.1.0" width="1408" height="748" loading="lazy" />
  <figcaption>The 1.1.0 App Store screenshots.</figcaption>
</figure>

This time I did everything from archiving to uploading to App Store Connect with terminal commands. It got stuck once because no developer account was signed in to Xcode, and after signing in it went straight up. I uploaded 1.1.0 (16) at 2:24 a.m. on December 19.

## Wrapping up

In part 2 there was a line where I did something "because that's what the AI told me". Similar things happened several times this time too.

1. **I check the data that goes on screen.** Third-prize retailers aren't published, yet 1.0 shipped showing inaccurate third-prize information. That's on me for leaving it to the AI and not checking, and it's the part I'm most disappointed in myself about.
2. **Go slow on someone else's server.** After getting blocked at one request a second, I moved to 30 seconds apart and one request a week.
3. **Have it build exactly what I said.** The AI turned "this draw" into all-time counts.
4. **Don't let it explain by guessing.** Its explanations of closure data went back and forth, and the conversation got tangled for a long time.

On the other hand, plenty got done thanks to the AI: designing the data pipeline, setting up the Duo simulator, researching screenshot sizes and uploading from the terminal, all things that would have taken me a long time alone.

In the end, the thread running through 1.1.0 was "show only accurate information". Keeping only first prize, rechecking the last 10 draws every week and adding the notice to the All tab all came from that.

_This post was written with AI's help, based on notes I kept during development._

***

[_Check out Lotto 1pan_](/en/apps/lotto-1pan/#features)

_We can't pick your numbers for you, but we'll definitely find you the nearest first-prize retailer - Lotto 1pan_

_This post was translated from the Korean original with AI._
