<p align="center">
  <a href="https://esmaileldeeb.github.io/paradox-kits/"><img src="img/cover.jpg" alt="Paradox STEM kits for Grades 1 to 10" width="100%"></a>
</p>

# Paradox Academy kits

The public showcase for ten hands-on STEM kits, one for each grade from 1 to 10. Visitors can open every kit in 3D, take it apart, follow its wiring and see what students learn, in Arabic or English.

**[Open the live showcase](https://esmaileldeeb.github.io/paradox-kits/)**

> This repository holds the generated site. Changes made here are replaced the next time it is published.

## Features

- **3D viewer:** switch a kit on, take it apart with a slider, see inside it, and step through its levels
- **Linked wiring:** the wiring diagram, wire table and 3D wires all come from the same pin data, so they always agree
- **Course outline:** levels, lessons and box contents for every kit
- **Arabic and English,** including right-to-left layout
- **Self-contained:** Three.js and the fonts are bundled, with no external requests to load the site

![The Explorer Rover open in the 3D viewer](assets/viewer.webp)

## Kits

| Grade | Kit | Board | Printed parts |
|:-:|:--|:--|:-:|
| 1 | Paradox Bee | Arduino Nano | 7 |
| 2 | Circuit Garden | None, no coding | 5 |
| 3 | Light & Sound Lab | Arduino Nano | 5 |
| 4 | Robo-Pet | Arduino Nano | 8 |
| 5 | Explorer Rover | Arduino Nano | 5 |
| 6 | Weather & Garden Station | Arduino Nano | 6 |
| 7 | Smart Home IoT | ESP32 | 7 |
| 8 | Robotic Arm | ESP32 | 9 |
| 9 | AutoBot Self-Driving Car | ESP32 | 5 |
| 10 | Vision AI Sorter | ESP32 | 7 |

Printed parts counts the different part designs in each kit. Every kit has 3 levels and 9 lessons.

## Bill of materials and wiring

The showcase lists the full contents and wiring of every kit. As an example, this is the **Explorer Rover** (Grade 5).

<details>
<summary>Electronics</summary>

| Qty | Part |
|:-:|:--|
| 1 | Arduino Nano and cable |
| 2 | TT gear motors 1:48 with 65 mm wheels |
| 1 | L298N motor driver |
| 1 | 15 mm ball caster |
| 1 | 2 × 18650 holder with switch (cells sold separately) |
| 1 | HC-SR04 ultrasonic sensor |
| 2 | TCRT5000 IR line-sensor modules |
| 1 | Buzzer, white LED and 220 Ω resistor |

</details>

| Component | Signal | Arduino Nano pin |
|:--|:--|:--|
| L298N, motor A | ENA / IN1 / IN2 | D5 / D7 / D8 |
| L298N, motor B | ENB / IN3 / IN4 | D6 / D9 / D10 |
| HC-SR04 sonar | TRIG / ECHO | D11 / D12 |
| Line sensor, left | OUT | A2 |
| Line sensor, right | OUT | A3 |
| Horn (buzzer) | Signal | D4 |
| Headlight (LED) | Signal | D13 |

## Setup

The site is static and has nothing to install. The 3D viewer uses JavaScript modules, so serve the folder rather than opening the file directly:

```bash
git clone https://github.com/Esmaileldeeb/paradox-kits.git
cd paradox-kits
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Usage

Pick a grade on the home page and choose **See it in 3D**. To link straight to a kit, use its id: `#/kit/g5-rover`.

This repository does not include lessons, firmware or printable files.

## Project structure

```text
.
├── index.html
├── css/              Styles
├── js/
│   ├── app.js        Pages and navigation
│   ├── data.js       Kit content in both languages
│   ├── i18n.js       Interface text
│   ├── circuit.js    Wiring diagram and wire table
│   ├── viewer3d.js   Viewer controls
│   └── model/        Three.js scene, kit assemblies and electronic parts
├── models/           Display meshes for the printed parts
├── img/              Kit pictures
├── assets/           README screenshot
└── vendor/           Three.js and Cairo font files
```

<!-- TODO: add a Roadmap section when you have planned work to list -->

## License

© Paradox Academy. All rights reserved. This is not an open-source project: please [ask first](mailto:info@paradoxacademy.org) before reusing the code, models, images or kit content.

## Credits

- [Three.js](https://threejs.org/) (MIT, see [vendor/three/LICENSE](vendor/three/LICENSE))
- [Cairo](https://fonts.google.com/specimen/Cairo) typeface
