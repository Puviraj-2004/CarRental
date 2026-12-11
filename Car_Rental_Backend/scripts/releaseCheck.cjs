const required = ['DATABASE_URL', 'JWT_SECRET', 'FRONTEND_URL', 'METRICS_TOKEN'];
const missing = required.filter((key) => !(process.env[key] || '').trim());
const errors = missing.map((key) => `${key} is missing`);
const frontendUrl = (process.env.FRONTEND_URL || '').trim();
if (frontendUrl && !frontendUrl.startsWith('https://')) errors.push('FRONTEND_URL must use https://');
if ((process.env.JWT_SECRET || '').trim().length < 32) errors.push('JWT_SECRET must be at least 32 characters');
if ((process.env.REQUIRE_PAYMENTS || '').trim().toLowerCase() === 'true') {
  for (const key of ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET']) {
    if (!(process.env[key] || '').trim()) errors.push(`${key} is required when REQUIRE_PAYMENTS=true`);
  }
}
if (errors.length) {
  console.error('Release preflight failed:');
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log('Release preflight passed: required production configuration is present.');
