const https = require('https');
function fetch(url) {
  return new Promise((res, rej) => {
    https.get(url, (r) => {
      let data = '';
      r.on('data', (chunk) => { data += chunk });
      r.on('end', () => { res(JSON.parse(data)) });
    }).on('error', rej);
  });
}
(async () => {
  try {
    const brand = await fetch('https://parallelum.com.br/fipe/api/v1/carros/marcas/25/modelos');
    console.log('modelos length', brand.modelos.length);
    console.log('first models', JSON.stringify(brand.modelos.slice(0, 3), null, 2));
    const years = await fetch('https://parallelum.com.br/fipe/api/v1/carros/marcas/25/modelos/5940/anos');
    console.log('anos length', years.length);
    console.log('sample years', JSON.stringify(years.slice(0, 5), null, 2));
  } catch (err) {
    console.error(err);
  }
})();
