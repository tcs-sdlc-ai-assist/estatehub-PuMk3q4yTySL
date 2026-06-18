using EstateHub.DTOs;
using EstateHub.Services;

namespace EstateHub.Endpoints;

public static class ViewingEndpoints
{
    public static IEndpointRouteBuilder MapViewingEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/viewings");

        group.MapPost("/", ProposeViewing);
        group.MapPatch("/{id}", UpdateViewing);
        group.MapGet("/", GetViewings);

        return app;
    }

    private static async Task<IResult> ProposeViewing(
        ViewingCreateRequest request,
        IViewingService viewingService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"]?.ToString();
        var brokerageId = context.Items["BrokerageId"]?.ToString();

        if (string.IsNullOrEmpty(agentId) || string.IsNullOrEmpty(brokerageId))
        {
            return Results.Unauthorized();
        }

        var response = await viewingService.ProposeViewingAsync(request, agentId, brokerageId);
        return Results.Created($"/api/v1/viewings/{response.Id}", response);
    }

    private static async Task<IResult> UpdateViewing(
        string id,
        ViewingUpdateRequest request,
        IViewingService viewingService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"]?.ToString();
        var brokerageId = context.Items["BrokerageId"]?.ToString();

        if (string.IsNullOrEmpty(agentId) || string.IsNullOrEmpty(brokerageId))
        {
            return Results.Unauthorized();
        }

        var response = await viewingService.UpdateViewingAsync(id, request, agentId, brokerageId);
        return Results.Ok(response);
    }

    private static async Task<IResult> GetViewings(
        int? page,
        int? pageSize,
        IViewingService viewingService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"]?.ToString();
        var brokerageId = context.Items["BrokerageId"]?.ToString();

        if (string.IsNullOrEmpty(agentId) || string.IsNullOrEmpty(brokerageId))
        {
            return Results.Unauthorized();
        }

        var response = await viewingService.GetViewingsByAgentAsync(agentId, brokerageId, page ?? 1, pageSize ?? 20);
        return Results.Ok(response);
    }
}
