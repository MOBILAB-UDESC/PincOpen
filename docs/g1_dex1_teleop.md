# Pinc'Open as a Dex1-1 gripper on a Unitree G1

This guide covers running a Pinc'Open on a Unitree G1 so that software written for Unitree's Dex1-1 gripper
drives it over the robot's own DDS network. It goes from reaching the robot's computer to teleoperation with
a PICO controller through [xr_teleoperate](https://github.com/unitreerobotics/xr_teleoperate)
(`teleop_hand_and_arm.py --ee dex1`).

It was written from the setup at MobiLab, the Autonomous Systems and Mobile Robotics Laboratory at Santa
Catarina State University (UDESC), Joinville, Brazil, in November 2026, with one gripper on the right wrist.

MobiLab automates parts of this setup with internal helper scripts that are not published yet. Where the
manual equivalent could be checked against public material, this guide gives the commands. Where it could
not, the guide describes what has to be in place and says that no tested command is available. Steps 1, 2
and 6 have such gaps. Steps 3, 4 and 5 give complete commands, but they depend on the earlier steps: they
run in the conda environment that step 2 creates, and the smoke test in step 5 uses the Wi-Fi connection
from step 1.

In the diagram, PC2 is the G1's onboard development computer (a Jetson on MobiLab's robot), and `tv` is the
conda environment that the xr_teleoperate README creates (step 2).

```
PICO controller ──Wi-Fi──► xr_teleoperate on PC2 (--ee dex1 --input-mode controller)
                               │ rt/dex1/right/cmd    (unitree_go MotorCmds_, q 0..5.4 rad)
                               ▼ DDS, domain 0, eth0
                          pincopen_dex1_server.py (on PC2, conda env tv)
                               │ USB serial /dev/ttyACM0, 1 Mbit/s
                               ▼
                          Feetech/Waveshare bus adapter ── STS3215 (12 V) ── Pinc'Open
                               ▲ 12 V XT30 output of the G1
```

Related documents:

- Bridge reference (topics, units, behaviour): [../dex1_bridge/README.md](../dex1_bridge/README.md).
- Bridge environment on the laptop (`.venv-dex1`):
  [README, "Use it as a Unitree Dex1 gripper"](../README.md#use-it-as-a-unitree-dex1-gripper).
- Mechanics and wiring: [g1_wrist_interface.md](g1_wrist_interface.md).

## Safety

- **The teleoperation command in this guide is for a hanging robot only.** Without `--motion`,
  `teleop_hand_and_arm.py` releases the robot's motion mode, which is its balance controller, so a standing
  robot would fall. Standing teleoperation needs `--motion` and is not verified here.
- Do the first runs with the robot hanging from a gantry. Everything listed under [Tested](#tested) was done
  that way.
- Keep your hands clear of the jaws while the bridge runs. The bridge turns torque on when the first command
  arrives, and from then on the gripper moves.
- **Stopping the gripper.** When commands stop, the gripper does not open and does not go limp. After its
  1 s timeout the bridge holds the position the gripper has at that moment, with torque on. To turn torque
  off, stop the bridge: Ctrl+C, `SIGTERM`, or closing its terminal or SSH session (`SIGHUP`). The bridge
  then turns torque off before it exits. `kill -9` skips this: if torque was on, it stays on. With torque
  off the jaws move freely, so support anything the gripper holds.
- Have a second person hold the robot's remote, ready to press L2 + B (damping). The command in this guide
  gives no other way to damp the robot: L2 + B on the remote is the only stop.
- Read the warnings in section 3.5 of the
  [xr_teleoperate README](https://github.com/MOBILAB-UDESC/xr_teleoperate/blob/dex1-one-gripper/README.md)
  before you teleoperate.

## What you need

- **Laptop**: this repository, with `.venv-dex1` set up as in the
  [README](../README.md#use-it-as-a-unitree-dex1-gripper). The examples use macOS interface names (`en0`).
  On Linux, use your own.
- **Robot**: a Unitree G1 with its development computer (PC2), and the password of its user `unitree`. On
  MobiLab's G1, PC2 is a Jetson running Ubuntu 20.04.
- **Gripper**: mounted and wired as in [g1_wrist_interface.md](g1_wrist_interface.md). Its bus adapter is
  connected by USB to PC2 and powered from the 12 V XT30 output. Check the servo label: a 7.4 V STS3215 needs
  a buck converter.
- **Headset**: a PICO headset with its controllers, on a Wi-Fi network that PC2 can join.
- **Gantry and a second person**: see [Safety](#safety).

Placeholders in the commands:

- `g1` is an SSH alias for PC2. Step 1 sets it up.
- `<port>` is the bus adapter's serial port: `/dev/ttyACM0` on Linux (the G1's onboard computer),
  `/dev/cu.usbmodem*` on macOS.
- `<id>` is the servo's bus ID (6 if you followed Pollen's motor setup). It is saved in `calibration.json`,
  so later commands do not need it.

Commands on the robot activate the conda environment `tv` with
`source ~/miniconda3/etc/profile.d/conda.sh && conda activate tv`. That path is where Miniconda is installed
on MobiLab's robot. Change it if yours is elsewhere.

## 1. Reach the robot

Connect the laptop to the robot with an Ethernet cable. Give the laptop's Ethernet interface a static
address in `192.168.123.x` that the robot does not use. We use `192.168.123.222`. PC2 answers at
`192.168.123.164` by default, with user `unitree`.

Add an alias for PC2 to `~/.ssh/config` on the laptop:

```
Host g1
    HostName 192.168.123.164
    User unitree
```

```bash
ssh-copy-id g1     # optional: install your SSH key, so later commands do not ask for the SSH password
ssh g1 hostname    # check
```

Commands that need root on the robot are written as `ssh -t g1 'sudo ...'`. The `-t` gives `sudo` a terminal
for its password prompt.

**Wi-Fi.** PC2 also has to join the Wi-Fi network that the headset uses (interface `wlan0`). MobiLab does
this with an internal script that is not published yet, so this guide has no tested command for it. Once PC2
is on Wi-Fi, find its address and check it with the cable unplugged:

```bash
ssh g1 'ip -4 addr show wlan0'     # note the address
ping <wifi-address>
ssh unitree@<wifi-address>
```

**PC2 has no internet by default**, even on Wi-Fi. On MobiLab's robot the default route goes out `eth0` to
`192.168.123.1`, an address where nothing answers, and it wins over the Wi-Fi route. Check yours with
`ssh g1 'ip route'`. We did not change the robot's `eth0` configuration. This guide works around the missing
internet in two ways: packages are downloaded on the laptop and copied over (step 3), and git commits are
pushed to the robot over SSH (step 2).

## 2. Install xr_teleoperate on the robot

The bridge speaks the unmodified Dex1-1 DDS protocol, so Dex1-1 clients need no changes to talk to it. One
caveat: upstream xr_teleoperate waits for both the left and the right gripper before it starts. With a
single Pinc'Open, use the `dex1-one-gripper` branch of
[our xr_teleoperate fork](https://github.com/MOBILAB-UDESC/xr_teleoperate/tree/dex1-one-gripper) (proposed
in [pull request 1](https://github.com/MOBILAB-UDESC/xr_teleoperate/pull/1) against that fork's
`independent-dex3` branch; not yet on its `main` and not in Unitree's repository), or fit a second
Pinc'Open and run one bridge per side.

The branch adds three commits on top of `independent-dex3`:

- [5bacb9c](https://github.com/MOBILAB-UDESC/xr_teleoperate/commit/5bacb9c): teleoperation starts with one
  Dex1-1 gripper. After 10 s it continues with the gripper that answered.
- [911063d](https://github.com/MOBILAB-UDESC/xr_teleoperate/commit/911063d): with controllers, the index
  trigger closes the gripper and the middle-finger grip opens it. In upstream, the trigger alone sets the
  opening.
- [74f303c](https://github.com/MOBILAB-UDESC/xr_teleoperate/commit/74f303c): A on the right controller
  starts tracking, like `r` on the keyboard.

Only the first commit has run on hardware. See [Tested](#tested).

**What has to be on PC2.** The
[xr_teleoperate README](https://github.com/MOBILAB-UDESC/xr_teleoperate/blob/dex1-one-gripper/README.md)
describes each item:

- a conda environment named `tv` with Python 3.10 (section 1.1);
- the fork, on branch `dex1-one-gripper`, in `~/xr_teleoperate`, with its submodules checked out and the
  `teleimager` and `televuer` submodules installed with pip (section 1.1);
- `unitree_sdk2_python` installed in `tv` (section 1.2). `unitree_sdk2py` needs Python 3.8 or later and pins
  `cyclonedds==0.10.2`. PyPI has wheels of `cyclonedds` 0.10.2 for CPython 3.7 to 3.10, and none for Linux
  aarch64. So the usable range is Python 3.8 to 3.10. On Linux aarch64, which includes the G1's onboard
  computer, build CycloneDDS from source first, as the FAQ of the
  [unitree_sdk2_python README](https://github.com/unitreerobotics/unitree_sdk2_python#faq) describes;
- the certificate and key for `televuer`, which the headset's browser needs (section 1.1);
- the image service, which `teleop_hand_and_arm.py` contacts when it starts (section 3.1).

With internet on PC2, the README's commands apply as written, with its clone line replaced by:

```bash
git clone -b dex1-one-gripper https://github.com/MOBILAB-UDESC/xr_teleoperate.git ~/xr_teleoperate
cd ~/xr_teleoperate && git submodule update --init --depth 1
```

PC2 has no internet by default (step 1), so these commands do not work there without a workaround. MobiLab
installs all of the above with an internal script that shares the laptop's internet connection with the
robot over SSH during the install. That script is not published yet, and this guide has no tested manual
procedure for this step. One thing the script handles that you may also meet: on the Jetson, pip fails to
build `nlopt`, and the script installs `nlopt` with conda instead.

**Update the code on a robot without internet.** Once PC2 has a checkout, you can update it from a clone of
the fork on the laptop by pushing over SSH. Do this only while teleoperation is stopped.

If the robot has another branch checked out, push the branch and switch to it:

```bash
# on the laptop, in your clone of the fork
git push ssh://g1/home/unitree/xr_teleoperate dex1-one-gripper:refs/heads/dex1-one-gripper
ssh g1 'cd ~/xr_teleoperate && git checkout dex1-one-gripper && git log --oneline -1'
```

If the robot already has `dex1-one-gripper` checked out, git refuses a push into the checked-out branch.
Push to a side branch and fast-forward on the robot:

```bash
git push ssh://g1/home/unitree/xr_teleoperate dex1-one-gripper:refs/heads/dex1-one-gripper-next
ssh g1 'cd ~/xr_teleoperate && git merge --ff-only dex1-one-gripper-next && git branch -d dex1-one-gripper-next'
```

**Optional: run the branch's unit tests on the robot.** They use fake grippers on a private DDS domain (9)
bound to the loopback interface, so real grippers are not touched. They take about a minute.

```bash
ssh g1
source ~/miniconda3/etc/profile.d/conda.sh && conda activate tv
cd ~/xr_teleoperate
python -m unittest -v teleop.utils.test_button_release teleop.robot_control.test_dex1_gripper_controller
```

## 3. Install the bridge on the robot

The bridge runs in the same `tv` environment as xr_teleoperate. That environment already has
`unitree_sdk2py`. The bridge adds only `pyserial`.

The bridge alone needs less than step 2 installs. On PC2 it needs a Python 3.8 to 3.10 environment with
`unitree_sdk2py`, for which CycloneDDS has to be built from source on the Jetson (step 2), and `pyserial`.
MobiLab ran the bridge only in `tv`.

```bash
# serial port access for the robot user (log in again afterwards)
ssh -t g1 'sudo usermod -aG dialout unitree'

# pyserial into tv, downloaded on the laptop because the robot has no internet (step 1)
python3 -m pip download --no-deps --only-binary=:all: -d /tmp/wheels pyserial==3.5
scp /tmp/wheels/pyserial-3.5-py2.py3-none-any.whl g1:/tmp/
ssh g1 'source ~/miniconda3/etc/profile.d/conda.sh && conda activate tv && pip install --no-index /tmp/pyserial-3.5-py2.py3-none-any.whl'

# the bridge, from this repository's root
scp -r dex1_bridge g1:~/pincopen_dex1_bridge
```

If `~/pincopen_dex1_bridge` already exists on the robot, `scp -r` puts the copy inside it. Remove the old
directory first.

Find the adapter's serial port:

```bash
ssh g1 'ls -l /dev/serial/by-id'
```

MobiLab's Waveshare adapter is listed as `usb-1a86_USB_Single_Serial_<serial>-if00` and points to
`/dev/ttyACM0`.

## 4. Calibrate

The `calibration.json` in the repository belongs to MobiLab's gripper. Calibrate yours before the first run.

If you already calibrated your gripper on the laptop
([bridge README, "Calibrate"](../dex1_bridge/README.md#calibrate)), the copy in step 3 carried your
`calibration.json` to the robot and you can skip this step. Otherwise calibrate on the robot. Torque is off
and you move the gripper by hand:

```bash
ssh g1
source ~/miniconda3/etc/profile.d/conda.sh && conda activate tv
cd ~/pincopen_dex1_bridge
python pincopen_dex1_server.py --port <port> --motor-id <id> --calibrate
```

The command asks you to close the gripper fully and press Enter, then to open it fully and press Enter. It
writes `calibration.json` next to the script. Pass `--motor-id <id>` on this first calibration. Without it,
the command reuses the ID stored in the existing `calibration.json`, which is the ID of MobiLab's servo.
The [bridge README](../dex1_bridge/README.md#calibrate) describes the calibration in full.

## 5. Smoke test: bridge on the robot, client on the laptop

This test drives the gripper from the laptop over DDS, without xr_teleoperate. The gripper must be free to
move. Keep your hands clear of the jaws.

If Unitree's [`dex1_1_service`](https://github.com/unitreerobotics/dex1_1_service) is installed on the robot,
stop it first, so that only one process publishes on `rt/dex1/<side>/*`.

On the robot:

```bash
ssh g1
source ~/miniconda3/etc/profile.d/conda.sh && conda activate tv
cd ~/pincopen_dex1_bridge
python pincopen_dex1_server.py --port <port> --side right -n wlan0
```

Expect the log lines `motor <id> on <port>, ...` and `PincOpen Dex1 server started (Ctrl+C to stop)`.
Ctrl+C stops the bridge and turns torque off.

On the laptop, from this repository's root:

```bash
source .venv-dex1/bin/activate && cd dex1_bridge
python test_dex1_sweep.py --watch -n en0     # state only: q is about 0 closed and about 5.4 open, moved by hand
python test_dex1_sweep.py --q 2.7 -n en0     # torque on, holds half open
python test_dex1_sweep.py -n en0             # sine sweep
```

This runs DDS over Wi-Fi: `wlan0` on the robot and the laptop's Wi-Fi interface (`en0` on a Mac). Wi-Fi is
the transport that was tested, on MobiLab's network (2026-11-04). DDS discovery uses multicast, which some
access points block. If no state arrives, use the cable.

The cable is the alternative. It was not tested for this step. Pass `-n eth0` on the robot. On the laptop,
pass the Ethernet interface that has the `192.168.123.x` address (for example `en15` on a Mac with a USB
Ethernet adapter).

## 6. Teleoperate with the PICO controller

MobiLab runs this step through internal scripts that are not published yet. One reports the robot's motion
mode and whether the locomotion service answers. The other starts teleoperation. The commands below are the
direct equivalent. They were checked against the code on the `dex1-one-gripper` branch. They were not copied
from a tested session, so treat this step as a description and follow the
[xr_teleoperate README](https://github.com/MOBILAB-UDESC/xr_teleoperate/blob/dex1-one-gripper/README.md)
where the two differ.

Before you start: the robot hangs from the gantry, and a second person holds the remote
([Safety](#safety)). **The command in this step is for a hanging robot only.** It releases the robot's
motion mode, so a standing robot would fall.

Check the robot's motion mode and that the locomotion service answers. This guide has no public command for
that check. [Troubleshooting](#troubleshooting) records what we found after a fresh boot.

1. Start the bridge on `eth0` this time. It must use the same machine and DDS interface as xr_teleoperate.

   ```bash
   ssh g1
   source ~/miniconda3/etc/profile.d/conda.sh && conda activate tv
   cd ~/pincopen_dex1_bridge
   python pincopen_dex1_server.py --port <port> --side right -n eth0
   ```

2. Start xr_teleoperate's image service on PC2, as section 3.1 of its README describes.
   `teleop_hand_and_arm.py` asks that service for the camera configuration when it starts
   (`--img-server-ip`, default `192.168.123.164`, which is PC2 on the robot's wired network).

   The image server address is also handed to the headset. When the head camera has WebRTC enabled, the
   program gives the headset the address `https://<img-server-ip>:<webrtc_port>/offer` for the video. So on
   Wi-Fi, `--img-server-ip` must be an address the headset can reach. With WebRTC enabled, the README
   (section 2.2, step 3) also has you open the image service's page once in the headset's browser, to
   accept its certificate. Its example is `https://192.168.123.164:60001`.

3. Start teleoperation in a second SSH session:

   ```bash
   ssh g1
   source ~/miniconda3/etc/profile.d/conda.sh && conda activate tv
   cd ~/xr_teleoperate/teleop
   python teleop_hand_and_arm.py --arm G1_29 --ee dex1 --input-mode controller --network-interface eth0
   ```

   This command is for a hanging robot only. Do not add `--motion` while the robot hangs. Without
   `--motion`, the program releases the robot's motion mode, which is its balance controller, and drives
   the arms directly (the README calls this debug mode). That is how the hanging runs under
   [Tested](#tested) worked. A standing robot would fall. Standing teleoperation needs `--motion` and is
   not verified here.

   About 10 s after the start, xr_teleoperate logs
   `No state from the left gripper; controlling the right gripper only.` This is expected with one gripper.

   From this point the bridge has torque on (it logs `first command received, torque on`), before you start
   tracking. Keep your hands clear of the jaws.

4. Follow steps 1 to 6 under "Next steps" in section 2.2 of the README: put on the headset, join the Wi-Fi
   network, open the teleoperation page in the headset's browser and start the VR session. Steps 5 and 6
   below are the README's steps 7 and 8.

   The README gives the page address as `https://192.168.123.2:8012/?ws=wss://192.168.123.2:8012` and says
   that the IP must match the host's. The pattern is `https://<host-ip>:8012/?ws=wss://<host-ip>:8012`,
   where `<host-ip>` is the address at which the headset reaches the computer that runs
   `teleop_hand_and_arm.py`. With PC2 on Wi-Fi, that is the Wi-Fi address you noted in "1. Reach the
   robot".

5. **Align your arms with the robot's initial pose before you start tracking.** The README shows the pose
   (section 2.2, step 7). The alignment avoids sudden arm movements when tracking starts. At the head of
   the `dex1-one-gripper` branch, pressing and releasing A on the right controller also starts tracking (not
   tried on hardware). Keep your thumb off A until your arms are aligned.

6. Press `r` in the teleoperation terminal to start tracking. Press `q` to stop and exit. The README
   (section 3.6) recommends moving the arms close to their initial pose before you press `q`.

   After xr_teleoperate exits, the bridge holds the gripper where it is, with torque on. Stop the bridge
   with Ctrl+C to turn torque off.

**Right controller.** The table shows the mapping at the head of the `dex1-one-gripper` branch (commits
911063d and 74f303c). It passes its unit tests but has not been tried on hardware. The teleoperation run
under [Tested](#tested) used upstream's mapping instead: the trigger alone sets the opening (released is
open, pulled is closed), and tracking starts with `r`. The last commit with that mapping is 5bacb9c.

| Input | Effect |
|---|---|
| A (press and release) | starts tracking, like `r` in the teleoperation terminal |
| index trigger held | closes; a deeper pull is faster (a full pull takes about 1.5 s for the whole stroke) |
| middle-finger grip held | opens, at the same speeds |
| neither | stays where it is, and keeps holding a grasped object |

## Troubleshooting

- **Teleoperation stops after 10 s with `No state on rt/dex1/left/state or rt/dex1/right/state`.** The
  bridge is not running, or it is on another DDS interface. A common cause is a bridge still running with
  `-n wlan0` from the smoke test while teleoperation listens on `eth0`.
- **Upstream xr_teleoperate repeats `Waiting to subscribe dds...` and never starts.** It waits for both
  grippers. Use the `dex1-one-gripper` branch (step 2).
- **CycloneDDS fails with `does not match an available interface`.** The interface passed with `-n` or
  `--network-interface` does not exist at that moment, for example because the Ethernet cable came loose.
- **No state arrives over Wi-Fi.** DDS discovery uses multicast, which some access points block. Use the
  cable (step 5).
- **`No motor answering on id <id> at <port>`.** The bridge reached the serial port but the servo did not
  reply. Check that the adapter is powered (USB alone does not power the servo), and check the port and the
  ID.
- **The serial port cannot be opened.** Only one program can hold the port. Stop any other bridge or
  notebook that uses it. If the user was just added to `dialout`, log in again (step 3).
- **Motion mode after a fresh boot.** The motion mode is the robot's own motion control program, which
  keeps it balanced. xr_teleoperate's code names the two states debug mode and `ai` mode. On MobiLab's G1,
  after a fresh boot on 2026-11-05, the motion mode was `ai` but the locomotion service did not answer:
  `GetFsmId` returned 3102 and nothing listened on `rt/api/sport/request`. Hanging teleoperation still
  worked, because xr_teleoperate releases the motion mode itself and drives the arms directly. Standing
  teleoperation does not work in that state. L2 + B on the remote is the only stop.
- **SSH host keys.** Robots flashed from the same system image can have identical SSH host keys. If you
  manage several robots and need to tell them apart, give one of them new keys with
  `ssh -t g1 'sudo rm /etc/ssh/ssh_host_* && sudo dpkg-reconfigure openssh-server'`, then accept the new key
  on the laptop.

## Tested

Tested in November 2026 on MobiLab's G1, with one gripper on the right wrist and the robot suspended from a
gantry. The lists below hold the items that concern this guide. The full lists, with the mechanical items, are
in the README under [Status](../README.md#status).

- The bridge runs on the G1's onboard computer (PC2) and drives the gripper over DDS.
- 2026-11-04: state, hold and sweep worked over Wi-Fi (step 5).
- 2026-11-05: teleoperation with a PICO controller worked, using the `dex1-one-gripper` branch with
  upstream's trigger mapping.
- 2026-11-05: an operator grasped, lifted and released an apple by teleoperation.

Not yet verified:

- Two grippers at once, the left wrist, and teleoperation with the robot standing.
- The new trigger/grip mapping
  ([911063d](https://github.com/MOBILAB-UDESC/xr_teleoperate/commit/911063d)) and the A-button start
  ([74f303c](https://github.com/MOBILAB-UDESC/xr_teleoperate/commit/74f303c)) in the xr_teleoperate fork.
  They pass their unit tests but have not been tried on hardware.

## Not done yet

- Tested manual commands, or published scripts, for the parts this guide only describes: joining PC2 to
  Wi-Fi (step 1), installing xr_teleoperate on a robot without internet (step 2), and checking the robot's
  state and starting teleoperation (step 6).
- Starting the bridge automatically together with teleoperation.
- A udev rule that gives the bus adapter a stable device name.
- An install script for the bridge on the robot.

Questions about the G1 adapter, the bridge or this guide go to MobiLab through
<https://mobilab.joinville.udesc.br/mobilab/contact>. Pull requests are welcome at
<https://github.com/MOBILAB-UDESC/PincOpen>. Questions about the gripper itself go to the original project,
<https://github.com/pollen-robotics/PincOpen>.
