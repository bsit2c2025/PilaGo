:* ============================================================
 * W O R M O S
 * WAYBAR THEME
 * Monochrome Cyber / Terminal
 * ============================================================ */

* {
    border: none;
    font-family: "JetBrains Mono", "Fira Code", monospace;
    font-size: 13px;
    color: #d8d8d8;
}

/* ------------------------------------------------------------
 * WAYBAR
 * ------------------------------------------------------------ */

window#waybar {
    background: transparent;
}

/* ------------------------------------------------------------
 * MODULE GROUPS
 * ------------------------------------------------------------ */

.modules-left,
.modules-center,
.modules-right {
    background: rgba(8, 8, 8, 0.94);

    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;

    margin-top: 4px;
}

.modules-left {
    margin-left: 6px;
    padding: 2px 5px;
}

.modules-center {
    padding: 2px 8px;
}

.modules-right {
    margin-right: 6px;
    padding: 2px 5px;
}
