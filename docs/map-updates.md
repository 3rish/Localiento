# Updating the campus map

Use the teammate's [Campus Map Builder](https://github.com/Larpees/campus-map-builder)
to author the campus. Follow its
[integration guide](https://github.com/Larpees/campus-map-builder/blob/main/docs/integration.md).

1. Create a local feature branch for the map update.
2. Export the latest version-2 scene JSON from the builder. Keep an original copy
   of the export. Do not guess geometry or omit arrays to repair an invalid file.
3. Replace [the canonical scene](../data/sarmiento.scene.json) with that export.
4. Run `bun run map:compile`. The pinned builder parser validates the scene and
   generates [viewer data](../public/map.json). A failed compilation preserves the
   previous generated file. Resolve reported errors in the source export.
5. Run `bun run check`, then review the map locally with `bun run dev`. Confirm
   names, floors, bathrooms, destinations, and all four views.
6. Commit the source and generated data together with a signed commit.

The build compiles the scene automatically. Generated viewer data uses version 1;
editable scenes use version 2. These version numbers are independent. Never edit
the generated geometry to update the campus.

Keep stable building and destination IDs when editing existing places. Compiled
owner indexes are array positions and can change after an export. A room belongs
to a building floor; its directory entry is not an exact indoor coordinate.

Platform 1 currently has a local flat-canopy extension: `roof: "flat"`,
`postHeight: 14`, and `postSize: 2`. Keep these reviewed fields when replacing
the scene with an upstream export. The bundled parser and builder understand
them, but the teammate's upstream version may omit them. The platform retains
its ID, raised deck, and stairs.

## Updating the toolkit

[The vendored toolkit](../vendor/campus-map-builder/UPSTREAM.md) records the pinned
upstream commit and the compiler's single local modification. Review upstream
changes before replacing it, preserve its MIT notice, and retain the optional
output-path argument. Run the toolkit smoke tests and Localiento's checks after
an update. Keep the compiler and builder out of deployed assets.

## Static hosting

The complete deployable output is `dist/`. Its relative asset URLs work at a
domain root or beneath a path such as `/Localiento/`. Serve the directory over
HTTP. Opening the unbundled site directly from disk can block its map request.

The source repository is [Larpees/Localiento](https://github.com/Larpees/Localiento).
The [Pages workflow](../.github/workflows/pages.yml) runs checks on pull requests.
After reviewed changes reach `main`, it rebuilds and deploys only `dist/` to
GitHub Pages. Pull requests do not deploy a site.

In the repository's Settings, Pages, choose GitHub Actions as the source. Do not
use the generic Jekyll workflow or upload the repository root. The custom build
needs Bun to compile the campus scene and assemble the public files.

The workflow also supports Run workflow from the Actions tab once it is on
`main`. This can retry a deployment without creating a new commit. A queued job
has not started running; inspect its job status before assuming a build failure.
