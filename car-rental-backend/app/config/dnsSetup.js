const { execSync } = require("child_process");
const dns = require("dns");

function setupDns() {
  try {
    const currentServers = dns.getServers();
    const isLocalOnly = currentServers.every(
      (s) => s === "127.0.0.1" || s === "::1" || s === "localhost"
    );

    if (isLocalOnly) {
      console.log("🔍 Node.js DNS servers set to loopback. Querying active system DNS servers...");
      let ips = [];
      try {
        const output = execSync(
          'powershell -Command "(Get-DnsClientServerAddress -AddressFamily IPv4).ServerAddresses"',
          { encoding: "utf8", timeout: 4000 }
        );
        ips = output
          .split(/[\r\n]+/)
          .map((s) => s.trim())
          .filter((s) => s && s.match(/^\d+\.\d+\.\d+\.\d+$/));
      } catch (cmdError) {
        console.warn("⚠️ Failed to query system DNS servers via PowerShell:", cmdError.message);
      }

      if (ips.length > 0) {
        dns.setServers(ips);
        console.log("✅ Node.js DNS servers configured from system:", dns.getServers());
      } else {
        // Fallback to public servers if system DNS lookup returned nothing or errored out
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        console.log("✅ No active system DNS found. Fallback public DNS configured:", dns.getServers());
      }
    } else {
      console.log("ℹ️ Node.js already has configured DNS servers:", currentServers);
    }
  } catch (error) {
    console.error("⚠️ Error configuring DNS setup:", error.message);
  }
}

// Execute on import
setupDns();

module.exports = setupDns;
