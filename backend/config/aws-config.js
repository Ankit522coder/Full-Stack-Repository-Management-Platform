const AWS = require("aws-sdk");

if (!process.env.AWS_SDK_LOAD_CONFIG) {
	process.env.AWS_SDK_LOAD_CONFIG = "1";
}

const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "ap-south-1";
const hasEnvCredentials = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY;

AWS.config.update({ region });

const s3 = hasEnvCredentials
	? new AWS.S3({
			region,
			credentials: new AWS.Credentials({
				accessKeyId: process.env.AWS_ACCESS_KEY_ID,
				secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
				sessionToken: process.env.AWS_SESSION_TOKEN,
			}),
		})
	: new AWS.S3({ region });

if (!hasEnvCredentials && !process.env.AWS_PROFILE) {
	console.warn(
		"AWS credentials not found. Set AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY or AWS_PROFILE before running push."
	);
}
const S3_BUCKET = "ankit-samplebucket";

module.exports = { s3, S3_BUCKET };