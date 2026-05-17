require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

const bodyParser = require('body-parser');
const dns = require('dns');
const { URL } = require('url');

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.json());

app.use('/public', express.static(`${process.cwd()}/public`));

let urlDatabase = [];
let id = 1;

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

app.post('/api/shorturl', (req, res) => {

  const originalUrl = req.body.url;

  let hostname;

  try {
    hostname = new URL(originalUrl).hostname;
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  dns.lookup(hostname, (err, address) => {

    if (err || !address) {
      return res.json({ error: 'invalid url' });
    }

    const urlObject = {
      original_url: originalUrl,
      short_url: id
    };

    urlDatabase.push(urlObject);

    res.json(urlObject);

    id++;
  });
});

app.get('/api/shorturl/:short_url', (req, res) => {

  const shortUrl = parseInt(req.params.short_url);

  const entry = urlDatabase.find(
    item => item.short_url === shortUrl
  );

  if (!entry) {
    return res.json({ error: 'No short URL found' });
  }

  res.redirect(entry.original_url);
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
