# Film frames: Gemini prompts

The scroll film uses four frames of one room from one camera. The current ones are generic and only
placeholders for a furniture-assembly story. To replace them, generate the day frame first, then make
the other three by **editing that image** in Gemini (new generations change the room every time).
16:9 for the wide frames, 9:16 for the phone frames; no people, no text, no logos.

| # | File | Content |
|---|---|---|
| 1 | `1-plan` | Pencil / blueprint sketch of the room with dimension lines |
| 2 | `2-doku` | Empty finished room, flat-pack boxes and unpacked panels on the floor, tools nearby |
| 3 | `3-gunduz` | Same room furnished: sofa, TV unit, wardrobe, daylight |
| 4 | `4-aksam` | Same room in the evening, lamps on, tidy |

Day frame prompt:

> Photorealistic interior photograph of a bright, tidy living room in an apartment, eye-level camera at 1.4 m, 24 mm lens, 16:9, looking diagonally into the corner. A white TV unit with open shelves on the back wall, a light grey fabric sofa and a round coffee table in front, a built-in wardrobe along the left wall, light oak floor, soft daylight from a window. No people, no text, no logos.

Edits: (2) "Remove all furniture; leave the room empty and add flat-pack boxes, unpacked panels and a cordless drill on the floor." (1) "Turn this into a pencil architectural sketch of the same room with dimension lines." (4) "Same room in the evening, warm lamps on, window dark."

Then write the originals to `gemini/` and run `python3 tools/keyframes.py`. Its `PHONE` table aligns the
9:16 frames on a reference landmark; re-measure it for new pictures.
