namespace EstateHub.DTOs;

public class ListingSearchResponse
{
    public List<ListingResponse> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}
