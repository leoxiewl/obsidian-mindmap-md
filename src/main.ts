import { Plugin, WorkspaceLeaf } from "obsidian";
import { MindmapView } from "./mindmap-view";
import { MindmapSettingTab } from "./settings";
import { VIEW_TYPE_MINDMAP } from "./constants";
import { MindmapSettings, DEFAULT_SETTINGS } from "./types";

export default class MindmapPlugin extends Plugin {
	settings: MindmapSettings;

	async onload() {
		await this.loadSettings();

		// Register the mindmap view
		this.registerView(
			VIEW_TYPE_MINDMAP,
			(leaf) => new MindmapView(leaf, this)
		);

		// Add ribbon icon
		this.addRibbonIcon("brain", "Open as Mindmap", () => {
			this.activateMindmapView();
		});

		// Add command to open mindmap view
		this.addCommand({
			id: "open-mindmap-view",
			name: "Open as Mindmap",
			callback: () => {
				this.activateMindmapView();
			},
		});

		// Add command to open current file as mindmap
		this.addCommand({
			id: "open-current-file-as-mindmap",
			name: "Open current file as Mindmap",
			checkCallback: (checking: boolean) => {
				const activeFile = this.app.workspace.getActiveFile();
				if (activeFile) {
					if (!checking) {
						this.openFileAsMindmap(activeFile);
					}
					return true;
				}
				return false;
			},
		});

		// Add file menu item
		this.registerEvent(
			this.app.workspace.on("file-menu", (menu, file) => {
				menu.addItem((item) => {
					item
						.setTitle("Open as Mindmap")
						.setIcon("brain")
						.onClick(() => {
							this.openFileAsMindmap(file);
						});
				});
			})
		);

		// Add settings tab
		this.addSettingTab(new MindmapSettingTab(this.app, this));
	}

	async activateMindmapView() {
		const { workspace } = this.app;

		let leaf: WorkspaceLeaf | null = null;
		const leaves = workspace.getLeavesOfType(VIEW_TYPE_MINDMAP);

		if (leaves.length > 0) {
			// A mindmap view already exists, use it
			leaf = leaves[0];
		} else {
			// Create a new leaf in the right sidebar
			leaf = workspace.getRightLeaf(false);
			if (leaf) {
				await leaf.setViewState({
					type: VIEW_TYPE_MINDMAP,
					active: true,
				});
			}
		}

		// Reveal the leaf
		if (leaf) {
			workspace.revealLeaf(leaf);
		}
	}

	async openFileAsMindmap(file: any) {
		const { workspace } = this.app;

		// Get or create mindmap view
		let leaf: WorkspaceLeaf | null = null;
		const leaves = workspace.getLeavesOfType(VIEW_TYPE_MINDMAP);

		if (leaves.length > 0) {
			leaf = leaves[0];
		} else {
			leaf = workspace.getRightLeaf(false);
			if (leaf) {
				await leaf.setViewState({
					type: VIEW_TYPE_MINDMAP,
					active: true,
				});
			}
		}

		// Load the file in the mindmap view
		if (leaf) {
			const view = leaf.view as MindmapView;
			if (view && view.loadFile) {
				await view.loadFile(file);
			}
			workspace.revealLeaf(leaf);
		}
	}

	onunload() {
		// Cleanup
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
