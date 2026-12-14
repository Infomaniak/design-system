# Icons/Icon Contribution

> A guide for designers on how to create icons. Each icon is delivered in two versions, one for developers and one for...

A guide for designers on how to create icons.
Each icon is delivered in two versions, one for developers and one for designers.

- **Developer icon**: keeps its strokes. Developers can then use an equation to adjust the stroke width to the icon size, so every size gets the right thickness.
- **Designer icon**: flattened, so the strokes become filled shapes. Since Figma can't scale stroke width with icon size, the designer icon comes in a fixed set of sizes, each with its own correct stroke.

The [ESDS icons plugin](../designers-guide/figma-plugins.md#esds-icons) generates both versions, outline and filled, with their names, layers and descriptions. Your role is to check what it proposes and verify the result.

**[Contribution Figma file](https://www.figma.com/design/GiBEx5gisOnNe3cikN0z1U/ESDS-Team---System-icons---Contribution?node-id=2-8276&p=f&t=T3CL24pct9LcIv0K-0)**

---

### 1. Open the Lucide Icons plugin

<img
  src={SystemIconsStep1}
  alt="Open the Lucide Icons plugin"
  width="500px"
/>

### 2. Click an icon to insert it

<img
  src={SystemIconsStep2}
  alt="Click an icon to insert it"
  width="500px"
/>

### 3. Generate the icons with the ESDS icons plugin

- Keep the inserted frame as is: no need to convert it into a component or change its stroke.
- Select it (several icons at once is fine), run the [ESDS icons plugin](../designers-guide/figma-plugins.md#esds-icons) and click **Analyser la sélection**.

<img
  src={SystemIconsStep3a}
  alt="Run the ESDS icons plugin from the Development plugins"
  width="700px"
/>

<img
  src={SystemIconsStep3b}
  alt="ESDS icons plugin: analyse the selection, check name and tags, choose the versions, then generate the icons"
/>

- Check the proposed **name** (step 6) and **tags** (step 7).
- Generate **Version designer** and **Version dev** with the **Outline** variant at least. The **Filled** variant is optional.
- Click **Générer les icônes**. The generated components are placed next to your frame, which stays untouched. Then check them as described in steps 4 to 7.

### 4. Dev icon

#### 4.1 Check the strokes

- The plugin keeps the strokes and sets them to 1.75px. Check that the `glyph` isn't flattened or outlined, because developers need the original strokes.

<img
  src={SystemIconsStep4_1}
  alt="Stroke width set to 1.75"
  width="500px"
/>

#### 4.2 Check the filled version

- For developers, the filled and stroke versions of an icon are separate components, because they're built and handled differently.
- When a filled icon has inner details, like the `i` in `circle-info-filled`, the plugin keeps those details as **strokes** (`glyph`) and cuts them out of the filled shape (`shape`) with **Subtract**. Because the cut-out is still a stroke, the equation keeps controlling its thickness, and the "i" adapts to every size the same way an outline icon does.
- Details outside the shape, like the bells of an alarm clock, stay strokes on top: the plugin merges them with **Union**. Every stroke layer is named `glyph`.

<img
  src={SystemIconsStep4_2}
  alt="Dev components: house with a single glyph layer, and alarm-clock-filled with a Union of a glyph and a Subtract of a glyph from the shape"
  width="700px"
/>

### 5. Designer icon

#### 5.1 Check all sizes

- The plugin generates every size, outline row first, filled row below. Check that each size looks right: strokes neither too thick nor too thin, nothing cut or shifted.

#### 5.2 Variants

- **size**: make sure all sizes are included (`16, 20, 24, 32, 40`).
- **filled**: The designer version must always include a `filled` variant property, set to `false` even when the icon has no filled version. This avoids problems when swapping icons in Figma.

<img
  src={SystemIconsStep5_2}
  alt="Designer component esds/icon/house with size and filled variant properties"
  width="700px"
/>

> ⚠️ The filled versions can be generated automatically. Redraw them by hand when two closed shapes overlap (they merge into one solid block), and don't keep a filled version for icons made only of open lines (it looks the same as the outline).

### 6. Name the dev and designer components

The plugin pre-fills the name with `esds/icon/` and a suggestion that follows the naming convention below. Check it before generating.

#### 6.1 Name structure example:

Icon: `esds/icon/house`

- **esds**: Design System acronym
- **icon**: asset type
- **house**: `icon name`

Filled icon (_dev only_): `esds/icon/house-filled`

- **esds**: Design System acronym
- **icon**: asset type
- **house-filled**: `icon name`

#### 6.2 Naming convention

Name an icon after what it shows, not what it's used for, following the
[internal icon naming convention](https://infomaniak.pages.infomaniak.com/handbook/activites/frontend/convention-nommage-icones/). The key rules:

- **Order**: `object-aspect-direction-element…`, for example `file-dashed`, `arrow-bend-up-right`, `calendar-heart`. The plugin applies this order and the convention vocabulary (`off` → `slash`, `x` → `cross`), but it keeps the source's words: rename when they describe a use, and replace Lucide's numbers (`trash-2`) with an aspect.
- **Describe, don't prescribe**: the name says what the icon shows (`envelope`), not what it means in a given context (`mail`).
- **Modifiers come as a suffix**: a detail completing the object goes after it. An envelope with a small checkmark is `envelope-check`, not `check-envelope`.
- **Multiple objects follow their order of importance**: the most prominent element comes first, smaller details or badges after.
- **Search works through tags**: the uses ("mail", "email", "message"…) go in the description tags (see step 7). People can still find the icon by searching "mail" without it being its name.

### 7. Final checks on both dev and designer components

- The plugin removes the `Fill` setting and names the layers. Check the layers.

<img
  src={SystemIconsStep7}
  alt="The Fill setting is removed from the component"
  width="700px"
/>

- The plugin proposes 10–12 tags before generating, in a single field for all versions, and writes them in the component descriptions (`@filled` is added in front for filled versions). The words of the name are never added as tags: tags give context. Check them, and remove the less relevant ones.
- **Renaming only:** if you need to rename a component, then add the old name as an alias at the start of the list, with an exclamation mark in front: `!old-icon-name`. Then update and save the version as described in step 9.

### 8. Send for approval

Use the [template layout](https://www.figma.com/design/GiBEx5gisOnNe3cikN0z1U/ESDS-Team---System-icons---Contribution?node-id=2020-225&t=T3CL24pct9LcIv0K-11), drop it into the `approval` section, then share it with the DS team.

<img
  src={SystemIconsStep8}
  alt="Template layout dropped into the approval section"
  width="700px"
/>

### 9. Release to production (DS team only)

> 👑 **Golden rule:** any change, even a typo fix or a tiny adjustment, needs a new version. Never overwrite an existing version.

#### 9.1 Dev version

- Move the dev component to the [dev icons file](https://www.figma.com/design/VfpVYoNSwpoUfPTvWU3HdU/ESDS-Team---System-icons---Source-of-truth?node-id=172-67&t=RkfxFdne4hLjGxOy-11).
- Add it to the list using the same structure as the existing icons: duplicate an existing frame, paste the component into it, and rename the frame title to the icon name.
  - Titles are set in **Roboto on purpose**. A script runs on this file automatically, and the file is set up so it can't use custom fonts. Don't change the font.
- Update the version number at the top of the section by bumping the last digit (for example, `0.0.1` → `0.0.2`).
  - For now, only the last digit changes. A bigger bump (for example, `0.1.0`) has to be decided by the DS team and will be stated during the approval step (step 8).
- Save the version in Figma: open **Show version history**, add a version manually, and name it with the version number. Leave the description empty.

#### 9.2 Designer version

- Move the designer component to the [designer icons file](https://www.figma.com/design/nbEPxwoIzXfZVquwR4NfYg/Edelweiss---Iconography?node-id=154-62&t=8BIXs4lj0dcXXU54-11).
- Update the section name with the **same version number** as the dev file. The two files must always stay in sync, in both content and version number.
- Publish the library.

### 10. Share what's new (DS team only)

Share the new icons in the internal channels, specifying which version is used in the dev build, and include a preview of the new icons for the designers.
