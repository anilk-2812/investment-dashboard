const createApp = require("./app");
const store = require("./cache/store");

const PORT = process.env.PORT || 4100;

const app = createApp();
store.start();

app.listen(PORT, () => {
  console.log(`Investment dashboard API + app listening on http://localhost:${PORT}`);
});
