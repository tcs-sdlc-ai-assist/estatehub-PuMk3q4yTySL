using EstateHub.DTOs;

namespace EstateHub.Services;

public interface IViewingService
{
    Task<ViewingResponse> ProposeViewingAsync(ViewingCreateRequest request, string agentId, string brokerageId);
    Task<ViewingResponse> UpdateViewingAsync(string id, ViewingUpdateRequest request, string agentId, string brokerageId);
    Task<PaginatedResponse<ViewingResponse>> GetViewingsByAgentAsync(string agentId, string brokerageId, int page = 1, int pageSize = 20);
}
