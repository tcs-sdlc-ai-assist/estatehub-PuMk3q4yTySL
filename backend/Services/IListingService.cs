using EstateHub.DTOs;

namespace EstateHub.Services;

public interface IListingService
{
    Task<PaginatedResponse<ListingResponse>> SearchListingsAsync(
        double[]? bbox,
        int? minPrice,
        int? maxPrice,
        int? beds,
        string? type,
        string? sort,
        int page = 1,
        int pageSize = 20);

    Task<ListingResponse> GetListingByIdAsync(string id);

    Task<ListingResponse> CreateListingAsync(ListingCreateRequest request, string agentId, string brokerageId);

    Task<ListingResponse> UpdateListingAsync(string id, ListingUpdateRequest request, string agentId, string brokerageId);

    Task DeleteListingAsync(string id, string agentId, string brokerageId);
}
