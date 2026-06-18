using EstateHub.DTOs;

namespace EstateHub.Services;

public interface ICalendarService
{
    Task<CalendarViewResponse> GetCalendarAsync(string agentId, string brokerageId, DateTime startDate, DateTime endDate);
}
