---
title: "What's new in Godot 4.8"
excerpt: 'Godot 4.8 came out on December 10, 2026. Here are the new features most worth knowing about if you make games on your own.'
image: '~/assets/images/godot-4-8-thumbnail-en.jpg'
publishDate: '2026.12.18'
author: ''
draft: false
lang: en
translationKey: godot-4-8-new-features
---

Godot 4.8 was released as a stable version on December 10, 2026. Rather than one headline feature, this release pulls a lot of things into the engine that people used to build themselves or find a plugin for.

The official release page is long, so this post picks out the changes a solo developer is most likely to notice. The full list is on the official page linked at the end.

## Things you can use right away

### Trail3D

There is now a built-in node for afterimage effects like a sword swipe or a missile's tail. You can choose whether the trail's length is set by time or by distance, and there is a billboard mode that keeps it facing the camera plus an option to pin texture coordinates to world space. If you want a different look, put your own Spatial Shader on it.

<figure>
  <img src="/images/posts/godot-4-8/trail3d.webp" alt="A sword swing leaving a Trail3D trail" width="800" height="450" loading="lazy" />
  <figcaption>A sword trail made with a single Trail3D node. All images in this post are captures of sample scenes I had AI build in Godot 4.8.</figcaption>
</figure>

### Sound effects in themes

Themes can now set the sounds UI controls make when a button is pressed or a tab is switched. That removes the code that wired a signal on every UI node just to play a sound. Use an AudioStreamRandomizer to vary the sound a little on each press, or override the theme on a single node to give it a different sound.

### Texture streaming

Textures load and unload mipmap levels depending on their distance from the camera, staying within a memory budget you set. It helps when a growing 3D scene runs short of video memory. It only works in the Forward+ and Mobile renderers, and you turn it on with **Rendering > Textures > Streaming > Enabled** in the project settings.

### VisualShader node groups

In the visual shader editor, select several nodes, right-click and choose Make Node Group to bundle them into one. Node combinations you use often become reusable.

### Fuzzy search API

The fuzzy search the editor already uses in places like Quick Open is now available to game code. If you are building a screen that should find things despite a typo, like an item list or a settings search, you no longer have to write it yourself.

## Editor

The most visible change is to the 2D, 3D and Script screens. They now behave like regular docks, so you can pull them out into their own window or close them. With two monitors, you can keep the 3D view on one and your scripts on the other. Plugins that add a main screen the old way still work.

You can also rename a variable or class across scripts in one go. It is marked experimental, though, and the official page advises double-checking the result. It is worth looking over what changed before you commit.

Smaller things that got easier:

- Run a scene straight from its right-click menu in the FileSystem dock
- Use `*` and `?` wildcards when searching the FileSystem dock
- Move and resize 2D nodes from the editor while the game is running
- Preview replacements in Find in Files before applying them
- Run the upgrade tool from the Project Manager when opening a project in a new version
- New projects run the game embedded in the editor by default (existing projects keep their setting)

## Mobile and localization

- Long press: InputEventScreenTouch has a new `long_press` property, so the engine itself reports long presses on Android and iOS.
- Android SDK manager: installing and setting up the Android SDK and Java is handled inside the editor. That used to be the most tedious part of setting up an Android export for the first time.
- AAR export: export a project as an Android library (AAR) to embed it in another Android app.
- Auto-fitting font size: Label and RichTextLabel have a new option that resizes the text to fit, within a minimum and maximum size you set. It is especially useful for UI whose text length changes in translation.
- Pseudolocalization preview: the editor can swap your strings for deliberately longer fake text, so you can spot untranslated strings and text that overflows before translating.
- Plural forms: SpinBox gets Plural Format, which handles languages where the word changes with the number.
- Mobile screen readers: AccessKit-based screen reader support, which arrived on desktop first, now covers Android and iOS.

<figure>
  <img src="/images/posts/godot-4-8/label-autofit-en.webp" alt="Comparing boxes with and without auto-fit as pseudolocalization makes the text longer" width="900" height="225" loading="lazy" />
  <figcaption>Pseudolocalization stretching the text from 0% to 60% longer. The middle box cuts the text off, while the right box, with auto-fit on, shrinks the font to fit.</figcaption>
</figure>

## Rendering

- Decals now work in the Compatibility renderer too, which means decals in games exported to the web. You can use fewer of them at once, though.
- Directional Light gains Screen Space Contact Shadow.
- Multi-bounce ambient occlusion is on by default in new Forward+ projects. In existing projects, turn it on with **Rendering > Lights and Shadows > Multi Bounce Occlusion > Enabled**.
- LightmapGI has a new Specular Intensity, so directional lightmaps can show specular highlights. It works in every renderer.
- Mobile texture compression adds an ASTC 6x6 quality option and automatic quality selection.
- A camera that projects several layers at once arrives as an experimental feature. The official page mentions uses like portals, mirrors and switching between perspective and orthographic.

<figure>
  <img src="/images/posts/godot-4-8/contact-shadows-en.webp" alt="Shadows under objects with Contact Shadow off and on" width="800" height="450" loading="lazy" />
  <figcaption>The same sample scene with only Contact Shadow switched off and on. The shadow map resolution was lowered on purpose so the difference shows.</figcaption>
</figure>

## Physics and animation

- Space queries such as raycasts get a way to run without allocating new memory. The official page says some raycasts became more than 10 times faster. The existing methods still work.
- RigidBody2D and RigidBody3D gain `get_velocity_at_position()`, which gives the velocity at a specific point directly.
- Removing many child nodes at once is much faster. In the official measurements, removing 16,000 went from 3,134 ms to 14 ms.
- Animation gets Makima interpolation, which is smooth with less overshoot than cubic.

## XR

You can now build native visionOS apps for Apple Vision Pro, and there is support for XREAL Aura and the OpenXR Spatial Containers extension. XR exported to the web (WebXR) works again on Android XR, Pico, Apple Vision Pro and others.

## Before you upgrade

- C# needs .NET 10. The minimum went from .NET 8 to .NET 10. Visual Studio 2022 only supports up to .NET 9, so editing C# projects requires Visual Studio 2026.
- Some defaults only changed for new projects. Ignoring gamepad input while the window is unfocused and multi-bounce ambient occlusion are only on in new projects. If an upgraded project behaves differently, start there.
- SpinBox's prefix and suffix are deprecated. Moving to the new Format property is the way to go.
- Back up first. Even with the upgrade tool, keep a copy of your project and check the official migration guide for what changes.

## Sources

- [Godot 4.8 official release page](https://godotengine.org/releases/4.8/)
- [Upgrading to Godot 4.8 (migration guide)](https://docs.godotengine.org/en/4.8/tutorials/migrating/upgrading_to_godot_4.8.html)
- [Download Godot 4.8 (stable, December 10, 2026)](https://godotengine.org/download/archive/4.8-stable/)

_This post was put together with help from AI, translated from the Korean original with AI, and checked against the [official Godot documentation](https://godotengine.org/releases/4.8/). The images are captures of sample scenes I had AI build in Godot 4.8._
