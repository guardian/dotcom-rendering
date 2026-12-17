import type { EcsProps } from '@guardian/cdk/lib/experimental/patterns/gu-load-balanced-app';
import { App, Duration, Size } from 'aws-cdk-lib';
import type { InstanceRequirementsConfig } from 'aws-cdk-lib/aws-ec2';
import type { RenderingCDKStackProps } from '../lib/renderingStack';
import { RenderingCDKStack } from '../lib/renderingStack';

function getImageIdentifier(): string {
	const imageIdentifier: string | undefined = process.env.IMAGE_DIGEST;
	if (!imageIdentifier) {
		throw new Error('Image identifier must be provided');
	}
	return imageIdentifier;
}

/** Standard sizes for DCR single task applications - these can be improved later. */
const singleTaskInstanceMemory = 2048;
const singleTaskPercentageMemoryAllocation = 62.5;
const singleTaskC8gMedium: InstanceRequirementsConfig = {
	memoryMin: Size.mebibytes(singleTaskInstanceMemory),
	vCpuCountMin: 1,
	allowedInstanceTypes: ['c8g.medium'],
};
const singleTaskCapacityProviders: EcsProps['managedInstancesCapacityProviders'] =
	{
		activeProvider: {
			// Intentionally empty to avoid replacing the existing capacity providers.
			// Set a version name (e.g. 'v1') when the capacity provider next needs to change.
			// See the @guardian/cdk 67.3.4 changelog for details.
			versionName: '',
			instanceRequirements: singleTaskC8gMedium,
		},
	};
const singleTaskMemoryAllocation = Math.round(
	(singleTaskInstanceMemory * singleTaskPercentageMemoryAllocation) / 100,
);

const cdkApp = new App();

/** Article */
export const ArticleRenderingPropsCODE: RenderingCDKStackProps = {
	guApp: 'article-rendering',
	stage: 'CODE',
	domainName: 'article-rendering.code.dev-guardianapis.com',
	ecsProps: {
		imageIdentifier: getImageIdentifier(),
		cpu: 1024,
		memoryLimitMiB: singleTaskMemoryAllocation,
		scaling: {
			minimumTasks: 1,
			maximumTasks: 3,
			cpuScaling: {
				targetValue: 20,
				scaleInCooldown: Duration.seconds(60),
				scaleOutCooldown: Duration.seconds(60),
			},
		},
		managedInstancesCapacityProviders: singleTaskCapacityProviders,
	},
};
new RenderingCDKStack(
	cdkApp,
	'ArticleRendering-CODE',
	ArticleRenderingPropsCODE,
);

export const ArticleRenderingPropsPROD: RenderingCDKStackProps = {
	guApp: 'article-rendering',
	stage: 'PROD',
	domainName: 'article-rendering.guardianapis.com',
	ecsProps: {
		imageIdentifier: getImageIdentifier(),
		cpu: 1024,
		memoryLimitMiB: singleTaskMemoryAllocation,
		scaling: {
			minimumTasks: 42,
			maximumTasks: 240,
			cpuScaling: {
				targetValue: 20,
				// TODO: Tune cooldown values.
				// https://docs.aws.amazon.com/autoscaling/application/userguide/target-tracking-scaling-policy-overview.html#target-tracking-cooldown
				scaleInCooldown: Duration.seconds(60),
				scaleOutCooldown: Duration.seconds(60),
			},
		},
		managedInstancesCapacityProviders: singleTaskCapacityProviders,
	},
};
new RenderingCDKStack(
	cdkApp,
	'ArticleRendering-PROD',
	ArticleRenderingPropsPROD,
);

/** Facia aka Fronts */
export const FaciaRenderingPropsCODE: RenderingCDKStackProps = {
	guApp: 'facia-rendering',
	stage: 'CODE',
	domainName: 'facia-rendering.code.dev-guardianapis.com',
	ecsProps: {
		imageIdentifier: getImageIdentifier(),
		cpu: 1024,
		memoryLimitMiB: singleTaskMemoryAllocation,
		scaling: {
			minimumTasks: 1,
			maximumTasks: 3,
			cpuScaling: {
				targetValue: 20,
				// TODO: Tune cooldown values.
				// https://docs.aws.amazon.com/autoscaling/application/userguide/target-tracking-scaling-policy-overview.html#target-tracking-cooldown
				scaleInCooldown: Duration.seconds(60),
				scaleOutCooldown: Duration.seconds(60),
			},
		},
		managedInstancesCapacityProviders: singleTaskCapacityProviders,
	},
};
new RenderingCDKStack(cdkApp, 'FaciaRendering-CODE', FaciaRenderingPropsCODE);

export const FaciaRenderingPropsPROD: RenderingCDKStackProps = {
	guApp: 'facia-rendering',
	stage: 'PROD',
	domainName: 'facia-rendering.guardianapis.com',
	ecsProps: {
		imageIdentifier: getImageIdentifier(),
		cpu: 1024,
		memoryLimitMiB: singleTaskMemoryAllocation,
		scaling: {
			minimumTasks: 21,
			maximumTasks: 210,
			cpuScaling: {
				targetValue: 20,
				// TODO: Tune cooldown values.
				// https://docs.aws.amazon.com/autoscaling/application/userguide/target-tracking-scaling-policy-overview.html#target-tracking-cooldown
				scaleInCooldown: Duration.seconds(60),
				scaleOutCooldown: Duration.seconds(60),
			},
		},
		managedInstancesCapacityProviders: singleTaskCapacityProviders,
	},
};
new RenderingCDKStack(cdkApp, 'FaciaRendering-PROD', FaciaRenderingPropsPROD);

/** Tag pages */
export const TagPageRenderingPropsCODE: RenderingCDKStackProps = {
	guApp: 'tag-page-rendering',
	stage: 'CODE',
	domainName: 'tag-page-rendering.code.dev-guardianapis.com',
	ecsProps: {
		imageIdentifier: getImageIdentifier(),
		cpu: 1024,
		memoryLimitMiB: singleTaskMemoryAllocation,
		scaling: {
			minimumTasks: 1,
			maximumTasks: 3,
			cpuScaling: {
				targetValue: 20,
				scaleInCooldown: Duration.seconds(60),
				scaleOutCooldown: Duration.seconds(60),
			},
		},
		managedInstancesCapacityProviders: singleTaskCapacityProviders,
	},
};

new RenderingCDKStack(
	cdkApp,
	'TagPageRendering-CODE',
	TagPageRenderingPropsCODE,
);

export const TagPageRenderingPropsPROD: RenderingCDKStackProps = {
	guApp: 'tag-page-rendering',
	stage: 'PROD',
	domainName: 'tag-page-rendering.guardianapis.com',
	ecsProps: {
		imageIdentifier: getImageIdentifier(),
		cpu: 1024,
		memoryLimitMiB: singleTaskMemoryAllocation,
		scaling: {
			minimumTasks: 18,
			maximumTasks: 30,
			cpuScaling: {
				targetValue: 20,
				// TODO: Tune cooldown values.
				// https://docs.aws.amazon.com/autoscaling/application/userguide/target-tracking-scaling-policy-overview.html#target-tracking-cooldown
				scaleInCooldown: Duration.seconds(60),
				scaleOutCooldown: Duration.seconds(60),
			},
		},
		managedInstancesCapacityProviders: singleTaskCapacityProviders,
	},
};

new RenderingCDKStack(
	cdkApp,
	'TagPageRendering-PROD',
	TagPageRenderingPropsPROD,
);

export const InteractiveRenderingPropsCODE: RenderingCDKStackProps = {
	guApp: 'interactive-rendering',
	stage: 'CODE',
	domainName: 'interactive-rendering.code.dev-guardianapis.com',
	ecsProps: {
		imageIdentifier: getImageIdentifier(),
		cpu: 1024,
		memoryLimitMiB: singleTaskMemoryAllocation,
		scaling: {
			minimumTasks: 1,
			maximumTasks: 3,
			cpuScaling: {
				targetValue: 20,
				// TODO: Tune cooldown values.
				// https://docs.aws.amazon.com/autoscaling/application/userguide/target-tracking-scaling-policy-overview.html#target-tracking-cooldown
				scaleInCooldown: Duration.seconds(60),
				scaleOutCooldown: Duration.seconds(60),
			},
		},
		managedInstancesCapacityProviders: singleTaskCapacityProviders,
	},
};
/** Interactive */
new RenderingCDKStack(
	cdkApp,
	'InteractiveRendering-CODE',
	InteractiveRenderingPropsCODE,
);

export const InteractiveRenderingPropsPROD: RenderingCDKStackProps = {
	guApp: 'interactive-rendering',
	stage: 'PROD',
	domainName: 'interactive-rendering.guardianapis.com',
	ecsProps: {
		imageIdentifier: getImageIdentifier(),
		cpu: 1024,
		memoryLimitMiB: singleTaskMemoryAllocation,
		scaling: {
			minimumTasks: 3,
			maximumTasks: 30,
			cpuScaling: {
				targetValue: 20,
				// TODO: Tune cooldown values.
				// https://docs.aws.amazon.com/autoscaling/application/userguide/target-tracking-scaling-policy-overview.html#target-tracking-cooldown
				scaleInCooldown: Duration.seconds(60),
				scaleOutCooldown: Duration.seconds(60),
			},
		},
		managedInstancesCapacityProviders: singleTaskCapacityProviders,
	},
};
new RenderingCDKStack(
	cdkApp,
	'InteractiveRendering-PROD',
	InteractiveRenderingPropsPROD,
);
