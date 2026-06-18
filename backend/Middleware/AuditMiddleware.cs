using System.Text.RegularExpressions;

namespace EstateHub.Middleware;

public partial class AuditMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<AuditMiddleware> _logger;

    [GeneratedRegex(@"^/api/v1/leads/[a-zA-Z0-9\-]+$", RegexOptions.IgnoreCase)]
    private static partial Regex LeadDetailPathRegex();

    public AuditMiddleware(RequestDelegate next, ILogger<AuditMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        await _next(context);

        var path = context.Request.Path.Value ?? string.Empty;
        var method = context.Request.Method;

        if (method.Equals("GET", StringComparison.OrdinalIgnoreCase)
            && LeadDetailPathRegex().IsMatch(path))
        {
            var agentId = context.Items.TryGetValue("AgentId", out var agentIdValue)
                ? agentIdValue?.ToString() ?? "anonymous"
                : "anonymous";

            var ipAddress = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            var timestamp = DateTime.UtcNow;

            _logger.LogInformation(
                "PII_ACCESS: Timestamp={Timestamp}, AgentId={AgentId}, Path={Path}, IpAddress={IpAddress}",
                timestamp,
                agentId,
                path,
                ipAddress);
        }
    }
}
