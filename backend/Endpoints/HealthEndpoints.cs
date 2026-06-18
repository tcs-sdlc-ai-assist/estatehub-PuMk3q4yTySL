using EstateHub.Infrastructure;
using MongoDB.Bson;
using MongoDB.Driver;

namespace EstateHub.Endpoints;

public static class HealthEndpoints
{
    public static IEndpointRouteBuilder MapHealthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/health");

        group.MapGet("/liveness", Liveness);
        group.MapGet("/readiness", Readiness);

        return app;
    }

    private static IResult Liveness()
    {
        return Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow });
    }

    private static async Task<IResult> Readiness(MongoDbContext context)
    {
        try
        {
            var command = new BsonDocument("ping", 1);
            await context.Database.RunCommandAsync<BsonDocument>(command);

            return Results.Ok(new { status = "ready", timestamp = DateTime.UtcNow });
        }
        catch (Exception ex)
        {
            return Results.Json(
                new { status = "unhealthy", error = ex.Message, timestamp = DateTime.UtcNow },
                statusCode: 503);
        }
    }
}
