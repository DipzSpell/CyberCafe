# Ambience files

All of these are optional. Until a loop's file exists, `src/audio/synth.ts` plays
a synthesized stand-in; a missing one-shot is skipped. A file you drop in here
replaces the stand-in, so you can add them one at a time.

**Specs for all:** mono, 64 kbps mp3, **under 100 KB** (~12s max at that bitrate).
mp3 for universal Safari support.

**Licence: CC0 only.** On freesound.org, set the licence filter to
"Creative Commons 0". Do not use anything under CC-BY or Sampling+.

## Continuous loops

These run non-stop, so a click at the loop point is very noticeable — check that
`hum` and `fan` in particular loop seamlessly.

| File | What | Length | Search terms |
|---|---|---|---|
| `hum.mp3` | CRT / electrical hum, steady | 3–5s | `crt hum`, `monitor hum`, `electrical hum loop` |
| `fan.mp3` | Ceiling fan whirr | 5–8s | `ceiling fan loop`, `fan whirr` |
| `keyboard.mp3` | Irregular typing | 8–12s | `keyboard typing loop`, `computer keys` |
| `chatter.mp3` | Indistinct room murmur | 10–12s | `crowd murmur loop`, `restaurant chatter` |

For `chatter.mp3`, pick something where no individual words are audible.
Recognisable English chatter breaks the illusion instantly.

## One-shots

Fired at random every 20–45s.

| File | What | Length | Search terms |
|---|---|---|---|
| `modem.mp3` | Dial-up chirp | 2–4s | `dial up modem` |
| `printer.mp3` | Dot-matrix printer | 2–4s | `dot matrix printer` |
| `chair.mp3` | Plastic chair scrape | 1–2s | `chair scrape`, `plastic chair drag` |
| `bhaiya.mp3` | `bhaiya print nikal do`, distant | 1–2s | record this yourself |

`bhaiya.mp3` will not exist on any stock library. Record it on a phone from a
few feet away — real room tone beats anything you could source.
