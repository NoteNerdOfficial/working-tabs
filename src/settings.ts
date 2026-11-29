import { App, PluginSettingTab, Setting, type SettingDefinitionItem } from 'obsidian';
import type TabSpacesPlugin from './main';
import type { TitleOverflow } from './types';

const TITLE_OVERFLOW_OPTIONS: Record<TitleOverflow, string> = {
	truncate: 'Truncate with ellipsis',
	wrap: 'Wrap to multiple lines',
};

export class TabSpacesSettingTab extends PluginSettingTab {
	plugin: TabSpacesPlugin;

	constructor(app: App, plugin: TabSpacesPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	/** Declarative settings (1.13.0+): gets these into Obsidian's settings search. */
	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'Confirm before completing a group',
				desc: "Ask before marking a group done and moving it to completed. Turn off once you're comfortable -- completed groups can still be restored.",
				control: { type: 'toggle', key: 'confirmBeforeComplete' },
			},
			{
				name: 'Long titles',
				desc: 'How to handle tab and group titles (and their descriptions) too long to fit on one line.',
				control: {
					type: 'dropdown',
					key: 'titleOverflow',
					options: TITLE_OVERFLOW_OPTIONS,
				},
			},
			{
				name: 'Colour code groups and sections',
				desc: 'Give every group and section a colour, shown as a stripe down its pane and a matching bar in the sidebar. Groups follow their section unless you set one yourself. Turning this off hides every stripe without forgetting the colours you picked.',
				control: { type: 'toggle', key: 'colorCoding' },
			},
			{
				name: 'Hide tab bar',
				desc: "Hide Obsidian's native tab-header row across every pane, for a cleaner view. Since that row is also where the native \"+\" button lives, use each group's \"new tab\" menu item to open a blank tab instead.",
				control: { type: 'toggle', key: 'hideTabHeaders' },
			},
			{
				type: 'group',
				heading: 'Support',
				items: [{ name: 'Buy me a coffee', desc: 'Working Tabs is free and built by one person. If it saves you time, a coffee helps keep it going.', render: renderCoffee }],
			},
		];
	}

	getControlValue(key: string): unknown {
		return this.plugin.store.settings[key as keyof typeof this.plugin.store.settings];
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		await this.plugin.store.updateSettings({ [key]: value });
	}

	/** Fallback for Obsidian versions older than 1.13.0. Not called at all once getSettingDefinitions() above is available. */
	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName('Confirm before completing a group')
			.setDesc(
				"Ask before marking a group done and moving it to completed. Turn off once you're comfortable -- completed groups can still be restored."
			)
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.store.settings.confirmBeforeComplete).onChange(async (value) => {
					await this.plugin.store.updateSettings({ confirmBeforeComplete: value });
				})
			);

		new Setting(containerEl)
			.setName('Long titles')
			.setDesc('How to handle tab and group titles (and their descriptions) too long to fit on one line.')
			.addDropdown((dropdown) => {
				for (const [key, label] of Object.entries(TITLE_OVERFLOW_OPTIONS)) dropdown.addOption(key, label);
				dropdown.setValue(this.plugin.store.settings.titleOverflow).onChange(async (value) => {
					await this.plugin.store.updateSettings({ titleOverflow: value as TitleOverflow });
				});
			});

		new Setting(containerEl)
			.setName('Colour code groups and sections')
			.setDesc(
				'Give every group and section a colour, shown as a stripe down its pane and a matching bar in the sidebar. Groups follow their section unless you set one yourself. Turning this off hides every stripe without forgetting the colours you picked.'
			)
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.store.settings.colorCoding).onChange(async (value) => {
					await this.plugin.store.updateSettings({ colorCoding: value });
				})
			);

		new Setting(containerEl)
			.setName('Hide tab bar')
			.setDesc(
				'Hide Obsidian\'s native tab-header row across every pane, for a cleaner view. Since that row is also where the native "+" button lives, use each group\'s "new tab" menu item to open a blank tab instead.'
			)
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.store.settings.hideTabHeaders).onChange(async (value) => {
					await this.plugin.store.updateSettings({ hideTabHeaders: value });
				})
			);

		new Setting(containerEl).setName('Support').setHeading();
		renderCoffee(new Setting(containerEl));
	}
}

/** Support row: shared by display() and getSettingDefinitions(). */
function renderCoffee(setting: Setting): void {
	setting
		.setName('Buy me a coffee')
		.setDesc('Working Tabs is free and built by one person. If it saves you time, a coffee helps keep it going.')
		.addButton((btn) =>
			btn.setButtonText('Buy me a coffee').onClick(() => {
				window.open('https://buymeacoffee.com/notenerd', '_blank');
			})
		);
}
