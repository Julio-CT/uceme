const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  const apiProxyTarget =
    process.env.API_PROXY_TARGET || 'http://localhost:5001';

  app.use(
    '/api',
    createProxyMiddleware({
      target: apiProxyTarget,
      changeOrigin: true,
    })
  );

  app.use(morgan('combined'));
};
