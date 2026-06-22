const levels = {
  info: "INFO",
  warn: "WARN",
  error: "ERROR",
};

function write(level, message, meta) {
  const timestamp = new Date().toISOString();
  const details = meta instanceof Error ? meta.stack || meta.message : meta;
  const line = `[${timestamp}] ${levels[level]} ${message}`;

  if (details) {
    console[level === "error" ? "error" : "log"](line, details);
    return;
  }

  console[level === "error" ? "error" : "log"](line);
}

module.exports = {
  info: (message, meta) => write("info", message, meta),
  warn: (message, meta) => write("warn", message, meta),
  error: (message, meta) => write("error", message, meta),
};
