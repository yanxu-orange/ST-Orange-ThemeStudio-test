# Theme-owned skins (candidate interface)

## Quick panel

The theme declares a dedicated CSS layer in its existing companion-plugin section. The plugin still supplies its controls, settings and layout runtime; the theme supplies the CSS rules.

```css
:root {
  --huijing-theme-format: 2;
  --huijing-theme-quick-skin: custom;
}
@layer huijing-quick-skin {
  .quick-theme[data-quick-skin="custom"] {
    --ink: #51331d;
    background: #ffd3b3;
    color: var(--ink);
  }
}
```

The layer is copied into the quick panel's shadow root on theme selection. The existing “follow theme / original” preference controls the layer. Clear the layer when switching themes. New themes use `custom`. The retired private-test names `jinghai` and `snowrabbit` are accepted only with a valid author layer; otherwise the default quick panel is used.

## Music player

The existing website/workbench portable skin format `huijing-component-skin` v1 is already serialized with `audioSkin: "custom"` and `componentSkin` inside the theme's `--huijing-theme-music` declaration. The plugin renders the supplied artwork and binds the existing playback controls. No local skin-library record or custom name registration is required. Keep playlist and personal source selection unchanged.

### V259 website component
The v259 public action fields are music-prev, music-toggle, music-next, music-order and music-lyrics. An author-supplied musicText text layer shows the current track, or the current lyric when enabled. Custom component art and action order are preserved when the reader changes their music source. The complete v259 export was used for a local readback and simulated transport test.

### Hand-authored CSS player
For CSS themes which need a responsive transport layout with a real seek bar and timing display, an optional author layer can override a reusable structure (use either compact or illustrated). This is independent of the website's v1 component snapshot: the website component export remains unchanged.

\`\`\`css
:root {
  --huijing-theme-format: 2;
  --huijing-theme-music-layout: compact;
}
@layer huijing-music-skin {
  .theme-inline { background: #283d58; color: white; }
}
@layer huijing-music-dock {
  [data-huijing-music-layout="compact"] [data-huijing-music-strip] {
    background: #283d58 !important;
    color: white !important;
  }
}
\`\`\`

The layout is optional and only active with a nonempty music-skin layer and a recognized normal music declaration. A new theme may specify audioSkin plain; it does not register its theme name in the plugin. The retired private-test player name jinghai reads as plain; the authored layer supplies its design. The CSS rules are copied into the music deck's shadow root; the dock layer is normal scoped theme CSS. The illustrated layout supports --huijing-theme-music-art as HTTPS or bounded PNG/WebP/JPEG data URL. Legacy and authored CSS decks expose the same controls, and the author can target .theme-inline or .theme-illustrated[data-deck-variant="direct" or "playlist"]. Use the exact attribute values in separate selectors.

Migrated Jinghai and Snow Rabbit candidate themes keep the existing artwork, colors, compact strip, geometry and collapse placement. Authored decks were tested without the legacy skin name, with 320/390 px composer widths in link-list and playlist modes. Private-test duplicated quick skins and the Jinghai music deck CSS have been retired. The shared workshop snowrabbit preset remains available because v259 exports may reference it. New player artwork is stored by the theme, not added to the plugin.
