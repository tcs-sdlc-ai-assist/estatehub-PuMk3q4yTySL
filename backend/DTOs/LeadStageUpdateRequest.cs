using System.ComponentModel.DataAnnotations;
using EstateHub.Models;

namespace EstateHub.DTOs;

public class LeadStageUpdateRequest
{
    [Required]
    public LeadStage Stage { get; set; }

    public string? Notes { get; set; }
}
