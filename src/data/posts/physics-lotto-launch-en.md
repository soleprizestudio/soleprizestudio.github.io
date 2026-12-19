---
title: 'A lottery machine that rolls balls instead of random numbers'
excerpt: 'Air blown into a glass drum mixes the balls, which are then drawn up one at a time. In this lottery machine, a physics simulation picks the numbers.'
image: '~/assets/images/physics-lotto-launch-thumbnail-en.jpg'
publishDate: '2026.08.28'
author: ''
draft: false
lang: en
translationKey: physics-lotto-launch
---

There are already plenty of apps that pick lottery numbers for you. You press a button and get six random numbers. But that always felt a bit flat to me. If you watch a real televised draw, the balls get blown around and mixed inside a clear drum. Then they get sucked up one at a time, and those become the results. That process is the fun part, so just tossing out the result felt like a letdown. So I went all the way and decided to draw the numbers by rolling balls.

https://soleprizestudio.github.io/physics-lotto/

## Physics picks the numbers

This app has no code that picks six numbers from 1 to 45 (the format of Lotto 6/45, Korea's national lottery). Instead, 45 balls knock into each other inside a glass drum under gravity, wind and turbulence. The moment the gate at the top opens, whichever ball rides the airflow up through the hole is the result, just like that. It works on the same principle as a real lottery machine. Even a tiny difference in where the balls start out leads to a completely different result.

Some games, like US Powerball, use a separate set of balls apart from the main numbers. For those, trapdoors in the floor open partway through to empty out every ball, then a new set in a different color is poured in and the draw continues. That's how I fit in the rules for 44 lottery games from around the world, and the UI detects your browser language and switches to one of 19 languages.

## Save it as a PNG, then buy with your own numbers

There was one feature I really wanted to include: saving the drawn numbers as a PNG image.

The store can already give you random numbers (a quick pick). The reason to bother drawing numbers in an app is the fun of "buying with numbers I picked." To do that, you have to carry those numbers to the store. So I made the draw results pile up as a history that you can save together as a single image. On a phone, it goes straight into your photo library through the share sheet. At the store, just open the photo once and fill in the play slip by hand.

## Tech stack

- Three.js + Vite — the glass drum uses a transmission material, and the numbers on the balls are drawn on a canvas and applied as textures.
- The physics engine is my own. I didn't use any external physics library. It uses semi-implicit Euler integration with 4 substeps and sphere-to-sphere collisions (restitution, friction and induced spin), and the drum's wall, floor and ceiling are handled analytically. The wind is a combination of a central upward jet + circulation + vortices + turbulence, and when the gate opens, a suction cone forms at the top center.
- Synthesized WebAudio sound — the balls clacking together, the wind, even the suction sound are all synthesized in code, with no sound effect files.
- Deployed on GitHub Pages. It's a static site, so there are no server costs.

It's a simulator for fun and has nothing to do with your actual odds of winning. Still, watching the balls mix and then come up one at a time is definitely more fun.

I've put the full feature list on the app's page.

[Physics Lotto](/en/apps/physics-lotto)

_This post was translated from the Korean original with AI._
