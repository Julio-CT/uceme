const http = require('http');
const db = require('../db.json');

const port = Number(process.env.MOCK_API_PORT || 4155);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('MOCK_API_PORT must be a valid TCP port.');
}

const slugify = (value) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const posts = db.getbloglist.map((post) => ({
  ...post,
  slug: post.slug || slugify(post.titulo),
}));

const sendJson = (response, statusCode, data) => {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
  });
  response.end(JSON.stringify(data));
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url || '/', 'http://localhost');
  const path = url.pathname;
  const method = request.method || 'GET';
  let statusCode = 200;
  let data;

  if (
    method === 'GET' &&
    path.toLowerCase() === '/_configuration/uceme.ui'
  ) {
    data = Array.isArray(db.configuration)
      ? db.configuration[0]
      : db.configuration;
  } else if (method === 'GET' && path === '/api/settings/getsettings') {
    data = db.getsettings;
  } else if (method === 'GET' && path === '/api/blog/getblogsubset') {
    const amount = Number(url.searchParams.get('amount') || 3);
    if (!Number.isInteger(amount) || amount < 0) {
      statusCode = 400;
      data = { error: 'amount must be a non-negative integer' };
    } else {
      data = posts.slice(0, amount);
    }
  } else if (method === 'GET' && path === '/api/blog/getbloglist') {
    const page = Number(url.searchParams.get('page') || 1);
    if (!Number.isInteger(page) || page < 1) {
      statusCode = 400;
      data = { error: 'page must be a positive integer' };
    } else {
      const start = (page - 1) * 10 + Math.max(page - 2, 0) * 2;
      data = posts.slice(start, start + (page === 1 ? 10 : 12));
    }
  } else if (method === 'GET' && path === '/api/blog/getpost') {
    const post = posts.find(
      (item) => item.slug === url.searchParams.get('slug')
    );
    if (post) data = post;
    else {
      statusCode = 404;
      data = { error: 'Blog post not found' };
    }
  } else if (method === 'GET' && path === '/api/home/getmedicominvista') {
    data = db.getmedicominvista;
  } else if (method === 'GET' && path === '/api/home/mostrarfotos') {
    data = db.mostrarfotos;
  } else if (method === 'GET' && path === '/api/hospital') {
    data = db.hospitals;
  } else if (method === 'GET' && path === '/api/hospital/gethospital') {
    data = db.hospitals.find(
      (hospital) =>
        hospital.idDatosPro === url.searchParams.get('hostpitalId')
    );
    if (!data) {
      statusCode = 404;
      data = { error: 'Hospital not found' };
    }
  } else if (
    method === 'GET' &&
    /^\/api\/appointment\/days\/\d+$/.test(path)
  ) {
    data = db.getdays;
  } else if (method === 'GET' && path === '/api/appointment/hours') {
    data = db.gethours;
  } else if (method === 'POST' && path === '/api/appointment/addappointment') {
    request.resume();
    data = true;
  } else if (method === 'POST' && path === '/api/contact/contactemail') {
    request.resume();
    data = db.contactemail;
  } else if (method === 'GET' && path === '/api/technique/gettechniques') {
    data = db.gettechniques;
  } else if (method === 'GET' && path === '/api/technique/gettechnique') {
    data = db.gettechniques.find(
      (technique) =>
        technique.idTecnica === url.searchParams.get('techinqueId')
    );
    if (!data) {
      statusCode = 404;
      data = { error: 'Technique not found' };
    }
  } else {
    statusCode = 404;
    data = { error: `No mock route for ${method} ${path}` };
  }

  console.log(`${method} ${path} ${statusCode}`);
  sendJson(response, statusCode, data);
});

server.on('error', (error) => {
  console.error(`Mock API failed to start on port ${port}:`, error.message);
  process.exitCode = 1;
});

server.listen(port, () => {
  console.log(`Fixture API listening on http://localhost:${port}`);
});
