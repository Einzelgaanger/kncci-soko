# National floor generator

Builds compact indexes under `public/floor/v1/` while keeping the hand-authored walkthrough in `docs/soko-seed.json`.

## Run

```bash
npm run floor:build
# or
node scripts/floor/build.mjs --scale 0.05 --seed 20261204
```

- `--scale 0.05` ≈ 5,000 members (fast demo).
- `--scale 1` ≈ 100,000 members, 2,500 buyers, 4,500 investors, 400 partners.

Story guards G1–G6 fail the build if Amina / Elena / Kitui / DIS-1 / Uhuru stands are missing.

## Outputs

| File | Purpose |
| --- | --- |
| `meta.json` | seed, scale, counts |
| `aggregates.json` | county/sector supply, intro pipeline |
| `members.index.json` | compact directory rows |
| `counterparties.index.json` | compact party rows |
| `story.json` | preserved narrative cast |

Live desks still hydrate from `docs/soko-seed.json` through `SeedRepo`. Wire `StaticRepo` to these indexes when you want the presentation to browse the national floor.
