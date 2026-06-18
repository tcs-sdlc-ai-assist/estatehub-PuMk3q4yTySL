using EstateHub.Models;

namespace EstateHub.DTOs;

public class ViewingResponse
{
    public string Id { get; set; } = string.Empty;
    public string LeadId { get; set; } = string.Empty;
    public string ListingId { get; set; } = string.Empty;
    public string AgentId { get; set; } = string.Empty;
    public ViewingStatus Status { get; set; }
    public DateTime ProposedTime { get; set; }
    public DateTime? ConfirmedTime { get; set; }
    public string? Outcome { get; set; }
    public DateTime CreatedAt { get; set; }
}
