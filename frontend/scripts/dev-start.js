// Prevent react-scripts from exiting on Windows PowerShell stdin EOF immediately after compilation
process.env.CI = "true";
require("react-scripts/scripts/start");
