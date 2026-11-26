// app.json, plus the address the web build is served under: set PINTAIL_BASE to serve it under a
// sub-path (the live demo on flouhan.com uses /demo/randevu-uygulamasi); left unset, it is served from the root.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.PINTAIL_BASE || '' },
});
