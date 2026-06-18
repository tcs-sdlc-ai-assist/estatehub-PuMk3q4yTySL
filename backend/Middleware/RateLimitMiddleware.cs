using System.Collections.Concurrent;
using EstateHub.Exceptions;

namespace EstateHub.Middleware;

public class RateLimitMiddleware
{
    private readonly RequestDelegate _next;

    private static readonly ConcurrentDictionary<string, (int Count, DateTime WindowStart)> _requestCounts = new();

    private static DateTime _lastCleanup = DateTime.UtcNow;
    private static readonly object _cleanupLock = new();
    private const int CleanupIntervalMinutes = 5;

    private static readonly List<RateLimitRule> _rules = new()
    {
        new RateLimitRule
        {
            Method = "POST",
            Path = "/api/v1/leads",
            MaxRequests = 5,
            WindowSeconds = 60
        },
        new RateLimitRule
        {
            Method = "POST",
            Path = "/api/v1/saved-searches",
            MaxRequests = 10,
            WindowSeconds = 60
        }
    };

    public RateLimitMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var path = context.Request.Path.Value ?? string.Empty;
        var method = context.Request.Method;

        var matchedRule = _rules.FirstOrDefault(r =>
            r.Method.Equals(method, StringComparison.OrdinalIgnoreCase)
            && path.Equals(r.Path, StringComparison.OrdinalIgnoreCase));

        if (matchedRule is not null)
        {
            var ipAddress = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            var key = $"{ipAddress}:{matchedRule.Method}:{matchedRule.Path}";
            var now = DateTime.UtcNow;

            CleanupExpiredEntries(now);

            var entry = _requestCounts.AddOrUpdate(
                key,
                _ => (1, now),
                (_, existing) =>
                {
                    var elapsed = (now - existing.WindowStart).TotalSeconds;
                    if (elapsed >= matchedRule.WindowSeconds)
                    {
                        return (1, now);
                    }

                    return (existing.Count + 1, existing.WindowStart);
                });

            if (entry.Count > matchedRule.MaxRequests)
            {
                throw new RateLimitException(
                    $"Rate limit exceeded for {matchedRule.Method} {matchedRule.Path}. Maximum {matchedRule.MaxRequests} requests per {matchedRule.WindowSeconds} seconds.",
                    60);
            }
        }

        await _next(context);
    }

    private static void CleanupExpiredEntries(DateTime now)
    {
        if ((now - _lastCleanup).TotalMinutes < CleanupIntervalMinutes)
        {
            return;
        }

        lock (_cleanupLock)
        {
            if ((now - _lastCleanup).TotalMinutes < CleanupIntervalMinutes)
            {
                return;
            }

            var maxWindowSeconds = _rules.Max(r => r.WindowSeconds);
            var keysToRemove = _requestCounts
                .Where(kvp => (now - kvp.Value.WindowStart).TotalSeconds > maxWindowSeconds * 2)
                .Select(kvp => kvp.Key)
                .ToList();

            foreach (var key in keysToRemove)
            {
                _requestCounts.TryRemove(key, out _);
            }

            _lastCleanup = now;
        }
    }

    private sealed class RateLimitRule
    {
        public string Method { get; init; } = string.Empty;
        public string Path { get; init; } = string.Empty;
        public int MaxRequests { get; init; }
        public int WindowSeconds { get; init; }
    }
}
