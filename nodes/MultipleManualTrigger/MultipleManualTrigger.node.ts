import {
	INodeType,
	INodeTypeDescription,
	ITriggerFunctions,
	ITriggerResponse,
	NodeConnectionTypes,
} from 'n8n-workflow';

export class MultipleManualTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Multiple Manual Trigger',
		name: 'multipleManualTrigger',
		icon: 'file:../../icons/multiple-manual-trigger.svg',
		group: ['trigger'],
		version: 1,
		description: 'A manual trigger that can be placed multiple times in a workflow',
		eventTriggerDescription: '',
		defaults: {
			name: 'Multiple Manual Trigger',
		},
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		properties: [
			{
				displayName: 'Data Mode',
				name: 'dataMode',
				type: 'options',
				options: [
					{
						name: 'Empty (No Data)',
						value: 'empty',
						description: 'Emits an empty object',
					},
					{
						name: 'JSON',
						value: 'json',
						description: 'Emits a custom JSON payload',
					},
					{
						name: 'Key-Value Pairs',
						value: 'keyValue',
						description: 'Emits a list of custom key-value pairs',
					},
				],
				default: 'empty',
				description: 'Choose how to define the data emitted when this trigger runs',
			},
			{
				displayName: 'JSON Output',
				name: 'outputData',
				type: 'json',
				displayOptions: {
					show: {
						dataMode: ['json'],
					},
				},
				default: '{\n  "message": "Hello World"\n}',
				required: true,
				description: 'The JSON data to output when the trigger is activated',
			},
			{
				displayName: 'Custom Fields',
				name: 'customFields',
				type: 'fixedCollection',
				typeOptions: {
					multipleValues: true,
				},
				displayOptions: {
					show: {
						dataMode: ['keyValue'],
					},
				},
				placeholder: 'Add Custom Field',
				default: {},
				description: 'Define custom fields as key-value pairs',
				options: [
					{
						name: 'values',
						displayName: 'Values',
						values: [
							{
								displayName: 'Key',
								name: 'key',
								type: 'string',
								default: '',
								description: 'Name of the field',
								required: true,
							},
							{
								displayName: 'Value',
								name: 'value',
								type: 'string',
								default: '',
								description: 'Value of the field',
								required: true,
							},
						],
					},
				],
			},
		],
	};

	async trigger(this: ITriggerFunctions): Promise<ITriggerResponse> {
		const manualTriggerFunction = async () => {
			const dataMode = this.getNodeParameter('dataMode', 'empty') as 'empty' | 'json' | 'keyValue';
			let responseData: any = {};

			if (dataMode === 'json') {
				const jsonString = this.getNodeParameter('outputData', '{}') as string;
				try {
					responseData = JSON.parse(jsonString);
				} catch (error) {
					throw new Error(`Invalid JSON syntax in JSON Output: ${error.message}`);
				}
			} else if (dataMode === 'keyValue') {
				const customFields = this.getNodeParameter('customFields.values', []) as Array<{
					key: string;
					value: string;
				}>;
				for (const item of customFields) {
					if (item.key) {
						responseData[item.key] = item.value;
					}
				}
			}

			this.emit([this.helpers.returnJsonArray(responseData)]);
		};

		return {
			manualTriggerFunction,
			closeFunction: async () => {},
		};
	}
}
