# Third-party files

This folder holds a third-party file that `Interface_G1` is built from. The notices for the whole repository
are in [THIRD_PARTY_NOTICES.md](../../../THIRD_PARTY_NOTICES.md).

## `unitree-g1-openarm-adapter.stl`

- Source: [lerobot/unitree-g1-hardware-modifications](https://huggingface.co/datasets/lerobot/unitree-g1-hardware-modifications),
  `STLs/unitree-g1-openarm-adapter.stl`, revision `a253ba15672f55161b688fc824393ec0b946dbf0`
  (the millimetre-scale revision; import as mm at 100%).
- License: [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0), as declared on the dataset card.
  The dataset is published under the `lerobot` organization on Hugging Face. The full license text is in
  [`LICENSES/Apache-2.0.txt`](../../../LICENSES/Apache-2.0.txt).
- Unmodified copy. `../build_interface_g1.py` uses only its G1 plug (everything below y = 16.5 mm)
  and replaces the OpenArm plate with the Pinc'Open one.
- The dataset card reports that 4,379 vertices of this adapter coincide with Wuji Technology's
  [G1 docking adapter](https://github.com/wuji-technology/wuji-description/tree/main/hand/attachment/unitree-g1-attachment)
  within 0.00001 mm, and that the two adapters have different mounting geometry. The card does not say that
  the adapter derives from Wuji's file. Wuji's repository is under the MIT License. As a precaution, its
  license text is kept in [`LICENSES/MIT-Wuji-Technology.txt`](../../../LICENSES/MIT-Wuji-Technology.txt).

## `cad/stl/Interface_G1.stl` (derived file)

[`cad/stl/Interface_G1.stl`](../../stl/Interface_G1.stl) is built by
[`cad/g1/build_interface_g1.py`](../build_interface_g1.py) from the file above. It is a modified version of
that file. Changes made by MobiLab in 2026:

- The OpenArm mounting plate (everything above y = 16.5 mm) was removed.
- A new plate with the Pinc'Open screw pattern was added in its place.

The plug (everything below y = 16.5 mm) keeps its shape and stays under the Apache License 2.0. The plate,
also stored as [`cad/step/Interface_G1_Plate.step`](../../step/Interface_G1_Plate.step), is MobiLab's work
and is released under CC BY-SA 4.0, like the rest of MobiLab's additions.
