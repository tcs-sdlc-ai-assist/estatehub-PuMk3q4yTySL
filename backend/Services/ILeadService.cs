using EstateHub.DTOs;
using EstateHub.Models;

namespace EstateHub.Services;

public interface ILeadService
{
    Task<LeadResponse> CreateLeadAsync(LeadCreateRequest request);
    Task<LeadResponse> UpdateStageAsync(string id, LeadStageUpdateRequest request, string agentId, string brokerageId);
    Task<LeadResponse> GetLeadByIdAsync(string id, string agentId, string brokerageId);
    Task<PaginatedResponse<LeadResponse>> GetLeadsByAgentAsync(string agentId, string brokerageId, LeadStage? stage, int page = 1, int pageSize = 20);
}
