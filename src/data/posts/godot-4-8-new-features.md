---
title: 'Godot 4.8에서 새로 생긴 것들'
excerpt: '2026년 12월 10일에 나온 Godot 4.8 새 기능을 혼자 게임 만드는 입장에서 쓸 만한 것 위주로 정리했습니다.'
category: '개발 지식'
tags:
  - Godot
  - 게임 엔진
image: '~/assets/images/godot-4-8-thumbnail.jpg'
publishDate: '2026.12.18'
author: ''
draft: false
---

고도(Godot) 엔진 4.8이 2026년 12월 10일에 정식으로 나왔습니다. 이번 버전에는 눈에 띄는 대표 기능 하나보다는, 그동안 직접 만들어 쓰거나 플러그인을 찾아야 했던 것들이 엔진 안으로 많이 들어왔습니다.

공식 릴리스 페이지가 꽤 길어서 혼자 게임을 만드는 입장에서 체감할 만한 것 위주로 추렸습니다. 전체 목록은 글 끝에 걸어둔 공식 페이지에서 볼 수 있습니다.

## 바로 써먹을 만한 것

### Trail3D

칼을 휘두를 때 남는 궤적이나 미사일 꼬리 같은 잔상 효과를 만드는 노드가 기본으로 들어왔습니다. 잔상이 남는 길이를 시간으로 정할지 거리로 정할지 고를 수 있습니다. 항상 카메라를 향하게 하는 빌보드 모드와 텍스처 좌표를 월드에 고정하는 옵션도 있습니다. 모양을 더 바꾸고 싶으면 직접 만든 Spatial Shader를 씌우면 됩니다.

<figure>
  <img src="/images/posts/godot-4-8/trail3d.webp" alt="Trail3D로 칼을 휘두를 때 궤적이 남는 모습" width="800" height="450" loading="lazy" />
  <figcaption>Trail3D 노드 하나로 만든 칼 궤적입니다. 이 글의 그림은 모두 AI를 시켜서 Godot 4.8로 샘플 장면을 만들어 캡처했습니다.</figcaption>
</figure>

### 테마에 효과음 넣기

버튼을 누르거나 탭을 바꿀 때 나는 소리를 테마에서 지정할 수 있게 됐습니다. UI 노드마다 시그널을 연결해서 소리를 재생하던 코드가 필요 없어집니다. AudioStreamRandomizer를 넣으면 누를 때마다 소리가 조금씩 달라지게 할 수 있고 특정 노드만 테마를 덮어써서 다른 소리를 낼 수도 있습니다.

### 텍스처 스트리밍

카메라와의 거리에 따라 텍스처의 밉맵 단계를 불러오고 내려서 정해둔 메모리 예산 안에 맞춥니다. 3D 장면이 커져서 비디오 메모리가 모자랄 때 도움이 됩니다. Forward+와 Mobile 렌더러에서만 되고 프로젝트 설정의 **Rendering > Textures > Streaming > Enabled**를 켜야 동작합니다.

### VisualShader 노드 그룹

비주얼 셰이더에서 노드 여러 개를 골라 우클릭한 뒤 Make Node Group을 누르면 하나로 묶입니다. 자주 쓰는 노드 조합을 다시 쓸 수 있습니다.

### 퍼지 검색 API

에디터의 빠른 열기 같은 곳에서 쓰던 퍼지 검색을 게임 코드에서도 쓸 수 있게 공개했습니다. 아이템 목록이나 설정 검색처럼 철자를 조금 틀려도 찾아줘야 하는 화면을 만들 때 직접 구현하지 않아도 됩니다.

## 에디터

눈에 띄게 바뀐 건 2D, 3D, Script 화면입니다. 이제 이 세 화면이 일반 독(dock)처럼 동작해서 떼어내 다른 창에 띄우거나 닫을 수 있습니다. 모니터가 두 대라면 한쪽에 3D 화면, 다른 쪽에 스크립트를 띄워두는 식으로 쓸 수 있습니다. 예전 방식으로 메인 화면을 추가하던 플러그인도 계속 동작합니다.

변수나 클래스 이름을 여러 스크립트에 걸쳐 한 번에 바꾸는 기능도 들어왔습니다. 다만 실험적 기능으로 표시돼 있고 공식 페이지에서도 결과를 다시 확인하라고 권합니다. 커밋하기 전에 바뀐 곳을 한 번 훑어보는 게 안전합니다.

그 밖에 소소하게 편해진 것들입니다.

- 파일 시스템에서 씬 파일을 우클릭해 바로 실행
- 파일 시스템 검색에서 `*`, `?` 와일드카드 사용
- 게임을 실행하는 중에도 에디터에서 2D 노드의 위치와 크기 조절
- 파일 찾아 바꾸기에서 바뀔 내용 미리보기
- 새 버전으로 프로젝트를 열 때 프로젝트 매니저에서 업그레이드 도구 실행
- 새 프로젝트는 실행한 게임이 에디터 안에 뜨는 게 기본값 (기존 프로젝트는 설정 그대로)

## 모바일과 다국어

- 길게 누르기: InputEventScreenTouch에 `long_press` 속성이 생겨서 Android와 iOS에서 길게 누르기를 엔진이 직접 알려줍니다.
- Android SDK 관리자: Android SDK와 Java 설치·설정을 에디터 안에서 처리합니다. 처음 Android 내보내기를 설정할 때 가장 번거롭던 부분입니다.
- AAR 내보내기: 프로젝트를 Android 라이브러리(AAR)로 내보내서 다른 Android 앱 안에 넣을 수 있습니다.
- 글자 크기 자동 맞춤: Label과 RichTextLabel에 최소·최대 크기를 정해두면 칸에 맞게 글자 크기를 조절하는 옵션이 생겼습니다. 번역하면서 문장 길이가 달라지는 UI에 특히 쓸모가 있습니다.
- Pseudolocalization 미리보기: 에디터에서 문자열을 일부러 더 긴 가짜 문장으로 바꿔 보여줍니다. 번역이 빠진 곳이나 글자가 넘치는 곳을 미리 찾을 수 있습니다. 한국어 에디터의 프로젝트 설정에는 '의사 현지화'라는 이름으로 나옵니다.
- 복수형 표기: SpinBox에 Plural Format이 생겨서 숫자에 따라 단어 형태가 바뀌는 언어도 처리할 수 있습니다.
- 모바일 스크린 리더: 데스크톱에 먼저 들어왔던 AccessKit 기반 스크린 리더 지원이 Android와 iOS로 넓어졌습니다.

<figure>
  <img src="/images/posts/godot-4-8/label-autofit.webp" alt="Pseudolocalization으로 문구가 길어질 때 자동 맞춤을 켠 칸과 끈 칸 비교" width="900" height="225" loading="lazy" />
  <figcaption>Pseudolocalization으로 문구 길이를 0%에서 60%까지 늘려봤습니다. 가운데 칸은 글자가 잘리고 자동 맞춤을 켠 오른쪽 칸은 글자 크기를 줄여 칸에 맞춥니다.</figcaption>
</figure>

## 렌더링

- Compatibility 렌더러에서도 데칼을 쓸 수 있습니다. 웹으로 내보내는 게임에서도 데칼이 된다는 뜻입니다. 대신 한 번에 쓸 수 있는 개수는 적습니다.
- Directional Light에 Screen Space Contact Shadow가 추가됐습니다.
- Forward+에서 여러 번 반사되는 앰비언트 오클루전이 새 프로젝트에 기본으로 켜집니다. 기존 프로젝트는 **Rendering > Lights and Shadows > Multi Bounce Occlusion > Enabled**에서 켤 수 있습니다.
- LightmapGI에 Specular Intensity가 생겨서 방향성 라이트맵에서도 반사광을 표현합니다. 모든 렌더러에서 됩니다.
- 모바일용 텍스처 압축에 ASTC 6x6 품질 옵션과 자동 품질 선택이 추가됐습니다.
- 카메라 하나로 여러 층을 투영하는 기능이 실험적으로 들어왔습니다. 공식 페이지는 포털이나 거울, 원근·직교 전환 같은 쓰임을 예로 듭니다.

<figure>
  <img src="/images/posts/godot-4-8/contact-shadows.webp" alt="Contact Shadow를 끄고 켰을 때 물체 아래 그림자 비교" width="800" height="450" loading="lazy" />
  <figcaption>같은 샘플 장면에서 Contact Shadow만 끄고 켰습니다. 차이가 잘 보이도록 그림자 맵 해상도를 일부러 낮춘 장면입니다.</figcaption>
</figure>

## 물리와 애니메이션

- 레이캐스트 같은 공간 쿼리에 메모리를 새로 할당하지 않는 방식이 추가됐습니다. 공식 페이지는 일부 레이캐스트가 10배 넘게 빨라졌다고 밝힙니다. 기존 방식도 그대로 쓸 수 있습니다.
- RigidBody2D와 RigidBody3D에서 특정 지점의 속도를 바로 구하는 `get_velocity_at_position()`이 생겼습니다.
- 자식 노드를 한꺼번에 많이 지우는 작업이 크게 빨라졌습니다. 공식 측정으로는 16,000개를 지우는 데 3,134ms 걸리던 것이 14ms로 줄었습니다.
- 애니메이션 보간에 Makima 방식이 추가됐습니다. 큐빅보다 덜 튀면서 부드럽게 이어집니다.

## XR

Apple Vision Pro용 visionOS 앱을 네이티브로 만들 수 있게 됐고 XREAL Aura 지원과 OpenXR Spatial Containers 확장 지원도 들어왔습니다. 웹으로 내보낸 XR(WebXR)도 Android XR, Pico, Apple Vision Pro 등에서 다시 동작합니다.

## 업그레이드 전에 확인할 것

- C#은 .NET 10이 필요합니다. 최소 요구 버전이 .NET 8에서 .NET 10으로 올라갔습니다. Visual Studio 2022는 .NET 9까지만 지원하기 때문에 C# 프로젝트를 편집하려면 Visual Studio 2026이 필요합니다.
- 새 프로젝트에만 바뀐 기본값이 있습니다. 창이 비활성일 때 게임패드 입력을 무시하는 설정과 멀티 바운스 앰비언트 오클루전은 새 프로젝트에서만 켜집니다. 기존 프로젝트를 올렸는데 동작이 다르다면 이 부분부터 보면 됩니다.
- SpinBox의 prefix와 suffix는 폐기 예정(deprecated)입니다. 새로 생긴 Format 속성으로 옮기는 게 좋습니다.
- 올리기 전에 백업부터 합니다. 업그레이드 도구를 쓰더라도 프로젝트 사본을 만들어두고 바뀌는 점은 공식 마이그레이션 가이드에서 확인하는 게 안전합니다.

## 참고한 곳

- [Godot 4.8 공식 릴리스 페이지](https://godotengine.org/releases/4.8/)
- [Godot 4.8 마이그레이션 가이드](https://docs.godotengine.org/en/4.8/tutorials/migrating/upgrading_to_godot_4.8.html)
- [Godot 4.8 다운로드 (2026년 12월 10일 정식판)](https://godotengine.org/download/archive/4.8-stable/)

_이 글은 AI의 도움을 받아 정리했고 내용은 [Godot 공식 문서](https://godotengine.org/releases/4.8/)로 확인했습니다. 본문 그림은 AI를 시켜서 Godot 4.8로 샘플을 만들어 캡처한 것입니다._
