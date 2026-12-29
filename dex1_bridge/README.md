# Pinc'Open as a Unitree Dex1-1 gripper

`pincopen_dex1_server.py` puts a Pinc'Open gripper on the same DDS topics as Unitree's Dex1-1
gripper. DDS is the publish-subscribe middleware the G1's software talks over. The server mirrors
Unitree's [dex1_1_service](https://github.com/unitreerobotics/dex1_1_service), the program that
runs a real Dex1-1.

This folder is an addition by MobiLab, the Autonomous Systems and Mobile Robotics Laboratory at
Santa Catarina State University (UDESC), Joinville, Brazil. It is not part of the original
[Pinc'Open by Pollen Robotics](https://github.com/pollen-robotics/PincOpen).

The bridge speaks the unmodified Dex1-1 DDS protocol, so Dex1-1 clients need no changes to talk to
it. One caveat: upstream xr_teleoperate waits for both the left and the right gripper before it
starts. With a single Pinc'Open, use the `dex1-one-gripper` branch of
[our xr_teleoperate fork](https://github.com/MOBILAB-UDESC/xr_teleoperate/tree/dex1-one-gripper)
(proposed in [pull request 1](https://github.com/MOBILAB-UDESC/xr_teleoperate/pull/1) against that
fork's `independent-dex3` branch; not yet on its `main` and not in Unitree's repository), or fit a
second Pinc'Open and run one bridge per side.

Two Dex1-1 clients are [xr_teleoperate](https://github.com/unitreerobotics/xr_teleoperate)
(`teleop_hand_and_arm.py --ee dex1`) and
[unitree_lerobot (formerly unitree_IL_lerobot)](https://github.com/unitreerobotics/unitree_lerobot).
The tests listed under Status used xr_teleoperate.

**Status (November 2026):** tested on MobiLab's G1 with one gripper on the right wrist and the robot
suspended from a gantry. The bridge ran on the G1's onboard computer and drove the gripper over DDS,
from the test client in this folder and from xr_teleoperate on the `dex1-one-gripper` branch. Two
grippers at once and the left side are not yet verified. The full list of what was tested and what
was not is in the root README, under [Status](../README.md#status).

## DDS interface

| | Topic | Type | Fields used |
|---|---|---|---|
| command | `rt/dex1/<side>/cmd` | `unitree_go MotorCmds_` | `cmds[0].q` |
| state | `rt/dex1/<side>/state` | `unitree_go MotorStates_` | `q`, `dq`, `tau_est`, `q_raw`, `lost` |

- `q` uses Dex1-1 units: `0` = closed, `5.4` rad = fully open. Commands outside that range are
  clamped. A command whose `q` is NaN is ignored.
- `kp`, `kd`, `dq`, `tau` are ignored; the STS3215 runs its own position loop.
- The bridge turns torque on when the first command arrives, not before. It does not turn torque off at
  start: if an earlier program left torque on, it stays on.
- After 1 s without a command, the gripper holds its current position with torque on (the Dex1-1
  service brakes). It follows again when the next command arrives.
- Ctrl+C (`SIGINT`), `SIGTERM` and `SIGHUP` (the terminal or SSH session closed) stop the server.
  It turns torque off and closes the serial port before it exits. A signal the program cannot
  catch, such as `kill -9`, skips this: if torque was on, it stays on.
- `tau_est` is the Feetech load scaled to the STS3215 stall torque, so it's approximate. Its sign
  follows `q`: positive pushes towards open.

## Install

The install block for the bridge environment (`.venv-dex1`) is in the root README, under
[Use it as a Unitree Dex1 gripper](../README.md#use-it-as-a-unitree-dex1-gripper). That is the one
place that lists every package and step.

`unitree_sdk2py` needs Python 3.8 or later and pins `cyclonedds==0.10.2`. PyPI has wheels of
`cyclonedds` 0.10.2 for CPython 3.7 to 3.10, and none for Linux aarch64. So the usable range is
Python 3.8 to 3.10. On a desk machine, use Python 3.10. On Linux aarch64, which includes the G1's
onboard computer, build CycloneDDS from source first, as the FAQ of the
[unitree_sdk2_python README](https://github.com/unitreerobotics/unitree_sdk2_python#faq) describes.

## Calibrate

Run the commands on this page from `dex1_bridge/` with the environment active
(`source .venv-dex1/bin/activate && cd dex1_bridge` from the repository root). Only one program can
hold the serial port, so first close any notebook kernel or server that has it open.

- `<port>` is the bus adapter's serial port: `/dev/ttyACM0` on Linux (the G1's onboard computer),
  `/dev/cu.usbmodem*` on macOS. To find it, run `ls /dev/ttyACM* /dev/ttyUSB*` on Linux or
  `ls /dev/cu.usbmodem*` on macOS.
- `<id>` is the servo's bus ID (6 if you followed Pollen's motor setup). The calibration saves it
  in `calibration.json`, so later commands do not need it.

The notebook and the server both read `calibration.json`, so they need a calibration first. The
`calibration.json` in the repository belongs to MobiLab's gripper. Calibrate yours before the first
run:

```bash
python pincopen_dex1_server.py --port <port> --calibrate --motor-id <id>
```

The command turns torque off and asks you to close the gripper fully by hand and press Enter, then
to open it fully and press Enter. It prints `closed_raw=... open_raw=... -> saved to ...` and
writes both end positions and the ID to `calibration.json`, next to the script. Pass `--motor-id`
on your first calibration: without it, `--calibrate` reuses the ID stored in the existing file,
which is the ID of MobiLab's servo.

The command stops with an error and saves nothing when the two positions are less than 200 steps
apart, or more than half a turn apart. The second case means the travel crosses the encoder's
0/4095 wraparound. Re-mount the servo horn near mid-range and calibrate again.

## Test

The quickest way is [`notebooks/dex1_bridge_tests.ipynb`](../notebooks/dex1_bridge_tests.ipynb)
(kernel "PincOpen Dex1 (py3.10)"). It runs the bridge in-process and checks the motor, the
calibration and the full DDS interface. Run it with the server stopped.

The steps below do the same from two terminals.

1. **State only.** Start the server, then in a second terminal watch the state while moving the
   gripper's fingers by hand. The bridge does not turn torque on until a command arrives:
   ```bash
   python pincopen_dex1_server.py --port <port> --side right
   python test_dex1_sweep.py --watch
   ```
   The server logs `PincOpen Dex1 server started`. Expect `q ≈ 0` closed and `q ≈ 5.4` open.
2. **Motion.** Keep your hands clear of the jaws. With the server running:
   ```bash
   python test_dex1_sweep.py --q 2.7   # move to half open and hold
   python test_dex1_sweep.py           # Unitree's sine sweep, q = 0.5..5.5 rad
   ```
3. **On the robot.** Run the server on a machine on the robot's network with `--network eth0`,
   then start xr_teleoperate with `--ee dex1`. A real Dex1-1 pair distinguishes its grippers by
   motor ID (0 = right, 1 = left); the bridge uses `--side` instead, so run one server per gripper.
   The full procedure and its safety notes are in
   [docs/g1_dex1_teleop.md](../docs/g1_dex1_teleop.md). Mounting and wiring are in
   [docs/g1_wrist_interface.md](../docs/g1_wrist_interface.md).

If the two processes don't see each other on a Mac, pass the same interface to both, e.g.
`-n en0` (or `-n lo0`).
