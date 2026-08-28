//create a server
const express = require('express');
const app = express()
const port = 3000

//app.METHOD(PATH, HANDLER)
app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.get('/products', (req, res) => {
  res.json({
    name: 'John Doe',
    age: 30,
})
})
