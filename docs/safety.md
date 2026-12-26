# Safety

**Do not build or carry this phone as it is drawn.** A qualified electronics engineer must review it first. This list came from a review of the drawing. It can miss things.

| # | Problem | What to do |
| --- | --- | --- |
| 1 | The boards sit 0.03 to 0.05 mm from bare steel. A short circuit can start a fire. | Put 0.025 mm polyimide under every board, then check for shorts. |
| 2 | No battery plug is drawn. | Order the pack with a low board-to-board plug. Never solder next to a cell. |
| 3 | When the phone overheats, the charger may keep heating it. | The coil sensor must make the Qi chip send End Power Transfer. |
| 4 | Pressing the back can load the cells. | Use cells rated for 0.35 MPa or more. Press-test with dummy cells. |
| 5 | The frame can bend for good at about 155 N. | Do not sit on it or keep it in a back pocket. |
| 6 | C300 steel is about 18% nickel, which can cause a skin allergy. | Coat every outside face and test to EN 1811. |

Also open:

- The back tape is only 0.05 mm and may peel.
- There is no hardware off switch.
- Charging must stop below 0 °C and above 45 °C.
- Radio exposure (SAR) has not been measured.
- The piezo speaker needs a loudness limit near the ear.

## Battery

- Order a finished pack from a battery maker: two cells from one batch, protection board, a fuse and a temperature sensor on each cell.
- Ask for the datasheet and the IEC 62133-2 and UN 38.3 reports.
- Do not use a random cell without a datasheet.

## Calculated strength

These are simulation estimates for 100 N, not tests. The target was 1.5.

| Case | Safety factor |
| --- | --- |
| Bending one way | 1.64 |
| Bending the other way | 1.54 |

The phone flexes about 3.5 mm in these cases. The numbers assume C300 steel. A 17-4 PH frame reaches only 1.29.
