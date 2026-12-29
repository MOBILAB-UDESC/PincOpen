# Pinc'Open on the Unitree G1 wrist

**Status (November 2026):** tested at MobiLab, the Autonomous Systems and Mobile Robotics Laboratory at Santa Catarina State University (UDESC), Joinville, Brazil. One gripper was mounted on the right wrist of MobiLab's G1, with the robot suspended from a gantry. The printed adapter fits the wrist clamp and held the gripper through the bridge tests (2026-11-04) and teleoperation with a PICO controller (2026-11-05). The open items are listed under [Still to confirm on the robot](#still-to-confirm-on-the-robot).

This page covers mounting Pinc'Open on a Unitree G1 wrist in place of Unitree's Dex1-1 gripper. It applies to the wrist that holds its hand in a clamp (the EDU and Flagship versions, see [G1 wrist](#g1-wrist-edu--flagship)). The [Dex1-1 DDS bridge](../dex1_bridge/README.md) then puts the gripper on the Dex1-1 DDS topics, so Dex1-1 clients can command it. There is one caveat for xr_teleoperate with a single gripper, described under [Run](#run).

Unitree publishes no drawing or CAD of the wrist socket. This page collects what is published, what was measured, and what we have and have not yet verified on the robot.

![Interface_G1 preview](../assets/images/g1_interface_preview.png)

<p>
  <img src="../assets/images/g1_wrist_mount_side.jpg" width="300" alt="Pinc'Open on the wrist of MobiLab's G1, seen from the side">
  <img src="../assets/images/g1_wrist_mount_front.jpg" width="300" alt="Pinc'Open on the wrist of MobiLab's G1, seen from the front">
</p>

Pinc'Open on the wrist of MobiLab's G1, held in the wrist clamp by the printed adapter. Left: from the side, with the servo cable leaving the gripper. Right: from the front, with the jaws partly open.

![Interface_G1 drawing](../assets/images/g1_interface_drawing.png)

## Parts

| File | What it is |
|---|---|
| [`cad/stl/Interface_G1.stl`](../cad/stl/Interface_G1.stl) | Printable adapter: G1 plug + Pinc'Open plate, one solid, 56 × 29.5 × 56 mm |
| [`cad/step/Interface_G1_Plate.step`](../cad/step/Interface_G1_Plate.step) | Editable STEP of the Pinc'Open plate only (same coordinates as the STL) |
| [`cad/g1/build_interface_g1.py`](../cad/g1/build_interface_g1.py) | Script that builds both files from the dimensions below |
| [`cad/g1/vendor/`](../cad/g1/vendor/) | The G1 plug it starts from (LeRobot, Apache-2.0, see [`NOTICE.md`](../cad/g1/vendor/NOTICE.md)) |

The adapter replaces `Interface_ARM100` (the SO-100 mount). The other Pinc'Open parts don't change.

### Why the plug is reused instead of remodelled

The only geometry known to fit a real G1 clamp is the printed plug from LeRobot's [G1 hardware modifications](https://huggingface.co/datasets/lerobot/unitree-g1-hardware-modifications). Its dataset card reports that 4,379 vertices of that adapter coincide with [Wuji's G1 docking adapter](https://github.com/wuji-technology/wuji-description/tree/main/hand/attachment/unitree-g1-attachment) within 0.00001 mm. The card also says that the two adapters have different mounting geometry, and it does not claim a tolerance over the whole mating interface.

The plug exists only as a mesh, so the script keeps it unchanged and models only the plate (in CadQuery). That way the part that enters the clamp keeps the LeRobot geometry, and the part we designed is still an editable STEP.

## Dimensions

### Pinc'Open side (measured from `cad/step/Interface_ARM100.step`)

- **4 holes, 44.0 × 11.2 mm rectangle**, centred on the back face of `Top_Plate` / `Bottom_Plate` (2 holes in each). The holes in the plates are Ø2.5 pilots.
- **Screws**: 4× thermoplastic (self-tapping) **2.5 × 8 mm**, the same as the rest of the bill of materials (BOM). Their heads sit in Ø6.5 counterbores on the arm side; 2 mm of plate stays under each head.
- The jaws travel along the 44 mm axis.

### G1 plug (LeRobot `unitree-g1-openarm-adapter.stl`, in mm)

- The body that enters the wrist is 28.0 × 49.6 mm in footprint and 21.5 mm deep, from y = −5 to y = 16.5 in the drawing. It has two rails on the bottom face.
- The plug seats against the wrist at **y = 16.5**. The Pinc'Open plate starts there: Ø56 × 8 mm, the same outline as the LeRobot plate, so it clears the wrist the same way.
- The OpenArm plate's 4× Ø3.2 holes on a 27 × 27 mm square are not used.

### G1 wrist (EDU / Flagship)

From Unitree's assembly guides ([Dex3-1](https://www.unitree.com/images/G1-Flagship%20Version%20A&B%20Terminal%20Three-Fingered%20Dexterous%20Hand%20Dex3-1%20Disassembly%20and%20Assembly%20Guide%20Manual%20V1.1.pdf), [Inspire hand](https://www.unitree.com/images/G1-Flagship%20Version%20C%20End%20Dexterous%20Hand%20Disassembly%20and%20Assembly%20Guide%20Manual.pdf)):

- The hand's plug sits in the wrist socket. A **clamp hoop is tightened with 2× M3** screws (reportedly M3×10).
- A **cover held by 2× M2** screws (reportedly M2×5) protects the hand's power connector.
- The hand cable runs along the arm in clips (M4) to a signal connector on the robot's back.
- There is no bolt circle and no ISO flange.
- The Basic/Standard G1 reportedly uses 6× M3 screws instead (from a [third-party catalogue](https://atlas.birdwave.io/port-types/unitree-g1-wrist-clamp), not verified). This adapter is only for the clamp-plug wrist.

From the official URDF ([unitree_ros `g1_description`](https://github.com/unitreerobotics/unitree_ros/tree/master/robots/g1_description), `g1_29dof_mode_15_with_dex1_1.urdf`):

- **Hand frame**: `left/right_base_joint` sits 41.5 mm along x from `*_wrist_yaw_link`.
- **Dex1-1 masses**: the base is 0.191 kg and each finger is 0.087 kg. The **jaws travel along wrist ±Y**.
- **Orientation, inferred**: the wrist-yaw mesh is about 36 mm wide along Y and 60 mm along Z. The plug STL's centre is offset 3.1 mm along x, which matches the wrist face's 3.2 mm Y offset. Together these put the plug's **28 mm side along wrist Y**.
- **Result**: the adapter orients the Pinc'Open jaws along the plug's 28 mm side, the same way as the Dex1-1 in the URDF. This orientation also leaves all 4 screw heads outside the plug, where you can reach them.

Other figures:

- **Wrist motors** ([`motor_info.md`](https://github.com/unitreerobotics/unitree_ros/blob/master/robots/g1_description/motor_info.md)): the effort limit is 13.4 N·m for pitch and yaw, and 41 N·m for roll.
- **Arm payload**: about 2 kg (about 3 kg on the EDU), per the Robot specifications table of Unitree's [G1 developer documentation](https://support.unitree.com/home/en/G1_developer/about_G1).
- **Mass**: Unitree lists the Dex1-1 at 550 g ([product page](https://www.unitree.com/Dex1-1)). The URDF's inertial masses above sum to 365 g. The adapter's volume is 39.2 cm³, which is about 50 g in PETG at 100% infill.

## Print

- **Material**: PETG or ASA, 0.4 mm nozzle.
- **Infill**: **100%**. The plug carries the whole gripper through the clamp.
- **Orientation**: put the flat gripper-side face of the plate on the bed, with the plug pointing up. Every hole and counterbore is then vertical and opens upward, and the plug's clamp faces are walls, so the part needs no support.
- **Fit**: test the plug in the wrist before mounting the gripper. If it's tight, sand the rails lightly rather than scaling the model.

## Assemble

Power the robot off first.

1. Screw the adapter onto the back of the gripper with 4× 2.5 × 8 thermoplastic screws, inserted from the plug side into the Top/Bottom_Plate pilot holes. The pattern is symmetric, so the servo can face either way; pick the side that routes its cable best on each arm.
2. Remove the stock hand: loosen the clamp (2× M3) and the connector cover (2× M2).
3. Insert the plug with the jaws travelling along the wrist's Y axis, as the URDF places the Dex1-1. Tighten the clamp, then refit the cover over the (unused) hand connector.

## Wire

Power the robot off first.

The wrist hand connector's pinout and voltage are not published, so **leave it unused**. Run a separate cable along the arm instead, as LeRobot did, held in the existing cable clips or with Velcro ties.

What the wiring needs:

- an XT30 lead from the robot's 12 V output to the power input of the bus servo adapter;
- a USB cable from the bus servo adapter to PC2;
- for a 7.4 V servo, a buck converter between the 12 V output and the adapter;
- the separate cable that runs along the arm, from the adapter to the gripper's servo.

The connections:

- **Power**: the G1's electrical interface has XT30 outputs of 58 V/5 A (battery voltage), 24 V/5 A and **12 V/5 A**. The "Electrical Interface" section of Unitree's [G1 developer documentation](https://support.unitree.com/home/en/G1_developer/about_G1) lists them and shows where they are.
  - Standard (7.4 V) STS3215: take the 12 V XT30 through a buck converter set to 7.4 V (3 A or more).
  - 12 V STS3215: connect the 12 V output directly.
  - Check the label on your servo before powering it. Do not feed 12 V to a 7.4 V servo.
- **Bus**: put the Feetech/Waveshare bus servo adapter near the shoulder or in a backpack, and connect it by USB to **PC2**, the G1's onboard development computer (a Jetson). It shows up as `/dev/ttyACM*` or `/dev/ttyUSB*`.
- **Routing**: move the wrist through its full pitch, yaw and roll range before tightening the ties, so nothing pulls or snags.

## Run

Install and network setup on the robot are covered in [g1_dex1_teleop.md](g1_dex1_teleop.md). Read its [Safety](g1_dex1_teleop.md#safety) section before the gripper moves on the robot. The bridge itself is described in [dex1_bridge/README.md](../dex1_bridge/README.md).

Calibrate once per gripper, as [dex1_bridge/README.md](../dex1_bridge/README.md#calibrate) describes. The `calibration.json` in the repository belongs to MobiLab's gripper.

Then, on PC2, from the folder that holds the bridge, start the server as on a desk:

```bash
python pincopen_dex1_server.py --port <port> --side right -n <dds-iface>
```

- `<port>` is the bus adapter's serial port: `/dev/ttyACM0` on Linux (the G1's onboard computer), `/dev/cu.usbmodem*` on macOS.
- `<dds-iface>` is the network interface the bridge shares with its Dex1-1 client. Use `eth0` when the client also runs on PC2, as xr_teleoperate does in the teleoperation guide.
- If Unitree's `dex1_1_service` is installed, stop it first so that only one process publishes on `rt/dex1/<side>/*`.
- Run one bridge per gripper, each with its own serial port and `--side`.
- Keep your hands clear of the jaws while the bridge runs. Ctrl+C stops it and turns torque off.

xr_teleoperate (`teleop_hand_and_arm.py --ee dex1`) then commands Pinc'Open as it would a Dex1-1.

The bridge speaks the unmodified Dex1-1 DDS protocol, so Dex1-1 clients need no changes to talk to it. One caveat: upstream xr_teleoperate waits for both the left and the right gripper before it starts. With a single Pinc'Open, use the `dex1-one-gripper` branch of [our xr_teleoperate fork](https://github.com/MOBILAB-UDESC/xr_teleoperate/tree/dex1-one-gripper) (proposed in [pull request 1](https://github.com/MOBILAB-UDESC/xr_teleoperate/pull/1) against that fork's `independent-dex3` branch; not yet on its `main` and not in Unitree's repository), or fit a second Pinc'Open and run one bridge per side.

## Rebuild or change the adapter

```bash
uv venv --python 3.11 .venv-cad
uv pip install --python .venv-cad/bin/python cadquery trimesh manifold3d networkx scipy shapely matplotlib
.venv-cad/bin/python cad/g1/build_interface_g1.py --drawing
```

The dimensions are constants at the top of the script.

- `--jaw-axis plug_long` turns the jaws 90°. In that orientation the screw heads land inside the plug footprint, so the script stops with an error.
- If you need that orientation, add Ø6.5 access bores through the plug and use longer screws. First check, on the mesh, that the bores miss the rails and the clamp contact faces.

## Still to confirm on the robot

Checked in November 2026 on MobiLab's G1:

- [x] Clamp fit of the printed plug. The adapter fits the wrist clamp and held the gripper through the bridge tests and the teleoperation runs, on the right wrist with the robot suspended from a gantry.

Not yet verified:

- [ ] Play in the clamp with the clamp screws torqued.
- [ ] Clearance between the adapter plate and the clamp cover, and which plug face sits under the cover.
- [ ] Jaw orientation compared with a real Dex1-1. Remove a Dex1-1 and check that its jaws travel parallel to its plug's **short (28 mm)** side. The orientation above is inferred from Unitree's URDF and meshes, not from a photo.
- [ ] Cable routing through the full wrist range.
- [ ] Two grippers at once, the left wrist, and teleoperation with the robot standing.

The list of everything tested, with the software items, is in the root README under [Status](../README.md#status).

If you check one of these on your robot, tell MobiLab through the [contact page](https://mobilab.joinville.udesc.br/mobilab/contact), or send a pull request to [this repository](https://github.com/MOBILAB-UDESC/PincOpen). Questions about the gripper itself go to the [original project](https://github.com/pollen-robotics/PincOpen).
