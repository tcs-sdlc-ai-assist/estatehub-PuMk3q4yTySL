using System.IdentityModel.Tokens.Jwt;
using System.Text;
using EstateHub.DTOs;
using Microsoft.IdentityModel.Tokens;

namespace EstateHub.Middleware;

public class JwtAuthMiddleware
{
    private readonly RequestDelegate _next;

    public JwtAuthMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var path = context.Request.Path.Value ?? string.Empty;
        var method = context.Request.Method;

        if (IsPublicEndpoint(path, method))
        {
            await _next(context);
            return;
        }

        var authHeader = context.Request.Headers["Authorization"].FirstOrDefault();

        if (string.IsNullOrWhiteSpace(authHeader) || !authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
        {
            await WriteUnauthorizedResponse(context, "Missing or invalid Authorization header.");
            return;
        }

        var token = authHeader["Bearer ".Length..].Trim();

        try
        {
            var configuration = context.RequestServices.GetRequiredService<IConfiguration>();
            var secret = configuration["Jwt:Secret"];

            if (string.IsNullOrWhiteSpace(secret))
            {
                await WriteUnauthorizedResponse(context, "JWT secret is not configured.");
                return;
            }

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));

            var validationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = key,
                ValidateIssuer = true,
                ValidIssuer = configuration["Jwt:Issuer"],
                ValidateAudience = true,
                ValidAudience = configuration["Jwt:Audience"],
                ValidateLifetime = true,
                ClockSkew = TimeSpan.FromMinutes(1)
            };

            var handler = new JwtSecurityTokenHandler();
            var principal = handler.ValidateToken(token, validationParameters, out var validatedToken);

            var agentId = principal.FindFirst("agentId")?.Value
                          ?? principal.FindFirst("AgentId")?.Value;
            var brokerageId = principal.FindFirst("brokerageId")?.Value
                              ?? principal.FindFirst("BrokerageId")?.Value;
            var roles = principal.FindFirst("roles")?.Value
                        ?? principal.FindFirst("Roles")?.Value;

            if (!string.IsNullOrEmpty(agentId))
            {
                context.Items["AgentId"] = agentId;
            }

            if (!string.IsNullOrEmpty(brokerageId))
            {
                context.Items["BrokerageId"] = brokerageId;
            }

            if (!string.IsNullOrEmpty(roles))
            {
                context.Items["Roles"] = roles;
            }

            await _next(context);
        }
        catch (SecurityTokenExpiredException)
        {
            await WriteUnauthorizedResponse(context, "Token has expired.");
        }
        catch (SecurityTokenException)
        {
            await WriteUnauthorizedResponse(context, "Invalid token.");
        }
        catch (Exception)
        {
            await WriteUnauthorizedResponse(context, "Token validation failed.");
        }
    }

    private static bool IsPublicEndpoint(string path, string method)
    {
        if (!path.StartsWith("/api/v1", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        if (method.Equals("POST", StringComparison.OrdinalIgnoreCase)
            && path.Equals("/api/v1/leads", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        if (method.Equals("GET", StringComparison.OrdinalIgnoreCase)
            && path.StartsWith("/api/v1/listings", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        if (method.Equals("GET", StringComparison.OrdinalIgnoreCase)
            && path.Equals("/api/v1/health", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        if (method.Equals("POST", StringComparison.OrdinalIgnoreCase)
            && path.Equals("/api/v1/saved-searches", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        return false;
    }

    private static async Task WriteUnauthorizedResponse(HttpContext context, string message)
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        context.Response.ContentType = "application/json";

        var errorResponse = new ErrorResponse
        {
            Error = message,
            Details = null
        };

        await context.Response.WriteAsJsonAsync(errorResponse);
    }
}
