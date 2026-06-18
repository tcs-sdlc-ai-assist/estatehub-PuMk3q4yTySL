using EstateHub.DTOs;
using EstateHub.Services;

namespace EstateHub.Endpoints;

public static class CalendarEndpoints
{
    public static IEndpointRouteBuilder MapCalendarEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/calendar");

        group.MapGet("/", GetCalendar);

        return app;
    }

    private static async Task<IResult> GetCalendar(
        DateTime startDate,
        DateTime endDate,
        ICalendarService calendarService,
        HttpContext context)
    {
        var agentId = context.Items["AgentId"]?.ToString();
        var brokerageId = context.Items["BrokerageId"]?.ToString();

        if (string.IsNullOrEmpty(agentId) || string.IsNullOrEmpty(brokerageId))
        {
            return Results.Unauthorized();
        }

        var response = await calendarService.GetCalendarAsync(agentId, brokerageId, startDate, endDate);
        return Results.Ok(response);
    }
}
