---
title: "Design a Custom ESP32 PCB (ESP32-DevKitC V4 schematic)"
slug: esp32devkit-custom-pcb
summary: "the goal of this article is to study and analyse the ESP32-DevKitC V4 schematic and redesign the pcb around a specific project."
date: 2026-12-18
category: Tutorials # Options: Tutorials | Engineering | Deep Dives | Opinion
tags:
  - esp32
  - PCB
  - dev board
readingTime: "" # Optional — auto-calculated if left empty
featured: false
coverImage: ../images/esp32_devkitc.jpg # Filename in content/images/, built-in key, or ./images/... in public/images/
coverCaption: 
coverGradient: 
difficulty: Intermediate # Options: Beginner | Intermediate | Advanced
stack:
  - PCB
  - Hardware Design
series: # Optional — remove if standalone
  name: PCB Design Examples
  part: 1
  total: 5
draft: false # Change to false when ready to publish
---

the goal of this article is to study and analyse the ESP32-DevKitC V4 schematic and redesign the pcb around a specific project.

# **Complete engineering analysis: ESP32-DevKitC V4 schematic**

The objective of this article is not simply to identify the components on the ESP32 DevKitC V4. It is to understand the electrical design decisions behind every circuit, how the blocks interact, and how to reproduce or improve the design in a custom PCB.
We will approach this as a hardware-design lesson, covering circuit theory, component selection, signal integrity, power integrity, and PCB implementation.

We'll treat the DevKitC V4 as a reference design and work from the USB connector all the way to the ESP32 module and its GPIO interface. 

## **1. Understanding the board architecture**

First, divide the board into functional blocks. This is the most important step when reading a complex schematic.

![ESP32-DevKitC V4 Getting Started Guide — ESP-IDF Programming Guide v3.3.2 documentation](../images/esp32_devkitcv4.jpg)

[docs.espressif.com](https://docs.espressif.com/projects/esp-idf/en/v3.3.2/get-started/get-started-devkitc.html?utm_source=chatgpt.com)

The board can be understood as seven main subsystems:

![esp32_devkitcv4_arch](../images/esp32_devkitcv4_arch.png)

A key engineering distinction: the DevKitC is a carrier/development board. The ESP32-WROOM-32 module already contains the ESP32 chip, flash memory, RF matching circuitry and antenna. You are therefore not designing the complete RF transceiver from scratch when using this module.

We will follow the official schematic diagram of the __esp32 devkitC v4__ from the official website:  [esp32_devkitc_v4_sch.pdf](https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_sch.pdf)

![](../images/esp32_devkitcv4_sch.png)

## **2. How we will analyze each schematic symbol**

For every component, we'll examine:

1. **Symbol:** What does its schematic representation mean?
2. **Electrical function:** What does it do in the circuit?
3. **Operating principle:** Why does it work?
4. **Component values:** Why was this particular value selected?
5. **Interactions:** Which other components depend on it?
6. **Failure modes:** What happens if it is missing, incorrectly connected, or incorrectly sized?
7. **Custom PCB considerations:** What should you reproduce, change, or improve?

We'll also distinguish between:

- Components essential to ESP32 operation.
- Components required only for USB programming.
- Components that improve reliability.
- Components that are optional conveniences.

## **3. Reading the schematic: symbols, nets and connections**

Before examining individual circuits, let's establish how to read the drawing correctly.

The [PDF](https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_sch.pdf) is a single-page schematic divided into six named regions. It is revision V4, dated February 25, 2020.&#x20;


### **3.1 Basic schematic symbols**

![Electronic symboles](../images/electronic_symboles.jpg)


| Symbol                    | Meaning                     | Electrical interpretation                        |
| ------------------------- | --------------------------- | ------------------------------------------------ |
| Zigzag rectangle          | Resistor                    | Limits current or establishes voltage            |
| Two parallel plates       | Capacitor                   | Stores charge and filters voltage                |
| Diode symbol              | Diode                       | Primarily conducts in one direction              |
| LED symbol                | Light-emitting diode        | Converts electrical energy into light            |
| Three-terminal symbol     | Transistor                  | Controls current using another electrical signal |
| Open circle               | Net port / power connection | Named electrical connection                      |
| Ground symbol             | GND                         | Common circuit reference                         |
| Filled junction           | Connected wires             | Electrical node                                  |
| Crossing without junction | Crossing wires              | Not electrically connected                       |

**Important:** A schematic is a logical representation of electrical connectivity, not a physical layout. Two wires with the same net name are electrically connected even if they are drawn far apart.

For example, every point labelled `VDD33` belongs to the same electrical net unless the schematic explicitly separates it.

### **3.2 Important net names in this design**

| Net      | Meaning                          |
| -------- | -------------------------------- |
| `VBUS`   | USB 5 V input                    |
| `EXT_5V` | Board's external 5 V supply rail |
| `VDD33`  | Regulated 3.3 V rail             |
| `GND`    | Ground reference                 |
| `USB_DP` | USB D+ signal                    |
| `USB_DN` | USB D− signal                    |
| `TXD`    | USB-to-UART transmit signal      |
| `RXD`    | USB-to-UART receive signal       |
| `EN`     | ESP32 enable/reset               |
| `IO0`    | ESP32 boot-strapping pin         |

One subtle but important point: `VBUS`, `EXT_5V`, and `VDD33` are not interchangeable. Their separation is fundamental to understanding the board's power architecture.

# **4. Power supply subsystem**

__Schematic block 1__

![ESP_power](../images/power_supp_esp32.jpg)

This is one of the most important parts of the entire design.

The ESP32 module requires a regulated 3.3 V supply. The USB connector provides approximately 5 V, so the board needs a voltage regulator.

The schematic uses:

- __U2__: AMS1117-3.3
- __D1__: Red LED
- __R2__: 2 kΩ
- __C1__: 22 µF / 10 V
- __C3__: 22 µF / 10 V

Let's examine the circuit from the input to the output.

## **4.1 Understanding the AMS1117-3.3**

![LDO 3.3V 1Amp LM1117 Voltage Regulator SOT223 – Mirai Multi Solution](../images/AMS1117-3.3.jpg) 
*Three-terminal low-dropout linear regulator Fixed output: 3.3 V*

**U2 — AMS1117-3.3**

Three-terminal low-dropout linear regulator

Fixed output: 3.3 V

Its function is to maintain a relatively constant output voltage despite changes in input voltage and load current, provided it remains within its operating limits.

The three principal terminals are:

| Pin | Name      | Function                        |
| --- | --------- | ------------------------------- |
| 1   | GND / ADJ | Ground for fixed-output version |
| 2   | VOUT      | Regulated 3.3 V output          |
| 3   | VIN       | Input voltage                   |

The exposed tab is electrically connected to VOUT on the common SOT-223 version.

### **How does a linear regulator work?**

A linear regulator uses an internal pass transistor operating in its linear region.

It continuously adjusts the effective resistance of this transistor to maintain the output voltage.

**Conceptually:**

```mermaid
flowchart 
    A[VIN = 5 V] --> B[AMS1117-3.3 
    Internal feedback + pass transistor]
    B --> C[VOUT = 3.3 V]
```


The regulator dissipates the excess voltage as heat.

Its approximate power dissipation is:

$$ P_D=(V_{IN}-V_{OUT}) \times I_{OUT} $$

For example, assuming 5 V input and a 300 mA load:

$$ P_D=(5-3.3)\times0.3 $$

$$ \boxed{P_D=0.51 W} $$

That is a significant amount of heat for a small SOT-223 package, especially if the PCB has insufficient copper area.

### **Why does this matter for your custom PCB?**

The ESP32's current consumption changes significantly during wireless transmission. The regulator must support the transient load without allowing the 3.3 V rail to collapse.

Do not select a regulator based only on its advertised maximum current.

You must also consider:

- Thermal dissipation.
- Dropout voltage.
- Output capacitor requirements.
- Transient response.
- Maximum input voltage.
- Ground and power-plane impedance.

**Engineering note:** The AMS1117 is a simple reference implementation, not necessarily the best regulator choice for a new ESP32 design. A modern regulator with adequate transient response and thermal performance may be a better solution.

## **4.2 Capacitor C1 — input capacitor**

![Kemet T491C226K010ZT Tantal-Kondensator SMD  22 µF 10 V/DC 10 % (L x B x H) 6 x 3.2 x 2.5 mm 1 St.](../images/22uf_capacitor.jpg)

*C1: 22 µF/10 V | Input-side bulk capacitance* 



C1 is connected between `EXT_5V` and GND.

Its purposes include:

1. Reducing input voltage fluctuations.
2. Supplying transient current locally.
3. Reducing the impedance of the input supply over part of the frequency spectrum.
4. Helping maintain regulator stability when used according to its datasheet requirements.

The capacitor's impedance is approximately:

$$ Z_C=\frac{1}{j2\pi fC} $$

As frequency increases, capacitive impedance decreases.

This is why capacitors are useful for bypassing AC disturbances while allowing DC voltage to remain present.

## **4.3 Capacitor C3 — output capacitor**

**C3 = 22 µF / 10 V**

C3 is connected between `VDD33` and GND.

It supports the regulator output and helps with load transients and output stability.

An important distinction:

- C1 stabilizes the regulator input.
- C3 stabilizes the regulator output.
- Neither replaces local high-frequency decoupling close to the ESP32 module's supply pins.

Always check the exact regulator manufacturer's datasheet. Different AMS1117-compatible devices can have different stability requirements, particularly regarding capacitor ESR.

## **4.4 LED D1 and resistor R2**

![Kingbright2.5 V Red LED 2012 (0805)](../images/led_smd.jpg)

**D1 — Red LED**

*Indicates the presence of the external 5 V supply.*

R2 = 2 kΩ is connected in series with the LED.

The current is approximately:

 $$I_{LED}=\frac{V_{EXT5V}-V_F}{R_2} $$

Assuming an LED forward voltage of 1.8 V:

$$I_{LED}=\frac{5-1.8}{2000} $$

$$ \boxed{I_{LED}\approx 1.6 \quad mA}$$
This is a simple power indicator.

Notice that this LED is associated with the 5 V input rail, not the ESP32 firmware.

**Custom-board decision:** You can keep it, change its resistor value, or remove it to reduce power consumption.

# **5. USB input and protection circuit**

Schematic block 2

This section contains the physical interface between your computer and the ESP32 board.

It has two independent functions:

1. Delivering electrical power from USB.
2. Transferring data between the computer and the ESP32.

These functions share the same connector but use different electrical paths.

## **5.1 J1 — Micro-USB connector**

![Connections on a Micro USB Port Connector | FoneJackerNI](../images/usb_microb.jpg)

The schematic uses connector J1, with the following connections:

| USB pin | Signal | Function                            |
| ------- | ------ | ----------------------------------- |
| 1       | VBUS   | +5 V supply                         |
| 2       | D−     | USB differential data               |
| 3       | D+     | USB differential data               |
| 4       | NC     | Not connected                       |
| 5       | GND    | Ground                              |
| 6–9     | GND    | Connector ground/shield connections |

The USB communication signals are differential.

This means that the receiver interprets the voltage difference between D+ and D− rather than treating each signal as an independent logic signal.

For USB Full-Speed communication, the nominal data rate is 12 Mbps.

**Why is differential signaling important?**

Suppose electrical noise is coupled equally into both data lines.

The receiver can reject much of this common-mode noise because it detects the voltage difference:

$$ V_{diff}=V_{D+}-V_{D-} $$

This improves immunity to electromagnetic interference.

For your PCB:

- Route D+ and D− together.
- Keep them short.
- Avoid unnecessary vias.
- Maintain a continuous ground reference.
- Avoid routing switching-regulator nodes close to these traces.
- Follow the connector and USB transceiver layout recommendations.

## **5.2 D3 — BAT760-7 Schottky diode**

![BAT760.115 - Diodo, Schottky, 20V, 1A, SOD-323](../images/Schottky_diod.jpg)

__Look at the power path:__
```mermaid
flowchart
    A[USB VBUS — 5 V] --> B[D3 — BAT760-7] --> C[EXT_5V]
    C --> D[AMS1117-3.3] --> E[VDD33]

```

A Schottky diode is a semiconductor diode with a metal-semiconductor junction.

Compared with an ordinary silicon PN diode, it generally offers:

- Lower forward voltage.
- Fast switching.
- Low reverse recovery charge.

Its forward voltage depends on current and temperature.

For example, if the diode drops 0.3 V:

$$ V_{EXT5V}=5-0.3=4.7V $$

The actual voltage must be calculated using the diode's datasheet.

### **Why is D3 necessary?**

It provides isolation between the USB supply and the board's external 5 V rail.

This reduces the possibility of feeding current backwards into the USB supply when another power source is connected.

However, it is not a complete power-management or USB-compliance solution.

**For your custom PCB:** If you intend to support both USB and external power simultaneously, design a proper power-selection or power-path circuit. Do not assume a single Schottky diode solves every possible power-source conflict.

## **5.3 D4, D5 and D6 — ESD protection**

![PCB Surge Protection: Designing Your PCB for Transient Voltage Suppression](../images/ESD_ESP32_SCH.png)

These are protection components.

The schematic identifies three single-line ESD protection devices around the USB connector.

Their purpose is to protect sensitive electronics from electrostatic discharge.

Imagine someone touches the USB connector after accumulating static electricity.

An ESD event can produce a very short, high-voltage transient.

Without protection, this transient can damage the USB interface of the CP2102N.

A TVS/ESD diode normally has:

- Low leakage during normal operation.
- High impedance at normal signal voltages.
- A controlled conduction path during an excessive voltage transient.

For USB data lines, select protection devices with sufficiently low capacitance so that they do not significantly distort the differential signals.

**PCB placement rule:** Put the ESD protection close to the USB connector. The discharge path to ground should be short and low impedance.

# **6. USB-to-UART communication: CP2102N**

Schematic block 3

![IC USB TO UART BRIDGE QFN28 CP2102N-A02-GQFN28](../images/cp2102_uart.jpg)

*U1 — CP2102N-A02-GQFN28,
USB-to-UART bridge controller,
Silicon Labs*

This is an extremely important component.

The ESP32-WROOM-32 communicates using UART0 for its standard serial programming interface.

Your computer communicates using USB.

USB and UART are different communication protocols, so a bridge is necessary.

The CP2102N performs this conversion.

## **6.1 Understanding the communication path**


```mermaid
flowchart
  A[Computer 
  USB communication ]
  A --> B[CP2102N
    USB ↔ UART]
  B --> C[ESP32 UART0
    TXD0 and RXD0]
```

Let's distinguish between the two protocols.

**UART:**

UART is asynchronous serial communication.

It uses:

- __TX__: Transmit.
- __RX__: Receive.
- __GND__: Common reference.

There is no separate clock line.

The receiver reconstructs the transmitted data using the configured baud rate and framing parameters.

A typical UART frame consists of:

- Start bit.
- Data bits.
- Optional parity bit.
- Stop bit(s).

**USB:**

USB uses a host-controlled communication architecture with packet framing, enumeration, device descriptors and endpoint communication.

The CP2102N implements the USB device interface and presents a virtual COM port to your computer through its driver.

## **6.2 Understanding the CP2102N pins**
![CP2102N PIN](../images/cp2102P_sch.png)

The schematic uses the GQFN28 package.

Some important pins:

| Pin | Name  | Function                  |
| --- | ----- | ------------------------- |
| 1   | DCD   | Modem control input       |
| 2   | RI    | Ring indicator input      |
| 3   | GND   | Ground                    |
| 4   | D+    | USB positive data         |
| 5   | D−    | USB negative data         |
| 6   | VDD   | 3.3 V regulator output    |
| 7   | REGIN | Internal regulator input  |
| 8   | VBUS  | USB bus-voltage detection |
| 9   | RST   | Reset                     |
| 23  | CTS   | Clear to send             |
| 24  | RTS   | Request to send           |
| 25  | RXD   | UART receive              |
| 26  | TXD   | UART transmit             |
| 27  | DSR   | Data set ready            |
| 28  | DTR   | Data terminal ready       |
| 29  | PGND  | Exposed ground pad        |

The remaining pins are mostly NC or suspend-related signals in this particular implementation.

### **6.3 CP2102N power supply**

An interesting detail is that the CP2102N has its own internal voltage regulator.

Its power arrangement is different from the ESP32's AMS1117 power supply.

The CP2102N uses:

- `REGIN` as the internal regulator input.
- `VDD` as the internal regulator output.
- `VBUS` to detect USB connection.

The schematic uses C20 and C19 around the CP2102N supply:

| Component | Value  | Purpose                   |
| --------- | ------ | ------------------------- |
| C20       | 10 µF  | Bulk bypass               |
| C19       | 100 nF | High-frequency decoupling |

The 100 nF capacitor is particularly important because it provides a local high-frequency current path.

The exact connection arrangement should follow the CP2102N's power configuration, not simply be copied from another USB-UART design.

Silicon Labs explicitly distinguishes bus-powered and self-powered CP2102N arrangements.&#x20;

_for more read:_ [CP2102N datasheet](https://www.google.com/s2/favicons?domain=https://www.silabs.com\&sz=32)



## **6.4 R17 and R18 — zero-ohm resistors**

![smd resistor](../images/sm_resistor.jpg)

**R17 = 0 Ω** and  **R18 = 0 Ω**

These are not ordinary current-limiting resistors.

They act as solder bridges.

Their connections are:

| ESP32 side | CP2102N side |
| ---------- | ------------ |
| TXD0       | RXD          |
| RXD0       | TXD          |

Notice the crossover.

Why?

Because the transmitter of one device must connect to the receiver of the other.

$$ TX_{ESP32}\rightarrow RX_{CP2102N} $$

$$ RX_{ESP32}\leftarrow TX_{CP2102N} $$

Why not connect TX to TX?

Because both would be transmitting, and neither would be receiving the other device's data.

### **Why use 0 Ω resistors instead of direct connections?**

They provide:

- Configuration flexibility.
- Easy isolation during debugging.
- A convenient location for current measurement or signal probing.
- The possibility of changing the interface later.

For a custom PCB, these are useful design practices.

# **7. Automatic programming circuit**

This is one of the most interesting parts of the schematic.

_Schematic block 4_

![auto_prgr_transistors](../images/auto_prgr_transistors.png)

The ESP32 has a special bootloader mode called UART Download Mode.

Normally, the ESP32 boots its application from SPI flash memory.

However, during programming, the chip must enter its serial bootloader.

The CP2102N provides two modem-control signals:

- DTR
- RTS

The board uses two NPN transistors to control the ESP32's EN and IO0 signals automatically.

## **7.1 Understanding the two transistors**

![SS8050Transistor NPN](../images/transistors.jpg)

**Q1 and Q2 — SS8050-G**

__NPN__ bipolar junction transistors

The SS8050 is an __NPN__ transistor.

Its three terminals are:

| Terminal      | Meaning                     |
| ------------- | --------------------------- |
| Base (B)      | Control input               |
| Collector (C) | Current collection terminal |
| Emitter (E)   | Current exit terminal       |

When sufficient base current is supplied, the transistor can conduct between collector and emitter.

For switching applications, it is commonly used in two operating states:

- Cutoff: transistor OFF.
- Saturation: transistor ON.

The base resistors R21 and R22 are 10 kΩ.

They limit the base current and establish the transistor drive conditions.

## **7.2 Why do we need automatic reset?**

Without this circuit, programming would require manual intervention.

You would have to:

1. Put GPIO0 into the required boot state.
2. Reset the ESP32.
3. Start the programming process.
4. Release the boot control.

With automatic programming, the USB-UART driver can control the necessary signals through DTR and RTS.

The transistors translate those control signals into the reset and boot control conditions.

__Conceptually:__
```mermaid
flowchart
  A[Programming software]
  A --> B[CP2102N: DTR and RTS]
  B --> D[Q1  Q2]
  D --> C[EN Reset control IO0 Boot selection]

```

The two-transistor arrangement also prevents certain simultaneous control states from holding the ESP32 permanently in reset.

This is important because DTR and RTS are active-low modem-control signals, and their behavior is not the same as ordinary GPIO outputs.

For a new design, reproduce the actual transistor topology and verify its truth table against the CP2102N logic levels and ESP32 boot requirements.

**A useful engineering exercise:** Trace the collector, base and emitter of Q1 and Q2 individually on the PDF. Do not rely on the visual proximity of the symbols; follow their actual nets.

# **8. ESP32-WROOM-32 module**

__Main processing subsystem__

![ESP32-WROOM-32 Espressif Systems | Mouser Italia](../images/ESP32_WROOM_32.jpg)

Now we arrive at the main component.

D2 is the ESP-WROOM-32 module.
![ESP32_WROOM_32_sch](../images/ESP32_WROOM_32_sch.png)

The most important thing to understand is that this is not just an ESP32 microcontroller IC.

It is a complete RF module containing:

- ESP32 silicon.
- SPI flash memory.
- RF circuitry.
- Crystal oscillator.
- RF matching components.
- PCB antenna.

This significantly reduces the complexity of your custom PCB.

You do not need to design the complete RF front end when using the module.

## **8.1 D2 and U3: an important schematic detail**

Look carefully at the upper-right block.

You will see:

- D2: ESP-WROOM-32.
- U3: ESP32-WROVER (NC).

`NC` means that the WROVER footprint is not populated in this design.

It is an alternative module footprint, not a second processor operating alongside the WROOM.

This distinction is important when recreating the schematic.

## **8.2 Power connections**

The ESP-WROOM-32 has a 3.3 V supply connection.

Its schematic pin 2 is connected to `VDD33`.

The ground connections are:

- Pin 1: GND1.
- Pin 15: GND2.
- Pin 38: GND3.
- Pin 39: P_GND.

These all connect to the board ground.

The module also has:

| Component | Value  | Purpose                   |
| --------- | ------ | ------------------------- |
| C21       | 22 µF  | Bulk supply decoupling    |
| C22       | 100 nF | High-frequency decoupling |

These are placed between VDD33 and GND.

Why are multiple capacitors used?

Because a real capacitor is not ideal.

It has:

- Equivalent series resistance (ESR).
- Equivalent series inductance (ESL).
- Frequency-dependent impedance.

A 22 µF capacitor provides useful energy storage at lower frequencies, while a 100 nF capacitor provides a low-impedance path over a higher-frequency region.

Together, they help stabilize the supply.

For your custom PCB, place the capacitors close to the module's supply connection and provide a short return path to ground.

## **8.3 Pin-by-pin understanding**

The module has 38 functional perimeter pins plus its exposed ground pad.

Here is the pin assignment from this particular schematic.

**Left side — pins 1–14**

| Pin | Signal    | Function      |
| --- | --------- | ------------- |
| 1   | GND       | Ground        |
| 2   | 3V3       | Power input   |
| 3   | EN        | Enable/reset  |
| 4   | SENSOR_VP | GPIO36 / ADC1 |
| 5   | SENSOR_VN | GPIO39 / ADC1 |
| 6   | IO34      | GPIO34 / ADC1 |
| 7   | IO35      | GPIO35 / ADC1 |
| 8   | IO32      | GPIO32        |
| 9   | IO33      | GPIO33        |
| 10  | IO25      | GPIO25        |
| 11  | IO26      | GPIO26        |
| 12  | IO27      | GPIO27        |
| 13  | IO14      | GPIO14        |
| 14  | IO12      | GPIO12        |

**Bottom side — pins 15–25**

| Pin | Signal | Function        |
| --- | ------ | --------------- |
| 15  | GND    | Ground          |
| 16  | IO13   | GPIO13          |
| 17  | SD2    | Flash interface |
| 18  | SD3    | Flash interface |
| 19  | CMD    | Flash interface |
| 20  | CLK    | Flash interface |
| 21  | SD0    | Flash interface |
| 22  | SD1    | Flash interface |
| 23  | IO15   | GPIO15          |
| 24  | IO2    | GPIO2           |
| 25  | IO0    | GPIO0           |

**Right side — pins 26–39**

| Pin | Signal | Function      |
| --- | ------ | ------------- |
| 26  | IO4    | GPIO4         |
| 27  | NC     | Not connected |
| 28  | IO16   | GPIO16        |
| 29  | IO17   | GPIO17        |
| 30  | IO18   | GPIO18        |
| 31  | IO19   | GPIO19        |
| 32  | NC     | Not connected |
| 33  | IO21   | GPIO21        |
| 34  | RXD0   | UART0 RX      |
| 35  | TXD0   | UART0 TX      |
| 36  | IO22   | GPIO22        |
| 37  | IO23   | GPIO23        |
| 38  | GND    | Ground        |
| 39  | P_GND  | Ground pad    |

The `SD0`, `SD1`, `SD2`, `SD3`, `CMD`, and `CLK` pins are associated with the module's SPI flash interface. Do not use these as ordinary GPIOs.

The ESP32's flash interface is essential to its normal operation.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.espressif.com\&sz=32)

— ESP-IDF Programming Guide v4.1.3 documentation+1



## **8.4 Understanding GPIO limitations**

A very common mistake when designing a custom ESP32 board is assuming every GPIO has identical functionality.

It does not.

Some pins are input-only, some are boot-strapping pins, and some are reserved for flash communication.

| GPIO      | Important limitation                               |
| --------- | -------------------------------------------------- |
| GPIO0     | Boot strapping                                     |
| GPIO2     | Boot strapping                                     |
| GPIO5     | Boot strapping                                     |
| GPIO12    | Boot strapping; affects flash supply configuration |
| GPIO15    | Boot strapping                                     |
| GPIO34–39 | Input-only                                         |
| GPIO6–11  | Used by SPI flash                                  |

For example, GPIO34 and GPIO35 cannot be configured as digital outputs.

They are input-only pins.

GPIO36 and GPIO39, exposed as `SENSOR_VP` and `SENSOR_VN`, are also input-only.

### **Boot-strapping pins**

The ESP32 samples certain GPIO states during reset.

These are called strapping pins.

For the original ESP32:

- GPIO0 and GPIO2 participate in boot-mode selection.
- GPIO12 affects the VDD_SDIO voltage configuration.
- GPIO5 and GPIO15 have additional startup configuration functions.

You need to understand these before connecting external peripherals.

For instance, an external circuit that forces GPIO0 low during normal startup can cause the ESP32 to enter its serial download bootloader instead of running the application.

Likewise, an inappropriate voltage level on GPIO12 can interfere with flash operation.

The boot configuration is described in the ESP32 datasheet: 
  [documentation.espressif.com](https://documentation.espressif.com)





# **9. EN and reset circuit**

This circuit is small, but it is essential.

![sw1 sw2](../images/push_buttons_esp32.png)

![Enable ESP32](../images/EN_ESP32.png)

In the schematic:

| Component | Value      | Connection  |
| --------- | ---------- | ----------- |
| R11       | 10 kΩ      | VDD33 to EN |
| C9        | 100 nF     | EN to GND   |
| SW2       | Pushbutton | EN to GND   |
| C14       | 100 nF     | EN to GND   |

## **9.1 What is EN?**

EN is also known as `CHIP_PU`.

It controls whether the ESP32 is enabled.

- EN = HIGH: chip enabled.
- EN = LOW: chip disabled/reset.

The EN pin must not be left floating.

### **R11 — pull-up resistor**

R11 connects EN to 3.3 V through 10 kΩ.

Its purpose is to ensure that the ESP32 starts in the enabled state when no external circuit is pulling EN low.

Why not connect EN directly to 3.3 V?

Because we need to be able to pull it low using the reset button and automatic programming circuit.

The resistor establishes the default state while allowing other circuits to control the signal.

### **C9 and C14 — capacitors on EN**

These capacitors are connected between EN and ground.

They provide filtering and influence the reset timing.

The basic RC time constant is:

$$ \tau=RC $$

For R11 = 10 kΩ and C9 = 100 nF:

$$  \tau=10000\times100\times10^{-9} $$

$$ \boxed{\tau=1\\,ms} $$

This is a simplified estimate. The actual reset waveform also depends on the other circuitry connected to EN, the capacitor characteristics and the power-up sequence.

The purpose is to make the enable signal less susceptible to brief disturbances and to provide suitable reset behavior.

**Design recommendation:** Follow Espressif's recommended EN circuit and reset timing rather than choosing the capacitor solely from an RC calculation.

# **10. Boot button and reset button**

Schematic block 5

![boot and reset](../images/reset_boot.jpg)

**SW1 — BOOT**:  `GPIO0` to `GND`

**SW2 — RESET**: `EN` to `GND`

The two buttons have different functions.

## **10.1 SW1 — BOOT**

SW1 connects IO0 to ground when pressed.

This forces GPIO0 LOW.

During reset, this selects the UART download boot mode when the other required boot conditions are satisfied.

C15 = 100 nF is connected between IO0 and GND.

It provides filtering, but GPIO0 is a strapping pin, so its reset-time waveform and timing must be considered carefully.

Espressif specifically recommends a pull-up on GPIO0 and warns against adding excessive capacitance to this pin.


## **10.2 SW2 — RESET**

SW2 connects EN to GND.

Pressing the button disables the chip.

When released, R11 pulls EN high again and the ESP32 restarts.

C14 = 100 nF is also connected between EN and GND.

### **How manual programming works**

| Action                           | GPIO0 | EN   | Result                                       |
| -------------------------------- | ----- | ---- | -------------------------------------------- |
| Normal startup                   | HIGH  | HIGH | Run application                              |
| Hold BOOT                        | LOW   | HIGH | Prepare download mode                        |
| Press RESET while holding BOOT   | LOW   | LOW  | Chip reset                                   |
| Release RESET, keep BOOT pressed | LOW   | HIGH | Enter download mode                          |
| Release BOOT                     | HIGH  | HIGH | Download mode remains selected for that boot |

The important detail is that GPIO0 must be LOW when the chip samples its boot configuration during reset.

# **11. GPIO connectors: J2 and J3**

__Schematic block 6__

![ESP32 DEVKITC_PINS](../images/esp_32devkitc_pins.jpg)

__J2 and J3 are two 19-pin connectors:__

![j1_j2_connectors](../images/j1_j2_connectors.png)

They simply expose the module's signals so you can connect sensors, actuators, communication interfaces and other electronics.

They do not implement additional functionality themselves.

## **11.1 J2 pin assignment**

| Pin | Signal    | Pin | Signal |
| --- | --------- | --- | ------ |
| 1   | VDD33     | 11  | IO27   |
| 2   | EN        | 12  | IO14   |
| 3   | SENSOR_VP | 13  | IO12   |
| 4   | SENSOR_VN | 14  | GND    |
| 5   | IO34      | 15  | IO13   |
| 6   | IO35      | 16  | SD2    |
| 7   | IO32      | 17  | SD3    |
| 8   | IO33      | 18  | CMD    |
| 9   | IO25      | 19  | EXT_5V |
| 10  | IO26      |     |        |

## **11.2 J3 pin assignment**

| Pin | Signal | Pin | Signal |
| --- | ------ | --- | ------ |
| 1   | GND    | 11  | IO17   |
| 2   | IO23   | 12  | IO16   |
| 3   | IO22   | 13  | IO4    |
| 4   | TXD0   | 14  | IO0    |
| 5   | RXD0   | 15  | IO2    |
| 6   | IO21   | 16  | IO15   |
| 7   | NC     | 17  | SD1    |
| 8   | IO19   | 18  | SD0    |
| 9   | IO18   | 19  | CLK    |
| 10  | IO5    |     |        |

**Important:** The SD signals exposed on these connectors are not spare GPIOs. They are associated with the module's flash interface and should not be used for ordinary peripherals.

## **11.3 Why expose 3.3 V and 5 V?**

J2 provides two useful power connections:

- VDD33: regulated 3.3 V.
- EXT_5V: external 5 V rail.

The 3.3 V pin can supply small external circuits, provided the regulator has sufficient remaining capacity.

The 5 V pin provides access to the board's 5 V rail.

Neither pin should be assumed to be a high-current power output without checking the complete power budget.

# **12. Understanding the complete power architecture**

Now let's put the power circuits together.

## **ESP32 DevKitC power architecture**

![esp32devkitc_power](../images/esp_32devkitc_power.png)

There is one important practical consideration.

Espressif documents three power options for this development board:

1. USB.
2. 5 V and GND header.
3. 3.3 V and GND header.

These should be treated as mutually exclusive power-input methods unless you add suitable power-path management. Connecting independent supplies without isolation can result in unwanted current flow or damage.



# **13. Designing your own ESP32 board**

Now we move from understanding the reference design to making engineering decisions.

You do not necessarily need to reproduce the DevKitC exactly.

In fact, a custom board should be designed around the requirements of your application.

## **13.1 Recommended architecture**

If you are using the ESP-WROOM-32 module, I would divide your custom PCB into these blocks:

![ESP32 Board](../images/esp32_devkitc.jpg)

| Block              | Essential?            | Recommendation                                          |
| ------------------ | --------------------- | ------------------------------------------------------- |
| ESP-WROOM-32       | Yes                   | Main processing module                                  |
| 3.3 V regulator    | Yes                   | Select based on actual current and thermal requirements |
| Input capacitors   | Yes                   | Follow regulator datasheet                              |
| Local decoupling   | Yes                   | Close to module supply                                  |
| EN pull-up/reset   | Yes                   | Implement recommended reset circuit                     |
| GPIO0 boot circuit | Yes                   | Provide reliable boot selection                         |
| USB interface      | Depends               | CP2102N or native USB on a suitable ESP32 variant       |
| UART auto-program  | Optional but useful   | Two-transistor implementation or equivalent             |
| ESD protection     | Strongly recommended  | USB and exposed external interfaces                     |
| Power LED          | Optional              | Consider power consumption                              |
| GPIO headers       | Application-dependent | Expose only required pins                               |
| Boot/reset buttons | Optional but useful   | Helpful during development                              |

## **13.2 Choosing a 3.3 V regulator**

This is probably the most important component-selection decision.

Espressif's hardware design guidelines recommend a 3.3 V supply capable of delivering at least 500 mA for a basic ESP32 design.

When selecting your regulator, evaluate:

- Continuous output current.
- Peak load response.
- Dropout voltage.
- Input-voltage range.
- Thermal resistance.
- Output capacitor requirements.
- Quiescent current.
- Efficiency.

For example, compare a linear regulator with a buck converter.

| Parameter          | LDO                              | Buck converter             |
| ------------------ | -------------------------------- | -------------------------- |
| Circuit complexity | Low                              | Higher                     |
| Efficiency         | Lower when voltage drop is large | Generally higher           |
| Switching noise    | No switching ripple              | Requires careful filtering |
| Heat               | Higher at large voltage drops    | Usually lower              |
| PCB layout         | Relatively simple                | More demanding             |

For a USB-powered board with a 5 V input and a 3.3 V output, a suitable LDO can work well if the thermal and transient requirements are satisfied.

For a battery-powered application, a buck or buck-boost converter may be more appropriate depending on the battery voltage range.

## **13.3 PCB layout considerations**

A good schematic does not automatically produce a good PCB.

The physical layout matters enormously.

![Esp32 Layout](../images/esp21_pcb_layout.jpg)

Here are the main rules I would apply.

**A. Antenna placement**

The ESP-WROOM-32 has an onboard PCB antenna.

- Place the antenna near the PCB edge.
- Preserve the antenna keep-out region.
- Do not place copper or components in the antenna clearance area.
- Follow the exact module datasheet layout recommendations.
- Avoid placing noisy switching circuitry near the antenna.

**B. Power distribution**

- Use a sufficiently wide 3.3 V power trace or plane.
- Keep regulator-to-module power paths short.
- Put decoupling capacitors close to the module.
- Avoid routing high-current return paths through sensitive signal-ground paths.
- Use a continuous ground plane where practical.

**C. USB layout**

- Keep D+ and D− together.
- Maintain appropriate differential impedance.
- Keep the pair short and avoid unnecessary branches.
- Place ESD protection close to the connector.
- Follow the CP2102N layout recommendations.

**D. Reset and boot**

- Keep EN and GPIO0 free from unwanted external loading.
- Ensure the reset circuit has predictable startup behavior.
- Consider how attached peripherals behave during reset.
- Test power-up, brownout and reset conditions.

**E. Thermal design**

For an LDO:

- Provide sufficient copper around its thermal pad/tab.
- Check the package thermal resistance.
- Calculate the maximum expected power dissipation.
- Verify junction temperature under worst-case ambient conditions.

# **14. Technical references you should study**

These are the documents I would use as the primary engineering references:

**1. ESP32-DevKitC V4 schematic**

The exact circuit we have been analyzing.

[Open official schematic](https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_sch.pdf?utm_source=chatgpt.com)

**2. ESP32 hardware design guidelines**

Power, reset, strapping, RF and PCB design.

[Open Espressif hardware guidelines](https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32/schematic-checklist.html)

**3. ESP-WROOM-32 datasheet**

Module dimensions, pinout, antenna and electrical requirements.

[Open module datasheet](https://documentation.espressif.com/esp32-wroom-32_datasheet_en.pdf)

**4. CP2102N datasheet**

USB interface, power configuration, UART and automatic programming signals.

[Open Silicon Labs datasheet](https://www.silabs.com/documents/public/data-sheets/cp2102n-datasheet.pdf)

**5. ESP32 Series datasheet**

GPIO electrical characteristics, boot modes and internal architecture.

[Open ESP32 datasheet](https://documentation.espressif.com/ESP32_datasheet_en.pdf?utm_source=chatgpt.com#page=17)
