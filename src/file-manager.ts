import { App, TFile, Modal, Notice } from "obsidian";
import MindmapPlugin from "./main";

export class FileManager {
	constructor(private app: App, private plugin: MindmapPlugin) {}

	async handleNodeClick(nodeContent: string, sourceFile: TFile): Promise<void> {
		// Extract [[wikilink]] from node content
		const linkMatch = nodeContent.match(/\[\[([^\]]+)\]\]/);
		if (!linkMatch) {
			return;
		}

		const linkText = linkMatch[1];
		// Handle alias syntax [[file|alias]]
		const [filePath] = linkText.split("|");

		// Check if file exists
		const file = this.app.metadataCache.getFirstLinkpathDest(
			filePath,
			sourceFile.path
		);

		if (file) {
			// Open existing file
			await this.app.workspace.openLinkText(filePath, sourceFile.path, false);
		} else {
			// Prompt to create new file
			await this.createFileWithPrompt(filePath, sourceFile);
		}
	}

	async createFileWithPrompt(filePath: string, sourceFile: TFile): Promise<void> {
		const modal = new CreateFileModal(
			this.app,
			filePath,
			async (confirmedPath: string) => {
				await this.createFile(confirmedPath, sourceFile);
			}
		);
		modal.open();
	}

	async createFile(filePath: string, sourceFile: TFile): Promise<void> {
		try {
			// Determine file location based on settings
			let fullPath = filePath;
			if (!filePath.endsWith(".md")) {
				fullPath = filePath + ".md";
			}

			// If relative path, resolve based on settings
			if (!filePath.startsWith("/")) {
				if (this.plugin.settings.defaultFileLocation === "same") {
					// Create in same directory as source file
					const sourceDir = sourceFile.parent?.path || "";
					fullPath = sourceDir ? `${sourceDir}/${fullPath}` : fullPath;
				} else if (this.plugin.settings.defaultFileLocation === "root") {
					// Create in vault root
					fullPath = fullPath;
				}
			}

			// Create the file with template content
			const content = this.plugin.settings.fileTemplate || "";
			const newFile = await this.app.vault.create(fullPath, content);

			// Open the newly created file
			await this.app.workspace.getLeaf(false).openFile(newFile);

			new Notice(`Created file: ${newFile.path}`);
		} catch (error) {
			new Notice(`Failed to create file: ${error.message}`);
			console.error("Error creating file:", error);
		}
	}
}

class CreateFileModal extends Modal {
	filePath: string;
	onConfirm: (filePath: string) => void;

	constructor(app: App, filePath: string, onConfirm: (filePath: string) => void) {
		super(app);
		this.filePath = filePath;
		this.onConfirm = onConfirm;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();

		contentEl.createEl("h2", { text: "Create new file" });

		contentEl.createEl("p", {
			text: `The file "${this.filePath}" does not exist. Would you like to create it?`,
		});

		const inputContainer = contentEl.createDiv();
		const input = inputContainer.createEl("input", {
			type: "text",
			value: this.filePath,
		});
		input.style.width = "100%";
		input.style.marginBottom = "1em";

		const buttonContainer = contentEl.createDiv();
		buttonContainer.style.display = "flex";
		buttonContainer.style.justifyContent = "flex-end";
		buttonContainer.style.gap = "0.5em";

		const cancelButton = buttonContainer.createEl("button", { text: "Cancel" });
		cancelButton.addEventListener("click", () => {
			this.close();
		});

		const createButton = buttonContainer.createEl("button", {
			text: "Create",
			cls: "mod-cta",
		});
		createButton.addEventListener("click", () => {
			this.onConfirm(input.value);
			this.close();
		});

		input.focus();
		input.select();
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}
