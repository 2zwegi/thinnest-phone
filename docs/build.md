# Build order

**The circuit is not designed.** Steps 1 to 3 can be done now. The rest need an engineer, and [safety.md](safety.md) comes first.

1. **Prove the calls.** Put a normal SIM in an EG810M-EU board. Make a call and send an SMS.
2. **Prove the screen.** Run it from an ESP32-P4 board. Measure its real thickness.
3. **Prove the sound.** Stick the piezo behind the screen and listen during a call.
4. **Design the circuit.** The Qi receiver gives 5 V to a separate charger set to 200 mA and 4.20 V. Never connect the receiver straight to the battery. Limit the battery to about 0.48 A, and let a supercapacitor cover the 2 A peaks.
5. **Order the battery pack** from a battery maker: two 1.2 × 31.5 × 107 mm cells with plug and protection.
6. **Order the metal and plastic parts.**
   - Frame: C300 maraging steel, aged after machining. Its floor is 0.35 mm, so ask the shop first.
   - Battery lid: 0.5 mm full-hard 301 steel.
   - Charging window: 0.5 mm G10 or FR4. Metal or carbon fibre blocks charging and NFC.
   - Antenna corner: plastic.
7. **Dry-fit everything empty.** Nothing should need force or feel sharp.
8. **Paint.** Use no metallic paint over the window or the antenna. Paint adds about 0.04 mm.
9. **Insulate, then fit the boards.** Check for shorts to the frame.
10. **Test with a battery simulator** before the real pack goes in: charging, heat, cut-offs.
11. **Fit the pack** in insulated bays, plug it in, then close the back.
12. **Final tests:** calls, heat, charging, bending with dummy cells, SAR.
