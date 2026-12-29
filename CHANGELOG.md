# Changelog of the MobiLab fork

This file lists the changes made to [Pinc'Open](https://github.com/pollen-robotics/PincOpen) by Pollen
Robotics in this fork. The fork is maintained by MobiLab, the Autonomous Systems and Mobile Robotics
Laboratory at Santa Catarina State University (UDESC), Joinville, Brazil.

- The fork is based on upstream commit
  [`1b5a3dc`](https://github.com/pollen-robotics/PincOpen/commit/1b5a3dc) of 2026-06-16.
- The original project's own history is in [docs/changelog.md](docs/changelog.md), unchanged.
- Dates in this file are YYYY-MM-DD.

The gripper's CAD files and the original project's documents are not modified.

## 2026-12-28

### Added

- `website/`: project website, deployed to GitHub Pages by `.github/workflows/website.yml`. It is one static
  page built on the Academic Project Page Template, with the colours, typefaces and buttons of MobiLab's own
  pages. Its fonts (IBM Plex and Newsreader) are stored in `website/static/fonts/` with their licenses, and the
  page loads nothing from other sites.
- Photos of MobiLab's build: `assets/images/g1_wrist_mount_front.jpg`,
  `assets/images/g1_wrist_mount_side.jpg` and `assets/images/pincopen_assembled.jpg`.
- `CHANGELOG.md` (this file), `CITATION.cff` and `THIRD_PARTY_NOTICES.md`.
- `LICENSES/`: texts of the third-party licenses: `Apache-2.0.txt` (LeRobot's G1 plug),
  `BSD-3-Clause-Unitree.txt` (Unitree's dex1_1_service), `MIT-Wuji-Technology.txt` (kept as a precaution),
  and `MIT-Bulma.txt` and `MIT-bulma-carousel.txt` (libraries used by the website).

### Changed

- `dex1_bridge/pincopen_dex1_server.py`:
  - `--port` is now required. The default, the device path of MobiLab's adapter on a Mac, is removed.
  - A command whose position is NaN is ignored, so the 1 s timeout holds the gripper.
  - A calibration whose closed and open positions are more than half a turn apart is rejected, because that
    travel crosses the encoder's 0/4095 wraparound.
  - `tau_est` now has the sign of `q`: positive pushes towards open.
  - `SIGHUP` (the terminal or SSH session closed) now stops the server and turns torque off, as `SIGINT` and
    `SIGTERM` already did.
  - The module docstring uses the names Pinc'Open and Dex1-1, and its usage lines show `--port` and
    `--motor-id`.
- `dex1_bridge/feetech.py`:
  - Goal positions are written in sign-magnitude form, the inverse of how positions are read.
  - A reply whose length byte is below 2 is rejected as malformed.
  - The unused constant `ID` is removed.
- `dex1_bridge/test_dex1_sweep.py`:
  - The client reads the state through a subscriber callback. It no longer freezes when the server stops
    publishing.
  - The file carries a notice for Unitree's dex1_1_service (BSD 3-Clause), whose test client it is modelled on.
- `.gitignore`: ignores `assets/videos/originals/` (full-size camera originals) and `cad/g1/concepts/`
  (work-in-progress CAD).
- `notebooks/feetech_test.ipynb` and `notebooks/dex1_bridge_tests.ipynb`:
  - Outputs and empty cells are removed.
  - The serial port defaults to `/dev/ttyACM0`, and the servo ID in `feetech_test.ipynb` defaults to 6.
  - The check messages cover the 7.4 V servo as well as the 12 V one. The supply-voltage check in
    `dex1_bridge_tests.ipynb` accepts 6 to 8.4 V or 10.5 to 13 V.
  - `dex1_bridge_tests.ipynb` starts with the calibration step.
  - `feetech_test.ipynb` has a note from MobiLab on the values its flash cell writes.
- `README.md` rewritten: fork notice, status, documentation index, acknowledgments, citation and a license
  section that names the third-party material.
- `docs/g1_dex1_teleop.md`, `docs/g1_wrist_interface.md` and `dex1_bridge/README.md` rewritten for publication.
  They now state what was tested and what was not, and the teleoperation guide says which steps have no
  tested public command.
- `cad/g1/vendor/NOTICE.md` now names `cad/stl/Interface_G1.stl` as a derived file and points to the license
  texts.
- Fork media moved from `docs/` to `assets/`: `assets/images/pincopen_open_close.gif`,
  `assets/images/pincopen_setup.jpg` and `assets/videos/pincopen_open_close.mp4`.
- `docs/changelog.md` restored to the original project's content. The fork's entries moved to this file.

## 2026-11-08

### Added

- `docs/g1_dex1_teleop.md`: guide to running the bridge on a Unitree G1 and teleoperating the gripper with
  xr_teleoperate.

## 2026-11-03

### Added

- `Interface_G1`, an adapter for the Unitree G1 wrist clamp: `cad/stl/Interface_G1.stl`, the plate as
  `cad/step/Interface_G1_Plate.step`, and the build script `cad/g1/build_interface_g1.py`.
- `cad/g1/vendor/unitree-g1-openarm-adapter.stl`: unmodified third-party file from LeRobot (Apache-2.0), the
  source of the adapter's plug. See [cad/g1/vendor/NOTICE.md](cad/g1/vendor/NOTICE.md).
- `docs/g1_wrist_interface.md`: G1 wrist dimensions, sources, printing, wiring and fitting notes, with
  `assets/images/g1_interface_drawing.png` and `assets/images/g1_interface_preview.png`.
- `dex1_bridge/`: DDS server that makes the gripper answer like a Unitree Dex1-1, with a Feetech serial
  driver, a calibration file and a test client.
- `notebooks/dex1_bridge_tests.ipynb`: tests for the bridge.
- A photo, an animation and a video of the gripper on the bench, first stored in `docs/` and moved to
  `assets/` on 2026-12-28.
- `.gitignore`.

### Changed

- `flash_and_tests/flash_test.ipynb` moved to `notebooks/feetech_test.ipynb` and edited: the serial port and
  the motor ID are variables, a ping check runs before any command, and a warning precedes the flash cell.
- `README.md` replaced with one for this fork. The original is at
  [pollen-robotics/PincOpen](https://github.com/pollen-robotics/PincOpen#readme).
