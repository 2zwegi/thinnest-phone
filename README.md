# Thinnest Phone

**An open-source concept for a 3.4 mm phone: calls, SMS, eSIM, notes, NFC and wireless charging. Nothing else.**

> **Status: concept. It has never been built.** The shape and the parts layout are drawn in 3D. The circuit is not designed, and nothing here has been tested on real hardware.

![Front, back, angled and side views](images/views.png)

## See it in 3D

**[Open the 3D page](https://2zwegi.github.io/thinnest-phone/)**: turn the phone, take it apart, try it, build it step by step and watch it bend.

[![The phone taken apart](images/open.png)](https://2zwegi.github.io/thinnest-phone/)

## The goal

Be thinner than any phone we know of.

| Phone | Thickness |
| --- | --- |
| **This concept** | **3.4 mm** |
| Huawei Mate XT 2, unfolded | 3.5 mm at its thinnest |
| vivo X5 Max | 4.75 mm |
| iPhone Air | 5.64 mm |

The 3.4 mm depends on a 0.6 mm screen. Some sellers list the same screen at 0.78 mm. With that one the phone is about 3.6 mm and misses the goal.

## What it is

| | |
| --- | --- |
| Size | 164 × 75 × 3.4 mm, about 143 g (calculated) |
| Screen | 6.01" AMOLED with touch |
| Calls and SMS | Quectel EG810M-EU, 4G only, so calls need VoLTE |
| Processor | ESP32-P4 |
| Battery | two custom 1.2 mm cells, about 480 mAh in total |
| Charging | Qi, with flush steel pieces for a magnetic charger |
| Speaker | thin piezo behind the screen |
| Frame | maraging steel C300 |
| Left out on purpose | camera, apps, hotspot |

## Known problems

Read these before you spend money. Details are in [docs/safety.md](docs/safety.md).

- **Fire risk:** the boards sit 0.03 to 0.05 mm from bare steel and need insulation. The drawing has no battery plug yet.
- **It can bend for good** at roughly 155 N. Sitting on it is enough.
- **Calls may drop** in a weak signal, because the battery is very small.
- **The screen may not work with the processor:** the screen uses 4 MIPI lanes and the ESP32-P4 has 2.
- **The total cost is unknown.** The battery, frame, boards and lab tests have no quotes.

## Where to start

Do not make the frame first. Prove the idea on a table:

1. Make a VoLTE call with an EG810M-EU board on your own network. If that fails, stop.
2. Drive the screen from an ESP32-P4 board.
3. Test the piezo speaker behind the screen.

The parts are in [docs/parts.md](docs/parts.md) and the build order is in [docs/build.md](docs/build.md).

## Files

| Folder | Contents |
| --- | --- |
| `cad/step/` | the whole phone and the main parts, for any CAD program |
| `cad/stl/` | the main parts as meshes, good for a 3D-printed mock-up |
| `cad/partdown/` | the editable source of every part (Partdown text, from Claude's 3D Builds) |
| `docs/` | parts, build order, safety |
| `index.html`, `app.js` | the 3D page |
| `viewer/` | source of the 3D page: run `npm install`, then `npm run build` |

## Help wanted

- **Electronics:** schematic and PCB, battery protection, charging
- **RF:** antenna tuning in a steel body, SAR
- **Firmware:** calls, SMS and notes on the ESP32-P4
- **Mechanics:** a stiffer frame that stays under 3.5 mm

Open an issue to say what you tried, including what failed.

## License

[CERN-OHL-P-2.0](LICENSE). Use, change, make and sell it, and keep the notices. It comes with **no warranty**.

By [Iheb Brahmi](https://github.com/2zwegi). Designed with Claude.
