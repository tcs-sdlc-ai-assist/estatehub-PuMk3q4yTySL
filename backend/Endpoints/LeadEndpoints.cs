using EstateHub.DTOs;
using EstateHub.Models;
using EstateHub.Services;

namespace EstateHub.Endpoints;

public static class LeadEndpoints
{
    public static IEndpointRouteBuilder MapLeadEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/leads");

        group.MapPost("/", CreateLead);
        group.MapPatch("/{id}", UpdateLeadStage);
        group.MapGet("/{id}", GetLead);
        group.MapGet("/", GetLeads);

        return app;
    }

    private static async Task<IResult> CreateLead(
        LeadCreateRequest request,
        ILeadService leadService)
    {
        var response = await leadService.CreateLeadAsync(request);
        return Results.Created($"/api/v1/leads/{response.Id}", response);
    }

    private static async Task<IResult> UpdateLeadStage(
        string id,
        LeadStageUpdateRequest request,
        ILeadService leadService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"]?.ToString();
        var brokerageId = context.Items["BrokerageId"]?.ToString();

        if (string.IsNullOrEmpty(agentId) || string.IsNullOrEmpty(brokerageId))
        {
            return Results.Unauthorized();
        }

        var response = await leadService.UpdateStageAsync(id, request, agentId, brokerageId);
        return Results.Ok(response);
    }

    private static async Task<IResult> GetLead(
        string id,
        ILeadService leadService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"]?.ToString();
        var brokerageId = context.Items["BrokerageId"]?.ToString();

        if (string.IsNullOrEmpty(agentId) || string.IsNullOrEmpty(brokerageId))
        {
            return Results.Unauthorized();
        }

        var response = await leadService.GetLeadByIdAsync(id, agentId, brokerageId);
        return Results.Ok(response);
    }

    private static async Task<IResult> GetLeads(
        string? stage,
        int? page,
        int? pageSize,
        ILeadService leadService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"]?.ToString();
        var brokerageId = context.Items["BrokerageId"]?.ToString();

        if (string.IsNullOrEmpty(agentId) || string.IsNullOrEmpty(brokerageId))
        {
            return Results.Unauthorized();
        }

        LeadStage? parsedStage = null;

        if (!string.IsNullOrWhiteSpace(stage))
        {
            if (Enum.TryParse<LeadStage>(stage, ignoreCase: true, out var parsed))
            {
                parsedStage = parsed;
            }
            else
            {
                return Results.BadRequest(new ErrorResponse
                {
                    Error = $"Invalid lead stage '{stage}'. Valid values: {string.Join(", ", Enum.GetNames<LeadStage>())}"
                });
            }
        }

        var response = await leadService.GetLeadsByAgentAsync(agentId, brokerageId, parsedStage, page ?? 1, pageSize ?? 20);
        return Results.Ok(response);
    }
}
