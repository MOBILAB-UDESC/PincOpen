# Pinc'Open on the Unitree G1

> **This repository is a fork of [pollen-robotics/PincOpen](https://github.com/pollen-robotics/PincOpen).**
> It adapts Pinc'Open by [Pollen Robotics](https://www.pollen-robotics.com) to the Unitree G1 humanoid robot.
> The fork is maintained by [MobiLab](https://mobilab.joinville.udesc.br), the Autonomous Systems and Mobile
> Robotics Laboratory at Santa Catarina State University (UDESC), Joinville, Brazil.
> The gripper itself is Pollen Robotics' design and is not changed here.

**[Project website](https://mobilab.joinville.udesc.br/PincOpen/)** |
**[Original project](https://github.com/pollen-robotics/PincOpen)** |
[Wrist adapter guide](docs/g1_wrist_interface.md) |
[Dex1-1 DDS bridge](dex1_bridge/README.md) |
[G1 teleoperation guide](docs/g1_dex1_teleop.md)

<p>
  <img src="assets/images/g1_wrist_mount_front.jpg" height="324" alt="Pinc'Open mounted on the wrist of MobiLab's Unitree G1">
  <a href="assets/videos/pincopen_open_close.mp4"><img src="assets/images/pincopen_open_close.gif" height="324" alt="Pinc'Open opening and closing on the bench"></a>
</p>

Left: Pinc'Open on the wrist of MobiLab's G1. Right: the gripper opening and closing on the bench
(click for the [video](assets/videos/pincopen_open_close.mp4)).

## About this fork

[Pinc'Open](https://github.com/pollen-robotics/PincOpen) is an open-source parallel gripper with two fingers.
Pollen Robotics derived it from the gripper of its Reachy 2 robot. Its custom parts are 3D printed, one
Feetech STS3215 servo drives it, and Pollen puts the cost at about 25 EUR.

**Unchanged from the original project:** the gripper's CAD files in `cad/step/` and `cad/stl/`, the assembly
instructions, the camera mount guide and the fingertip guide.

**Added by MobiLab:**

- **Wrist adapter.** `Interface_G1` is a printed part that replaces `Interface_ARM100`. It fits the wrist
  clamp of a Unitree G1 in place of Unitree's Dex1-1 gripper.
- **Dex1-1 DDS bridge.** `dex1_bridge/` is a server on DDS, the publish-subscribe middleware the G1's software
  talks over. It uses the same topics and message types as Unitree's `dex1_1_service`, so the gripper answers
  like a Dex1-1.
- **Notebooks.** `notebooks/feetech_test.ipynb` configures and tests the servo. It is the original project's
  `flash_and_tests/flash_test.ipynb`, moved and edited. `notebooks/dex1_bridge_tests.ipynb` tests the bridge.
- **G1 teleoperation guide.** `docs/g1_dex1_teleop.md` covers running the bridge on the robot and
  teleoperating with xr_teleoperate.
- **Project website.** `website/` holds the page published at
  [mobilab.joinville.udesc.br/PincOpen](https://mobilab.joinville.udesc.br/PincOpen/).

This README replaces the original one, which is still at
[pollen-robotics/PincOpen](https://github.com/pollen-robotics/PincOpen#readme). The fork is based on upstream
commit [`1b5a3dc`](https://github.com/pollen-robotics/PincOpen/commit/1b5a3dc) of 2026-06-16.

## Status

Tested in November 2026 on MobiLab's G1, with one gripper on the right wrist and the robot suspended from a
gantry. This section is the full list of what was tested and what was not. The guides repeat only the items
that concern them.

Working:

- The bridge runs on the G1's onboard computer and drives the gripper over DDS.
- State readout, position hold and the sine sweep worked over Wi-Fi (2026-11-04).
- Teleoperation with a PICO controller worked (2026-11-05). It used the `dex1-one-gripper` branch of our
  [xr_teleoperate fork](https://github.com/MOBILAB-UDESC/xr_teleoperate/tree/dex1-one-gripper), with the
  trigger mapping of upstream xr_teleoperate.
- An operator grasped, lifted and released an apple by teleoperation (2026-11-05).
- The printed adapter fits the wrist clamp and held the gripper through these runs.

Not yet verified:

- Play in the clamp with the clamp screws torqued.
- Clearance between the adapter plate and the clamp cover.
- Jaw orientation compared with a real Dex1-1. It is inferred from Unitree's URDF.
- Cable routing through the full wrist range.
- Two grippers at once, the left wrist, and teleoperation with the robot standing.
- The new trigger/grip mapping
  ([`911063d`](https://github.com/MOBILAB-UDESC/xr_teleoperate/commit/911063d)) and the A-button start
  ([`74f303c`](https://github.com/MOBILAB-UDESC/xr_teleoperate/commit/74f303c)) in the xr_teleoperate fork.
  They pass their unit tests but have not been tried on hardware.

## Build the gripper

The gripper is built as in the original project. Nothing in the build changes, except that the G1 needs
`Interface_G1` in place of `Interface_ARM100`.

- **Bill of materials and Onshape document.** They are linked from the
  [original README](https://github.com/pollen-robotics/PincOpen#readme), which this fork replaced. They are not
  stored in this repository.
- **Servo ID.** The gripper has one servo on its bus, so changing the servo's ID is optional. Keep the ID the
  servo has, set `ID` to it in [`notebooks/feetech_test.ipynb`](notebooks/feetech_test.ipynb) and pass it as
  `--motor-id` when you calibrate the bridge. LeRobot's
  [SO-101 guide](https://huggingface.co/docs/lerobot/so101#2-set-the-motors-ids-and-baudrates) says that new
  motors usually come with ID 1. The original README sets the ID to 6 with `lerobot/scripts/configure_motor.py`,
  a LeRobot script that is no longer at that path. LeRobot's current command is `lerobot-setup-motors`,
  described in the same guide. It sets up the motors of a whole arm one by one, and the gripper motor gets
  ID 6.
- **Printed parts.** STL and STEP files are in [`cad/stl/`](cad/stl/) and [`cad/step/`](cad/step/).
- **Assembly.** [Assembly instructions (PDF)](docs/PincOpen_Assembly_Instructions.pdf),
  [camera mount](docs/camera_mount_assemby.md) and [fingertips for better grip](docs/grip_tip.md) are in
  `docs/`, unchanged.

<img src="assets/images/pincopen_assembled.jpg" width="280" alt="A Pinc'Open printed and assembled at MobiLab, seen from the servo side">

A Pinc'Open printed and assembled at MobiLab.

## Quick start

The commands below use [uv](https://docs.astral.sh/uv/) to create the Python environments. Run them from the
repository root unless a step says otherwise.

Two placeholders appear in the commands:

- `<port>` is the serial port of the bus servo adapter: `/dev/ttyACM0` on Linux (the G1's onboard computer),
  `/dev/cu.usbmodem*` on macOS.
- `<id>` is the servo's bus ID (6 if you followed Pollen's motor setup). The calibration saves it in
  `calibration.json`, so later commands do not need it.

### Connect the servo

<img src="assets/images/pincopen_setup.jpg" width="600" alt="Pinc'Open connected to a Waveshare bus servo adapter">

Connect the servo through a Feetech/Waveshare bus servo adapter and power the adapter at the servo's rated
voltage. USB alone does not power the servo. MobiLab's servo is the 12 V version of the STS3215. There is also
a 7.4 V version, which must not be fed 12 V. Check the label on your servo before you power it.

Find the serial port:

```bash
ls /dev/cu.usbmodem*           # macOS
ls /dev/ttyACM* /dev/ttyUSB*   # Linux
```

Only one program can use the port at a time. Stop other notebook kernels or servers first.

### Configure and test the motor

```bash
uv venv --python 3.11 .venv
uv pip install --python .venv/bin/python \
  "pypot @ git+https://github.com/pollen-robotics/pypot.git@support-feetech-sts3215" \
  jupyterlab ipykernel
.venv/bin/jupyter lab notebooks/feetech_test.ipynb
```

In [`feetech_test.ipynb`](notebooks/feetech_test.ipynb), set `PORT` to `<port>` and `ID` to `<id>`. Then check
the positions by hand: open is about -140°, closed is about 0°. Only then run the flash cell, which writes the
angle limits and torque protection to the motor. Keep your hands clear of the jaws when you run the cells that
enable torque or move the gripper.

### Use it as a Unitree Dex1 gripper

[`dex1_bridge/`](dex1_bridge/) exposes the gripper on the same DDS topics as Unitree's
[`dex1_1_service`](https://github.com/unitreerobotics/dex1_1_service): `rt/dex1/<right|left>/cmd` and
`rt/dex1/<right|left>/state`, with `q = 0` closed and `q = 5.4` rad open.

Install the bridge environment and register its Jupyter kernel:

```bash
uv venv --python 3.10 .venv-dex1
uv pip install --python .venv-dex1/bin/python pyserial ipykernel matplotlib \
  "unitree_sdk2py @ git+https://github.com/unitreerobotics/unitree_sdk2_python.git"
.venv-dex1/bin/python -m ipykernel install --prefix .venv --name pincopen-dex1 --display-name "PincOpen Dex1 (py3.10)"
```

- Use Python 3.10. `unitree_sdk2py` needs Python 3.8 or later and pins `cyclonedds==0.10.2`. PyPI has wheels
  of `cyclonedds` 0.10.2 for CPython 3.7 to 3.10, and none for Linux aarch64. So the usable range is Python 3.8
  to 3.10.
- On Linux aarch64, which includes the G1's onboard computer, build CycloneDDS from source first, as the FAQ
  of the [unitree_sdk2_python README](https://github.com/unitreerobotics/unitree_sdk2_python#faq) describes.
- The last command registers the kernel inside `.venv`, so create `.venv` first (previous section).

Calibrate once per gripper, then start the server:

```bash
source .venv-dex1/bin/activate && cd dex1_bridge
python pincopen_dex1_server.py --calibrate --port <port> --motor-id <id>   # once per gripper
python pincopen_dex1_server.py --port <port> --side right
```

The `calibration.json` in the repository belongs to MobiLab's gripper. Calibrate yours before the first run.
The calibration is done by hand with torque off. [dex1_bridge/README.md](dex1_bridge/README.md#calibrate)
describes it.

Add `-n <interface>` to the server command to choose the DDS network interface, for example `-n eth0` on the
robot. The default is automatic. Ctrl+C stops the server and turns torque off.

Test the bridge in one of two ways:

- **Notebook, with the server stopped.** Open it with `.venv/bin/jupyter lab notebooks/dex1_bridge_tests.ipynb`
  from the repository root. Pick the kernel "PincOpen Dex1 (py3.10)", set `PORT` and run the cells from top to
  bottom. [`dex1_bridge_tests.ipynb`](notebooks/dex1_bridge_tests.ipynb) runs the bridge inside the notebook.
- **Test client, with the server running.** In a second terminal, from `dex1_bridge/` with `.venv-dex1`
  active. The sweep moves the jaws through nearly the full stroke, so keep your hands clear of them:

  ```bash
  python test_dex1_sweep.py --watch   # print the state, send nothing
  python test_dex1_sweep.py           # sine sweep, as in Unitree's test client
  ```

The bridge speaks the unmodified Dex1-1 DDS protocol, so Dex1-1 clients need no changes to talk to it. One
caveat: upstream xr_teleoperate waits for both the left and the right gripper before it starts. With a single
Pinc'Open, use the `dex1-one-gripper` branch of
[our xr_teleoperate fork](https://github.com/MOBILAB-UDESC/xr_teleoperate/tree/dex1-one-gripper) (proposed in
[pull request 1](https://github.com/MOBILAB-UDESC/xr_teleoperate/pull/1) against that fork's
`independent-dex3` branch; not yet on its `main` and not in Unitree's repository), or fit a second Pinc'Open
and run one bridge per side.

More detail is in [dex1_bridge/README.md](dex1_bridge/README.md).

### Mount it on a Unitree G1 wrist

[`cad/stl/Interface_G1.stl`](cad/stl/Interface_G1.stl) replaces `Interface_ARM100`, so the gripper fits the
wrist clamp of a Unitree G1 in place of the Dex1-1. See
[docs/g1_wrist_interface.md](docs/g1_wrist_interface.md) for the dimensions, print settings, wiring and the
checks to do on the robot.

### Teleoperate on the G1

[docs/g1_dex1_teleop.md](docs/g1_dex1_teleop.md) covers running the bridge on the robot and teleoperating with
xr_teleoperate. The program is `teleop_hand_and_arm.py`, run with `--ee dex1`. The guide's command is for a
robot hanging from a gantry. Read its [Safety](docs/g1_dex1_teleop.md#safety) section first.

## Repository layout

| Path | Content |
|---|---|
| `cad/step/`, `cad/stl/` | Gripper parts from the original project, unchanged. MobiLab added `cad/stl/Interface_G1.stl` and `cad/step/Interface_G1_Plate.step` |
| `cad/g1/` | Build script for `Interface_G1`. `cad/g1/vendor/` holds the LeRobot G1 plug it starts from, with its notice |
| `dex1_bridge/` | Dex1-1 DDS server, Feetech serial driver, calibration file and test client |
| `notebooks/` | `feetech_test.ipynb` configures and tests the servo. `dex1_bridge_tests.ipynb` tests the bridge |
| `docs/` | Assembly documents from the original project, unchanged, plus MobiLab's two G1 guides |
| `assets/` | Images and videos used by the documents. MobiLab added `assets/images/g1_*`, `pincopen_assembled.jpg`, `pincopen_setup.jpg`, `pincopen_open_close.gif` and `assets/videos/pincopen_open_close.mp4`. The rest come from the original project |
| `website/` | Project website, deployed to GitHub Pages by `.github/workflows/website.yml` |
| `LICENSES/` | Texts of the third-party licenses listed in `THIRD_PARTY_NOTICES.md`. The licenses of the website's fonts are in `website/static/fonts/` |
| `LICENSE` | CC BY-SA 4.0, the original project's license file |
| `CHANGELOG.md`, `CITATION.cff`, `THIRD_PARTY_NOTICES.md` | The fork's changes, how to cite it, and third-party notices |

## Documentation

| Document | Content | Source |
|---|---|---|
| [docs/PincOpen_Assembly_Instructions.pdf](docs/PincOpen_Assembly_Instructions.pdf) | Printing and assembling the gripper | Original |
| [docs/camera_mount_assemby.md](docs/camera_mount_assemby.md) | Mount for an Intel RealSense D405 camera | Original |
| [docs/grip_tip.md](docs/grip_tip.md) | Fingertips for better grip | Original |
| [docs/changelog.md](docs/changelog.md) | Update history of the original project | Original |
| [docs/contact.md](docs/contact.md) | Contacts of the original author and Pollen Robotics | Original |
| [docs/g1_wrist_interface.md](docs/g1_wrist_interface.md) | G1 wrist adapter: dimensions, printing, assembly, wiring | MobiLab |
| [docs/g1_dex1_teleop.md](docs/g1_dex1_teleop.md) | Running the bridge on a G1 and teleoperating | MobiLab |
| [dex1_bridge/README.md](dex1_bridge/README.md) | Dex1-1 DDS bridge: interface, calibration, tests | MobiLab |
| [CHANGELOG.md](CHANGELOG.md) | Changes made in this fork | MobiLab |
| [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) | Third-party material and its licenses | MobiLab |

"Original" means the file comes from pollen-robotics/PincOpen and is not modified.

## Changes from upstream

Compared with upstream commit `1b5a3dc`, this fork:

- adds the G1 wrist adapter, the Dex1-1 DDS bridge, a bridge test notebook, two guides, photos and a video of
  MobiLab's build, and the website;
- moves `flash_and_tests/flash_test.ipynb` to `notebooks/feetech_test.ipynb` and edits it;
- replaces `README.md`.

The gripper's CAD files and the original documents are not modified. [CHANGELOG.md](CHANGELOG.md) lists every
change with its date.

## Acknowledgments

- **[Pinc'Open](https://github.com/pollen-robotics/PincOpen) by
  [Pollen Robotics](https://www.pollen-robotics.com).** [Augustin Crampette](https://github.com/augustin-crampette)
  is the author and maintainer of Pinc'Open. All credit for the gripper belongs to the original project.
- **People the original project thanks.** [Antoine Pirrone](https://github.com/apirrone) for demos, advice and
  feedback. [Pierre Rouanet](https://github.com/pierre-rouanet) for the Feetech motor integration in pypot.
  Jeremy Laville and Matthieu Lapeyre for mechanical advice and for co-developing the original Reachy 2
  "Pincette" gripper. [Xingdong Zuo](https://github.com/zuoxingdong) for the camera mount assembly guide.
- **[LeRobot](https://github.com/huggingface/lerobot).** The plug half of `Interface_G1` comes from LeRobot's
  [Unitree G1 hardware modifications](https://huggingface.co/datasets/lerobot/unitree-g1-hardware-modifications).
- **[Unitree Robotics](https://github.com/unitreerobotics).**
  [dex1_1_service](https://github.com/unitreerobotics/dex1_1_service) defines the DDS interface that the bridge
  implements. The bridge uses [unitree_sdk2_python](https://github.com/unitreerobotics/unitree_sdk2_python), and
  teleoperation uses [xr_teleoperate](https://github.com/unitreerobotics/xr_teleoperate).
- **[pypot](https://github.com/pollen-robotics/pypot)** by Pollen Robotics, used by the motor notebook.
- **[Academic Project Page Template](https://github.com/eliahuhorwitz/Academic-project-page-template)**, the
  base of the website.

## Citation

If you use the wrist adapter or the bridge, please cite this repository and credit the original Pinc'Open by
Pollen Robotics. GitHub also reads [CITATION.cff](CITATION.cff).

```bibtex
@misc{mobilab2026pincopeng1,
  title        = {{Pinc'Open} on the {Unitree G1}: A Wrist Adapter and {Dex1} {DDS} Bridge},
  author       = {{MobiLab UDESC}},
  year         = {2026},
  howpublished = {\url{https://github.com/MOBILAB-UDESC/PincOpen}},
  note         = {Autonomous Systems and Mobile Robotics Laboratory, Santa Catarina State University (UDESC). Fork of Pinc'Open by Pollen Robotics, \url{https://github.com/pollen-robotics/PincOpen}}
}
```

## License

Pinc'Open by Pollen Robotics is licensed under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); see [LICENSE](LICENSE). This repository is an
adaptation of it. MobiLab's additions and changes, listed in [CHANGELOG.md](CHANGELOG.md), are released under
the same license.

Third-party material keeps its own license. This applies to the vendored LeRobot plug
`cad/g1/vendor/unitree-g1-openarm-adapter.stl` and to the plug half of `cad/stl/Interface_G1.stl`, which are
under the Apache License 2.0, and to the libraries, icons and fonts bundled with the website. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and
[cad/g1/vendor/NOTICE.md](cad/g1/vendor/NOTICE.md). The license texts are in [`LICENSES/`](LICENSES/), except
the font licenses, which sit next to the fonts in `website/static/fonts/`. The MobiLab logo in the site icon
is a mark of the lab and is not covered by the CC BY-SA license.

This project is not affiliated with or endorsed by Pollen Robotics, Unitree Robotics or Hugging Face.

## Questions and contributions

- Questions about the G1 adapter, the bridge or the guides go to MobiLab through the
  [contact page](https://mobilab.joinville.udesc.br/mobilab/contact).
- Pull requests are welcome at [this repository](https://github.com/MOBILAB-UDESC/PincOpen).
- Questions about the gripper itself go to the [original project](https://github.com/pollen-robotics/PincOpen).
