using EstateHub.Models;

namespace EstateHub.DTOs;

public class ViewingUpdateRequest
{
    public ViewingStatus? Status { get; set; }
    public DateTime? ConfirmedTime { get; set; }
    public string? Outcome { get; set; }
}
