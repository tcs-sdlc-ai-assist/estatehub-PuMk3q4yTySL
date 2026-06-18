using EstateHub.DTOs;
using EstateHub.Services;

namespace EstateHub.Endpoints;

public static class MediaEndpoints
{
    public static IEndpointRouteBuilder MapMediaEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/v1/media/presign", GetPresignedUrl);
        app.MapPatch("/api/v1/listings/{id}/media/reorder", ReorderMedia);
        app.MapPatch("/api/v1/listings/{id}/media/cover", SetCoverPhoto);

        return app;
    }

    private static async Task<IResult> GetPresignedUrl(
        MediaPresignRequest request,
        IMediaService mediaService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"] as string;

        if (string.IsNullOrEmpty(agentId))
        {
            return Results.Unauthorized();
        }

        var response = await mediaService.GetPresignedUrlAsync(request, agentId);
        return Results.Ok(response);
    }

    private static async Task<IResult> ReorderMedia(
        string id,
        List<int> newOrder,
        IMediaService mediaService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"] as string;
        var brokerageId = context.Items["BrokerageId"] as string;

        if (string.IsNullOrEmpty(agentId))
        {
            return Results.Unauthorized();
        }

        await mediaService.ReorderMediaAsync(id, newOrder, agentId, brokerageId ?? string.Empty);
        return Results.Ok();
    }

    private static async Task<IResult> SetCoverPhoto(
        string id,
        SetCoverPhotoRequest request,
        IMediaService mediaService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"] as string;
        var brokerageId = context.Items["BrokerageId"] as string;

        if (string.IsNullOrEmpty(agentId))
        {
            return Results.Unauthorized();
        }

        await mediaService.SetCoverPhotoAsync(id, request.MediaIndex, agentId, brokerageId ?? string.Empty);
        return Results.Ok();
    }
}

public class SetCoverPhotoRequest
{
    public int MediaIndex { get; set; }
}
