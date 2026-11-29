# Corridor: design (source document)

**Theme:** light by default, dark via `prefers-color-scheme`. It's a compliance console that auditors read for long stretches, so it uses neutral greys, generous whitespace and dense tables.

**One accent:** institutional blue `#1d5bd8` (dark: `#6ea8ff`). It's used once per screen for the main action, **Re-verify against HSK Chain**, and for links. Status colours (green settled, red blocked, amber held/simulated) are semantic, not decorative. Amber always means "simulated or pending", so a judge can tell at a glance what's real.

**Two fonts:** the system UI sans for prose and tables, and the system monospace for hashes, addresses and capability strings. Hashes are the product's proof, so they get their own face.

**Why:** Corridor sells trust to regulated businesses. The design copies the look of a bank's case-management tool, not a crypto dashboard: restrained colour, every claim next to its evidence, and labels that never let a simulated part pass for a real one.

**Components:** case list with status chips · agent timeline · payout auction table · HSP verification table · findings cards by severity · analyst narrative block · evidence pack with one-click on-chain re-verification · real-vs-simulated table on every page.
