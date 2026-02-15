import { App, PluginSettingTab, Setting } from "obsidian";
import MindmapPlugin from "./main";

export class MindmapSettingTab extends PluginSettingTab {
	plugin: MindmapPlugin;

	constructor(app: App, plugin: MindmapPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl("h2", { text: "Mindmap Settings" });

		new Setting(containerEl)
			.setName("Default file location")
			.setDesc("Where to create new files when clicking on non-existent links")
			.addDropdown((dropdown) =>
				dropdown
					.addOption("same", "Same directory as mindmap file")
					.addOption("root", "Vault root")
					.setValue(this.plugin.settings.defaultFileLocation)
					.onChange(async (value) => {
						this.plugin.settings.defaultFileLocation = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("File template")
			.setDesc("Template content for newly created files")
			.addTextArea((text) =>
				text
					.setPlaceholder("Enter template content...")
					.setValue(this.plugin.settings.fileTemplate)
					.onChange(async (value) => {
						this.plugin.settings.fileTemplate = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Show toolbar")
			.setDesc("Display the mindmap toolbar with zoom controls")
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.showToolbar)
					.onChange(async (value) => {
						this.plugin.settings.showToolbar = value;
						await this.plugin.saveSettings();
					})
			);
	}
}
