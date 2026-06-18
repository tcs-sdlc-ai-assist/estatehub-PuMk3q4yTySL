using System.ComponentModel.DataAnnotations;

namespace EstateHub.DTOs;

public class ViewingCreateRequest
{
    [Required]
    public string LeadId { get; set; } = string.Empty;

    [Required]
    public string ListingId { get; set; } = string.Empty;

    [Required]
    public DateTime ProposedTime { get; set; }
}
