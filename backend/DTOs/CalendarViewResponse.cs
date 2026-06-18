using EstateHub.Models;

namespace EstateHub.DTOs;

public class CalendarEntry
{
    public string ViewingId { get; set; } = string.Empty;
    public string LeadName { get; set; } = string.Empty;
    public string ListingTitle { get; set; } = string.Empty;
    public DateTime ProposedTime { get; set; }
    public DateTime? ConfirmedTime { get; set; }
    public ViewingStatus Status { get; set; }
}

public class CalendarViewResponse
{
    public List<CalendarEntry> Entries { get; set; } = new();
}
