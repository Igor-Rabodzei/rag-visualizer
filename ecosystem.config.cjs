const path = require("path");

module.exports = {
  apps: [
    {
      name: "rag-visualizer",
      cwd: path.join(__dirname),
      script: "npm",
      args: "run start",
      autorestart: true,
      max_memory_restart: "300M",
    },
  ],
};
