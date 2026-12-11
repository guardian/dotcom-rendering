import type { Alarms } from '@guardian/cdk';
import { AccessScope } from '@guardian/cdk/lib/constants';
import type { NoMonitoring } from '@guardian/cdk/lib/constructs/cloudwatch';
import type { GuStackProps } from '@guardian/cdk/lib/constructs/core';
import { GuStack as CDKStack } from '@guardian/cdk/lib/constructs/core';
import { GuCname } from '@guardian/cdk/lib/constructs/dns/dns-records';
import { GuAllowPolicy } from '@guardian/cdk/lib/constructs/iam';
import type {
	EcsProps,
	GuLoadBalancedAppExperimentalProps,
} from '@guardian/cdk/lib/experimental/patterns/gu-load-balanced-app';
import { GuLoadBalancedAppExperimental } from '@guardian/cdk/lib/experimental/patterns/gu-load-balanced-app';
import { type App as CDKApp, Duration } from 'aws-cdk-lib';
import { Peer } from 'aws-cdk-lib/aws-ec2';
import { StringParameter } from 'aws-cdk-lib/aws-ssm';

export interface RenderingCDKStackProps extends Omit<GuStackProps, 'stack'> {
	guApp: `${'article' | 'facia' | 'interactive' | 'tag-page'}-rendering`;
	domainName: string;

	/**
	 * ECS configuration including image identifier and instance sizing.
	 */
	ecsProps: Omit<EcsProps, 'repositoryName'>;

	targetGroupWeights?: NonNullable<
		GuLoadBalancedAppExperimentalProps['targetGroupWeights']
	>;
}

/** DCR infrastructure provisioning via CDK */
export class RenderingCDKStack extends CDKStack {
	constructor(scope: CDKApp, id: string, props: RenderingCDKStackProps) {
		const { guApp, stage, domainName, ecsProps } = props;

		super(scope, id, {
			// Any version of this app should run in the eu-west-1 region
			env: { region: 'eu-west-1' },
			// Set the stack within the constructor as this won't vary between apps
			stack: 'frontend',
			stage,
			app: guApp,
		});

		const { stack: guStack, region, account } = this;

		const monitoringConfiguration =
			stage === 'PROD'
				? ({
						snsTopicName: `Frontend-${stage}-CriticalAlerts`,
						// TODO – how does this overlap with the DevX debug dashboard?
						http5xxAlarm: {
							tolerated5xxPercentage: 0.5, // Monitor and increase if too noisy
							numberOfMinutesAboveThresholdBeforeAlarm: 1,
						},
						unhealthyInstancesAlarm: true,
					} satisfies Alarms)
				: ({ noMonitoring: true } satisfies NoMonitoring);

		const app = new GuLoadBalancedAppExperimental(this, {
			app: guApp,
			access: {
				// Restrict access to this range within the VPC
				cidrRanges: [Peer.ipv4('10.0.0.0/8')],
				scope: AccessScope.INTERNAL,
			},
			// TODO - should we change to 3000?
			applicationPort: 9000,
			// Certificate is necessary for the creation of a listener on port 443,
			// instead of the default 8080 which is unreachable.
			certificateProps: { domainName },
			healthcheck: { path: '/_healthcheck' },
			monitoringConfiguration,
			additionalPolicies: [
				new GuAllowPolicy(this, 'AllowPolicyCloudwatchLogs', {
					actions: ['cloudwatch:*', 'logs:*'],
					resources: ['*'],
				}),
				new GuAllowPolicy(this, 'AllowPolicyDescribeDecryptKms', {
					actions: ['kms:Decrypt', 'kms:DescribeKey'],
					resources: [
						`arn:aws:kms:${region}:${account}:FrontendConfigKey`,
					],
				}),
				new GuAllowPolicy(this, 'AllowPolicyGetSsmParamsByPath', {
					actions: ['ssm:GetParametersByPath', 'ssm:GetParameter'],
					resources: [
						// This is for backwards compatibility reasons with frontend apps and an old SSM naming system
						// TODO - ideally we should convert these params to use the newer naming style for consistency
						`arn:aws:ssm:${region}:${this.account}:parameter/frontend/*`,
						`arn:aws:ssm:${region}:${this.account}:parameter/dotcom/*`,
					],
				}),
			],
			ecsProps: {
				repositoryName: 'guardian/dotcom-rendering/dotcom-rendering',
				...ecsProps,
			},
		});

		const { taskDefinition } = app.ecsService!;

		const ecsEnvVars: Record<string, string> = {
			// Custom environment variables needed by the application
			NODE_ENV: 'production',
			GU_STAGE: stage,
			GU_APP: guApp,
			GU_STACK: guStack,
		};

		for (const [key, value] of Object.entries(ecsEnvVars)) {
			taskDefinition.defaultContainer?.addEnvironment(key, value);
		}

		/**
		 * The default Node server keep alive timeout is 5 seconds
		 * @see https://nodejs.org/api/http.html#serverkeepalivetimeout
		 *
		 * This ensures that the load balancer idle timeout is less than the Node server keep alive timeout
		 * so that the Node app does not prematurely close the connection before the load balancer can accept the response.
		 * @see https://docs.aws.amazon.com/elasticloadbalancing/latest/application/application-load-balancers.html#connection-idle-timeout
		 */
		app.loadBalancer.setAttribute('idle_timeout.timeout_seconds', '4');

		// Maps the certificate domain name to the load balancer DNS name
		new GuCname(this, 'LoadBalancerDNS', {
			domainName,
			app: guApp,
			resourceRecord: app.loadBalancer.loadBalancerDnsName,
			ttl: Duration.hours(1),
		});

		// Saves the value of the rendering base URL to SSM for frontend apps to use
		new StringParameter(this, 'RenderingBaseURLParam', {
			parameterName: `/${guStack}/${stage.toLowerCase()}/${guApp}.baseURL`,
			stringValue: `https://${domainName}`,
			description: `The rendering base URL for frontend to call the ${guApp} app in the ${stage} environment`,
		});
	}
}
