# Third-party notices

This repository is a fork of [Pinc'Open](https://github.com/pollen-robotics/PincOpen) by Pollen Robotics,
which is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (see
[LICENSE](LICENSE)). The additions made by MobiLab, the Autonomous Systems and Mobile Robotics Laboratory at
Santa Catarina State University (UDESC), Joinville, Brazil, are released under the same license.

The material listed below comes from other parties and keeps its own license. License texts are in
[`LICENSES/`](LICENSES/), except the font licenses, which sit next to the fonts in
[`website/static/fonts/`](website/static/fonts/).

## G1 wrist plug from LeRobot

- **Files:** `cad/g1/vendor/unitree-g1-openarm-adapter.stl`, an unmodified copy, and
  `cad/stl/Interface_G1.stl`, which is derived from it.
- **Source:** [lerobot/unitree-g1-hardware-modifications](https://huggingface.co/datasets/lerobot/unitree-g1-hardware-modifications)
  on Hugging Face, `STLs/unitree-g1-openarm-adapter.stl`, revision
  `a253ba15672f55161b688fc824393ec0b946dbf0`.
- **License:** Apache License 2.0, as declared on the dataset card. Text:
  [`LICENSES/Apache-2.0.txt`](LICENSES/Apache-2.0.txt).
- **Changes:** `cad/stl/Interface_G1.stl` keeps the plug of the LeRobot adapter (everything below
  y = 16.5 mm) and replaces its OpenArm mounting plate with a plate designed by MobiLab in 2026. The plug
  stays under the Apache License 2.0. Details are in [cad/g1/vendor/NOTICE.md](cad/g1/vendor/NOTICE.md).

## Wuji Technology G1 docking adapter (precaution)

- **Scope of the claim:** the LeRobot dataset card reports that 4,379 vertices of its adapter coincide with
  Wuji Technology's
  [G1 docking adapter](https://github.com/wuji-technology/wuji-description/tree/main/hand/attachment/unitree-g1-attachment)
  within 0.00001 mm, and that the two adapters have different mounting geometry. The card does not say that
  the LeRobot adapter derives from Wuji's file, and this repository does not claim it either.
- **License:** Wuji's repository is under the MIT License, Copyright (c) 2025 Wuji Technology. The text is
  kept here as a precaution: [`LICENSES/MIT-Wuji-Technology.txt`](LICENSES/MIT-Wuji-Technology.txt).

## Unitree dex1_1_service

- **Files:** `dex1_bridge/pincopen_dex1_server.py` and `dex1_bridge/test_dex1_sweep.py`.
- **Source:** [unitreerobotics/dex1_1_service](https://github.com/unitreerobotics/dex1_1_service).
- **Relation:** the bridge is a new implementation of the service's DDS interface (topics, message types
  and units). `dex1_bridge/test_dex1_sweep.py` is modelled on its test client, `test_dex1_1_gripper_server`.
- **License:** BSD 3-Clause License, Copyright (c) 2016-2025 HangZhou YuShu TECHNOLOGY CO.,LTD. ("Unitree
  Robotics"). Text: [`LICENSES/BSD-3-Clause-Unitree.txt`](LICENSES/BSD-3-Clause-Unitree.txt).

## Material used by the website

The website is one static page, `website/index.html`. Its layout comes from the Academic Project Page Template
and uses Bulma. Its colours, typefaces and buttons follow MobiLab's own pages. Everything it needs is stored in
`website/`, and the page loads nothing from other sites. Paths in the table are relative to `website/`.

| Material | Files | License |
|---|---|---|
| [Academic Project Page Template](https://github.com/eliahuhorwitz/Academic-project-page-template) | Structure of `index.html`, and the starting point of `static/css/index.css` and `static/js/index.js` | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The template was adapted from the [Nerfies](https://nerfies.github.io) project page |
| [Bulma](https://bulma.io) 0.9.1 | `static/css/bulma.min.css` | MIT License, Copyright (c) 2020 Jeremy Thomas. Text: [`LICENSES/MIT-Bulma.txt`](LICENSES/MIT-Bulma.txt) |
| [bulma-carousel](https://www.npmjs.com/package/bulma-carousel) 4.0.4 | `static/css/bulma-carousel.min.css`, `static/js/bulma-carousel.min.js` | MIT License, Copyright (c) 2018 CreativeBulma. Text: [`LICENSES/MIT-bulma-carousel.txt`](LICENSES/MIT-bulma-carousel.txt) |
| [Font Awesome Free](https://fontawesome.com) 5.15.1 icons | Six icons, copied into `index.html` as inline SVG | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), by Fonticons, Inc. |
| [IBM Plex](https://github.com/IBM/plex) Sans and IBM Plex Mono typefaces | [`static/fonts/IBMPlexSans-var-latin.woff2`](website/static/fonts/IBMPlexSans-var-latin.woff2), [`static/fonts/IBMPlexMono-400-latin.woff2`](website/static/fonts/IBMPlexMono-400-latin.woff2), [`static/fonts/IBMPlexMono-500-latin.woff2`](website/static/fonts/IBMPlexMono-500-latin.woff2) | [SIL Open Font License 1.1](https://openfontlicense.org), Copyright (c) 2017 IBM Corp. Text: [`static/fonts/OFL-IBM-Plex.txt`](website/static/fonts/OFL-IBM-Plex.txt) |
| [Newsreader](https://github.com/productiontype/Newsreader) typeface | [`static/fonts/Newsreader-var-latin.woff2`](website/static/fonts/Newsreader-var-latin.woff2) | [SIL Open Font License 1.1](https://openfontlicense.org), Copyright 2020 The Newsreader Project Authors. Text: [`static/fonts/OFL-Newsreader.txt`](website/static/fonts/OFL-Newsreader.txt) |

### Logo

The site icon (`website/static/images/favicon.ico`, `favicon-192.png` and `apple-touch-icon.png`) and the
image `website/static/images/social_preview.jpg` show the MobiLab logo. The logo is a mark of the lab and is
not covered by the repository's CC BY-SA 4.0 license.

## Software that is installed, not included

The instructions install other software, among it pypot, unitree_sdk2_python, CycloneDDS, pyserial,
JupyterLab, CadQuery, trimesh and xr_teleoperate. This repository does not contain any of it. Each is under its
own license.

## Affiliation

This project is not affiliated with or endorsed by Pollen Robotics, Unitree Robotics, Hugging Face, Wuji
Technology, IBM, the Newsreader Project Authors or any other third party named above.
