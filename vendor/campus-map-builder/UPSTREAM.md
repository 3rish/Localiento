# Campus Map Builder

Source: https://github.com/Larpees/campus-map-builder

Pinned commit: `1fe7fa796362ce9d2acc95a89e1a8a6cb76751bd`.

The builder and compiler are build-time dependencies, preserved under their
original MIT license. They are excluded from the deployed site. Localiento's SVG
renderer and pointer interactions adapt the reference viewer from this commit.

Local modifications:

- The compiler accepts an optional third CLI argument for the output path.
- Platforms accept an optional flat canopy with `roof: "flat"`, `postHeight`,
  and `postSize`. The parser validates it, export preserves it, the builder
  inspector exposes its controls, and geometry and height calculations include
  the four posts and roof. Legacy platforms default to no roof.

The canopy fields extend this pinned toolkit locally. Upstream exports may not
retain them; preserve the reviewed fields on Platform 1 when importing a newer
campus export until the upstream builder supports the same extension.

Map data belongs to its authors and is not automatically licensed by the toolkit.
