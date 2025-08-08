const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;
const db = require('./models/');
const cors = require('cors');

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

app.get('/', (req, res) => {
  res.send('Hello World!');
});

let corsOptiosn = {
    origin : ['http://localhost:5173', 'http://127.0.0.1:5173'],
}

db.sequelizeInst.sync().then(() => {
    console.log("Database Synced Successfully")
}).catch((err) => {
    console.error("Error Syncing the Database", err)
});

app.use(cors(corsOptiosn));

require('./routes/')(app);

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
