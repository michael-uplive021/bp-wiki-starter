# Privacy

BP-Wiki ADE runs locally inside the current Obsidian vault. It does not use network APIs, telemetry, accounts, or a background scheduler.

The Create ADE workspace command writes only under Personal ADE/ after a confirmation. If that folder already exists, it makes no changes. The Inspect current vault command reads local top-level names and a Markdown file count for a dialog; it does not inspect note bodies or write an inventory file.

The interactive example uses fictional data and creates no notes. Choosing sources lists Markdown paths. Creating a project writes one new note with the question, initial view, links to the chosen notes and any pasted text. It uses Personal ADE/02_Projects when available, otherwise your new-note location. Your vault's existing sync or backup settings apply.

Only Preview for AI reads the selected note bodies. It uses excerpts (up to 1,500 characters per source, beginning and end for long text). Check the preview for private details. Copy sends only the edited preview to your system clipboard, which may sync between devices. The plugin does not send this content to an AI service.

The optional workspace files are templates. A separate AI agent may read or change your vault only when you give that tool access and instructions. Review its proposed changes and sharing scope yourself.
