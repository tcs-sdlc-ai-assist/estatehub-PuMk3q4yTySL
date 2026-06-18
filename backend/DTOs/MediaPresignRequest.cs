using System.ComponentModel.DataAnnotations;

namespace EstateHub.DTOs;

public class MediaPresignRequest
{
    [Required]
    public string Filename { get; set; } = string.Empty;

    [Required]
    public string ContentType { get; set; } = string.Empty;
}
