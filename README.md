<p align="center">
  <img src="public/icon.svg" width="96" height="96" alt="Localiento's burgundy compass gear over a folded campus map">
</p>

<h1 align="center">Localiento</h1>

<p align="center">An independent, student-built map of Bulacan State University's Sarmiento campus.
Find a building, room, bathroom, or campus place, select a floor, and explore the
campus from four views. Localiento opens directly onto the map.</p>

<p align="center">Room selections highlight their recorded floor. The map is schematic and does
not provide exact indoor positions or walking directions.</p>

## Preview locally

Use Bun 1.4.5 or a compatible newer version.

```sh
bun install --frozen-lockfile
bun run dev
```

Open http://127.0.0.1:4173/. After editing, run `bun run build` in another terminal
and refresh the browser. Set `PORT` to use a different local port.

The site uses HTML, CSS, JavaScript, and self-hosted fonts. It has no runtime
package dependencies, accounts, or database. Bun compiles the map and copies the
public site to `dist/`. The local server serves that directory only.

## Explore campus

- Search building names, room numbers, bathrooms, and other listed destinations.
- Select a building and floor to browse its published directory.
- Rotate between four views without losing the selected destination.
- Drag to pan, scroll or pinch to zoom, and reset the view when needed.
- Use the keyboard or a collapsible destination panel on a phone.

The burgundy compass gear and folded-map [icon](public/icon.svg) appears in the
header and browser tab. It uses the same rounded shape as the related Buklat
guide, with Localiento's own colors and symbol.

## Map source

[The editable Sarmiento scene](data/sarmiento.scene.json) is the source of truth.
Its initial arrangement comes from the embedded scene in the preserved
[original map HTML](reference/index2.html). Browser-saved arrangements are not
part of that export.

Map updates come from [Campus Map Builder](https://github.com/Larpees/campus-map-builder).
See [the map update workflow](docs/map-updates.md). The public site has no map or
directory editing controls and does not read the builder's saved browser data.

The update flow is:

```text
Builder export or reviewed source edit
  data/sarmiento.scene.json
  bun run build
  public/map.json and dist/
  local review
  signed feature-branch commit
```

Keep existing building and destination IDs when renaming places. Carry reviewed
source edits into the next builder export so an update preserves them. Search
runs against the downloaded directory in the browser; map updates appear after
a rebuild and page reload.

## Project structure

| Location | Purpose |
| --- | --- |
| [data/](data/) | Editable campus scene |
| [public/](public/) | Map interface, icon, fonts, notices, and generated map data |
| [scripts/](scripts/) | Compilation, build, local server, and Git setup |
| [tests/](tests/) | Data checks and browser tests |
| [vendor/](vendor/) | Pinned Campus Map Builder parser and compiler |
| [reference/](reference/) | Original supplied map HTML, excluded from the site |

## Checks and contributions

Read [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, signed commits, feature
branches, and browser checks. GitHub Actions runs these checks for pull requests
and changes to `main`.

```sh
bun run check
```

This runs data tests, rebuilds the site, and runs Chromium browser tests. See the
contributing guide for the one-time browser installation and signing setup.

## Related project

[Buklat](https://larpees.github.io/Buklat/) is a student-written guide for incoming
IT and Data Science students, with a Sarmiento campus focus.

## Site notices

Visitors can read the [terms of use](public/terms.html) and
[privacy notice](public/privacy.html) from the map footer or About this map.
The notice distinguishes local search behavior from GitHub Pages hosting logs.
For map corrections or privacy questions, email
[jeraldabihaypascual@gmail.com](mailto:jeraldabihaypascual@gmail.com).

## Publication status

The reviewed source is published in
[Larpees/Localiento](https://github.com/Larpees/Localiento). The repository requires
pull requests and signed commits for `main`. The
[Pages workflow](.github/workflows/pages.yml) checks pull requests and deploys
only `dist/` after changes reach `main`. In Settings, Pages, set the publishing
source to GitHub Actions. The site URL is
[larpees.github.io/Localiento](https://larpees.github.io/Localiento/).

## Attribution

The map compiler and parts of the renderer adapt Campus Map Builder by biiviid,
under its [MIT license](vendor/campus-map-builder/LICENSE). See
[third-party notices](THIRD_PARTY_NOTICES.md) for the toolkit and font sources.
The toolkit license does not automatically license user-authored campus data.

Localiento is unaffiliated with the university. Place names reflect the supplied
map and need confirmation on campus when accuracy matters.
